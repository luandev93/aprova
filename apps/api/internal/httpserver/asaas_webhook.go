package httpserver

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/billing"
)

const maxAsaasWebhookBodyBytes = 1 << 20

type asaasCheckoutWebhook struct {
	ID       string `json:"id"`
	Event    string `json:"event"`
	Checkout struct {
		ID                string `json:"id"`
		ExternalReference string `json:"externalReference"`
		Status            string `json:"status"`
	} `json:"checkout"`
}

func asaasWebhookHandler(pool *pgxpool.Pool, expectedToken string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !billing.ValidWebhookToken(expectedToken, r.Header.Get("asaas-access-token")) {
			writeError(w, http.StatusUnauthorized, "invalid webhook token")
			return
		}

		body, err := io.ReadAll(io.LimitReader(r.Body, maxAsaasWebhookBodyBytes+1))
		if err != nil {
			writeError(w, http.StatusBadRequest, "read webhook body")
			return
		}
		if len(body) == 0 || len(body) > maxAsaasWebhookBodyBytes {
			writeError(w, http.StatusBadRequest, "invalid webhook body")
			return
		}

		var event asaasCheckoutWebhook
		if err := json.Unmarshal(body, &event); err != nil {
			writeError(w, http.StatusBadRequest, "invalid webhook json")
			return
		}
		event.ID = strings.TrimSpace(event.ID)
		event.Event = strings.TrimSpace(event.Event)
		event.Checkout.ID = strings.TrimSpace(event.Checkout.ID)
		event.Checkout.ExternalReference = strings.TrimSpace(event.Checkout.ExternalReference)
		if event.ID == "" || event.Event == "" || event.Checkout.ID == "" {
			writeError(w, http.StatusBadRequest, "incomplete checkout webhook")
			return
		}

		var action *billing.PaymentAction
		switch event.Event {
		case "CHECKOUT_CREATED":
			// Persist/audit only. Checkout creation never grants access.
		case "CHECKOUT_PAID":
			a := billing.PaymentConfirmed
			action = &a
		case "CHECKOUT_CANCELED", "CHECKOUT_EXPIRED":
			a := billing.PaymentCanceled
			action = &a
		default:
			// Ignore unknown future Checkout events safely, but do not persist them
			// as processed because they are outside the configured event contract.
			writeJSON(w, http.StatusOK, map[string]string{"status": "ignored"})
			return
		}

		hash := sha256.Sum256(body)
		payloadHash := hex.EncodeToString(hash[:])

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin webhook transaction")
			return
		}
		defer tx.Rollback(r.Context())

		var webhookRowID uuid.UUID
		err = tx.QueryRow(r.Context(), `
			INSERT INTO payment_webhook_events (
				provider, provider_event_id, event_type, payload_sha256
			) VALUES ('asaas', $1, $2, $3)
			ON CONFLICT (provider, provider_event_id) DO NOTHING
			RETURNING id
		`, event.ID, event.Event, payloadHash).Scan(&webhookRowID)
		if errors.Is(err, pgx.ErrNoRows) {
			if err := tx.Commit(r.Context()); err != nil {
				writeError(w, http.StatusInternalServerError, "commit duplicate webhook")
				return
			}
			writeJSON(w, http.StatusOK, map[string]string{"status": "duplicate"})
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "persist webhook event")
			return
		}

		var orderID, userID, moduleID uuid.UUID
		var orderStatus string
		var externalReference string
		var accessExpiresAt time.Time
		err = tx.QueryRow(r.Context(), `
			SELECT po.id, po.user_id, po.module_id, po.status,
			       po.external_reference, po.access_expires_at
			FROM purchase_orders po
			WHERE po.provider = 'asaas'
			  AND po.provider_checkout_id = $1
			FOR UPDATE
		`, event.Checkout.ID).Scan(&orderID, &userID, &moduleID, &orderStatus, &externalReference, &accessExpiresAt)
		if errors.Is(err, pgx.ErrNoRows) {
			// Roll back the event insert so an at-least-once retry can be processed
			// after checkout/order reconciliation instead of becoming a false duplicate.
			writeError(w, http.StatusServiceUnavailable, "checkout order not reconciled")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load checkout order")
			return
		}
		if event.Checkout.ExternalReference != "" && event.Checkout.ExternalReference != externalReference {
			writeError(w, http.StatusConflict, "checkout reference mismatch")
			return
		}

		if action != nil {
			transition, err := billing.TransitionPayment(billing.OrderStatus(orderStatus), *action)
			if err != nil {
				writeError(w, http.StatusConflict, "invalid payment transition")
				return
			}
			if transition.Changed {
				switch transition.Status {
				case billing.OrderPaid:
					_, err = tx.Exec(r.Context(), `
						UPDATE purchase_orders
						SET status = 'paid', paid_at = COALESCE(paid_at, now()), updated_at = now()
						WHERE id = $1
					`, orderID)
				case billing.OrderCanceled:
					_, err = tx.Exec(r.Context(), `
						UPDATE purchase_orders
						SET status = 'canceled', canceled_at = COALESCE(canceled_at, now()), updated_at = now()
						WHERE id = $1
					`, orderID)
				}
				if err != nil {
					writeError(w, http.StatusInternalServerError, "update order from webhook")
					return
				}
			}

			if transition.GrantAccess {
				_, err = tx.Exec(r.Context(), `
					INSERT INTO user_modules (user_id, module_id, access_expires_at, source_order_id)
					VALUES ($1, $2, $3, $4)
					ON CONFLICT (user_id, module_id) DO UPDATE
					SET access_expires_at = CASE
					        WHEN user_modules.source_order_id IS NULL THEN user_modules.access_expires_at
					        WHEN user_modules.access_expires_at IS NULL THEN NULL
					        WHEN user_modules.access_expires_at >= EXCLUDED.access_expires_at THEN user_modules.access_expires_at
					        ELSE EXCLUDED.access_expires_at
					    END,
					    source_order_id = CASE
					        WHEN user_modules.source_order_id IS NULL THEN NULL
					        WHEN user_modules.access_expires_at IS NULL THEN user_modules.source_order_id
					        WHEN user_modules.access_expires_at >= EXCLUDED.access_expires_at THEN user_modules.source_order_id
					        ELSE EXCLUDED.source_order_id
					    END
				`, userID, moduleID, accessExpiresAt, orderID)
				if err != nil {
					writeError(w, http.StatusInternalServerError, "grant paid module access")
					return
				}
			}
		}

		if _, err := tx.Exec(r.Context(), `
			UPDATE payment_webhook_events
			SET processed_at = now(), processing_error = NULL
			WHERE id = $1
		`, webhookRowID); err != nil {
			writeError(w, http.StatusInternalServerError, "mark webhook processed")
			return
		}
		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit webhook transaction")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "processed"})
	}
}
