package httpserver

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/billing"
)

const maxAsaasWebhookBodyBytes = 1 << 20

type asaasWebhookEnvelope struct {
	ID       string `json:"id"`
	Event    string `json:"event"`
	Checkout struct {
		ID                string `json:"id"`
		ExternalReference string `json:"externalReference"`
		Status            string `json:"status"`
	} `json:"checkout"`
	Payment struct {
		ID                string      `json:"id"`
		ExternalReference string      `json:"externalReference"`
		Status            string      `json:"status"`
		Value             json.Number `json:"value"`
	} `json:"payment"`
}

type asaasWebhookKind int

const (
	asaasWebhookIgnored asaasWebhookKind = iota
	asaasWebhookCheckout
	asaasWebhookPayment
)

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

		var event asaasWebhookEnvelope
		dec := json.NewDecoder(bytes.NewReader(body))
		dec.UseNumber()
		if err := dec.Decode(&event); err != nil {
			writeError(w, http.StatusBadRequest, "invalid webhook json")
			return
		}
		event.ID = strings.TrimSpace(event.ID)
		event.Event = strings.TrimSpace(event.Event)
		event.Checkout.ID = strings.TrimSpace(event.Checkout.ID)
		event.Checkout.ExternalReference = strings.TrimSpace(event.Checkout.ExternalReference)
		event.Payment.ID = strings.TrimSpace(event.Payment.ID)
		event.Payment.ExternalReference = strings.TrimSpace(event.Payment.ExternalReference)
		if event.ID == "" || event.Event == "" {
			writeError(w, http.StatusBadRequest, "incomplete webhook")
			return
		}

		kind, action := classifyAsaasWebhook(event.Event)
		if kind == asaasWebhookIgnored {
			writeJSON(w, http.StatusOK, map[string]string{"status": "ignored"})
			return
		}
		if kind == asaasWebhookCheckout && event.Checkout.ID == "" {
			writeError(w, http.StatusBadRequest, "incomplete checkout webhook")
			return
		}
		if kind == asaasWebhookPayment {
			if event.Payment.ID == "" || event.Payment.ExternalReference == "" || strings.TrimSpace(event.Payment.Value.String()) == "" {
				writeError(w, http.StatusBadRequest, "incomplete payment webhook")
				return
			}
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
		var orderStatus, externalReference string
		var providerPaymentID *string
		var amountCents int32
		var accessExpiresAt time.Time

		if kind == asaasWebhookCheckout {
			err = tx.QueryRow(r.Context(), `
				SELECT po.id, po.user_id, po.module_id, po.status,
				       po.external_reference, po.amount_cents, po.provider_payment_id,
				       po.access_expires_at
				FROM purchase_orders po
				WHERE po.provider = 'asaas'
				  AND po.provider_checkout_id = $1
				FOR UPDATE
			`, event.Checkout.ID).Scan(&orderID, &userID, &moduleID, &orderStatus, &externalReference, &amountCents, &providerPaymentID, &accessExpiresAt)
			if event.Checkout.ExternalReference != "" && event.Checkout.ExternalReference != externalReference {
				writeError(w, http.StatusConflict, "checkout reference mismatch")
				return
			}
		} else {
			err = tx.QueryRow(r.Context(), `
				SELECT po.id, po.user_id, po.module_id, po.status,
				       po.external_reference, po.amount_cents, po.provider_payment_id,
				       po.access_expires_at
				FROM purchase_orders po
				WHERE po.provider = 'asaas'
				  AND po.external_reference = $1
				FOR UPDATE
			`, event.Payment.ExternalReference).Scan(&orderID, &userID, &moduleID, &orderStatus, &externalReference, &amountCents, &providerPaymentID, &accessExpiresAt)
		}
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusServiceUnavailable, "payment order not reconciled")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load webhook order")
			return
		}

		if kind == asaasWebhookPayment {
			incomingCents, err := asaasPaymentValueCents(event.Payment.Value)
			if err != nil || incomingCents != amountCents {
				writeError(w, http.StatusConflict, "payment amount mismatch")
				return
			}
			if providerPaymentID != nil && *providerPaymentID != event.Payment.ID {
				writeError(w, http.StatusConflict, "payment id mismatch")
				return
			}
			if providerPaymentID == nil {
				if _, err := tx.Exec(r.Context(), `
					UPDATE purchase_orders
					SET provider_payment_id = $2, updated_at = now()
					WHERE id = $1 AND provider_payment_id IS NULL
				`, orderID, event.Payment.ID); err != nil {
					writeError(w, http.StatusConflict, "bind provider payment")
					return
				}
			}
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
					_, err = tx.Exec(r.Context(), `UPDATE purchase_orders SET status='paid', paid_at=COALESCE(paid_at, now()), updated_at=now() WHERE id=$1`, orderID)
				case billing.OrderCanceled:
					_, err = tx.Exec(r.Context(), `UPDATE purchase_orders SET status='canceled', canceled_at=COALESCE(canceled_at, now()), updated_at=now() WHERE id=$1`, orderID)
				case billing.OrderRefunded:
					_, err = tx.Exec(r.Context(), `UPDATE purchase_orders SET status='refunded', refunded_at=COALESCE(refunded_at, now()), updated_at=now() WHERE id=$1`, orderID)
				case billing.OrderChargeback:
					_, err = tx.Exec(r.Context(), `UPDATE purchase_orders SET status='chargeback', chargeback_at=COALESCE(chargeback_at, now()), updated_at=now() WHERE id=$1`, orderID)
				}
				if err != nil {
					writeError(w, http.StatusInternalServerError, "update order from webhook")
					return
				}
			}

			if transition.GrantAccess {
				if err := recordPaidModuleAccess(r.Context(), tx, userID, moduleID, orderID, accessExpiresAt); err != nil {
					writeError(w, http.StatusInternalServerError, "grant paid module access")
					return
				}
			}
			if transition.RevokeAccess {
				if err := revokePaidModuleAccess(r.Context(), tx, orderID, event.Event); err != nil {
					writeError(w, http.StatusInternalServerError, "revoke paid module access")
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

func classifyAsaasWebhook(event string) (asaasWebhookKind, *billing.PaymentAction) {
	var action billing.PaymentAction
	switch event {
	case "CHECKOUT_CREATED":
		return asaasWebhookCheckout, nil
	case "CHECKOUT_PAID":
		action = billing.PaymentConfirmed
		return asaasWebhookCheckout, &action
	case "CHECKOUT_CANCELED", "CHECKOUT_EXPIRED":
		action = billing.PaymentCanceled
		return asaasWebhookCheckout, &action
	case "PAYMENT_CONFIRMED", "PAYMENT_RECEIVED":
		action = billing.PaymentConfirmed
		return asaasWebhookPayment, &action
	case "PAYMENT_REFUNDED":
		action = billing.PaymentRefunded
		return asaasWebhookPayment, &action
	case "PAYMENT_CHARGEBACK_REQUESTED":
		action = billing.PaymentDisputed
		return asaasWebhookPayment, &action
	case "PAYMENT_PARTIALLY_REFUNDED", "PAYMENT_REFUND_IN_PROGRESS", "PAYMENT_REFUND_DENIED", "PAYMENT_CHARGEBACK_DISPUTE", "PAYMENT_AWAITING_CHARGEBACK_REVERSAL":
		return asaasWebhookPayment, nil
	default:
		return asaasWebhookIgnored, nil
	}
}

func asaasPaymentValueCents(value json.Number) (int32, error) {
	raw := strings.TrimSpace(value.String())
	if raw == "" {
		return 0, errors.New("missing value")
	}
	r, ok := new(big.Rat).SetString(raw)
	if !ok || r.Sign() < 0 {
		return 0, fmt.Errorf("invalid value %q", raw)
	}
	r.Mul(r, big.NewRat(100, 1))
	if r.Denom().Cmp(big.NewInt(1)) != 0 || !r.Num().IsInt64() {
		return 0, fmt.Errorf("value has sub-cent precision")
	}
	cents := r.Num().Int64()
	if cents > math.MaxInt32 {
		return 0, fmt.Errorf("value out of range")
	}
	return int32(cents), nil
}
