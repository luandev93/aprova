package httpserver

import (
	"errors"
	"fmt"
	"net"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/billing"
)

const purchaseCurrency = "BRL"

type createOrderRequest struct {
	RequestID   uuid.UUID `json:"request_id"`
	ModuleID    uuid.UUID `json:"module_id"`
	AcceptLegal bool      `json:"accept_legal"`
}

type createOrderResponse struct {
	ID              uuid.UUID `json:"id"`
	ModuleID        uuid.UUID `json:"module_id"`
	AmountCents     int32     `json:"amount_cents"`
	Currency        string    `json:"currency"`
	Status          string    `json:"status"`
	AccessExpiresAt time.Time `json:"access_expires_at"`
	AccessEndDate   string    `json:"access_end_date"`
}

type checkoutResponse struct {
	OrderID     uuid.UUID `json:"order_id"`
	CheckoutID  string    `json:"checkout_id"`
	CheckoutURL string    `json:"checkout_url"`
	State       string    `json:"state"`
}

func ordersRouter(pool *pgxpool.Pool, checkout *checkoutRuntime) chi.Router {
	r := chi.NewRouter()
	r.Post("/", createOrderHandler(pool))
	r.Post("/{orderID}/checkout", createCheckoutHandler(pool, checkout))
	return r
}

func createOrderHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		var body createOrderRequest
		if err := decodeJSON(r, &body); err != nil || body.RequestID == uuid.Nil || body.ModuleID == uuid.Nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		// Harrison 22E is exclusively assigned by administrators, even if
		// somebody accidentally configures a price or calls checkout directly.
		var administrativeOnly bool
		if err := pool.QueryRow(r.Context(), "SELECT EXISTS (SELECT 1 FROM modules WHERE id=$1 AND slug='harrison-22e')", body.ModuleID).Scan(&administrativeOnly); err != nil {
			writeError(w, http.StatusInternalServerError, "check module access mode")
			return
		}
		if administrativeOnly {
			writeError(w, http.StatusNotFound, "module is assigned administratively")
			return
		}
		if !body.AcceptLegal {
			writeError(w, http.StatusUnprocessableEntity, "legal acceptance is required")
			return
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin order")
			return
		}
		defer tx.Rollback(r.Context())

		var userID uuid.UUID
		if err := tx.QueryRow(r.Context(), `
			SELECT id
			FROM users
			WHERE firebase_uid = $1
		`, user.UID).Scan(&userID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusUnauthorized, "user not synchronized")
				return
			}
			writeError(w, http.StatusInternalServerError, "load user")
			return
		}

		// request_id is a client-generated random UUID used as the order ID.
		// Re-sending the same request after a timeout returns the same order
		// instead of creating a second pending purchase.
		var existingUserID, existingModuleID uuid.UUID
		var existingAmount int32
		var existingCurrency, existingStatus string
		var existingExpiresAt time.Time
		err = tx.QueryRow(r.Context(), `
			SELECT user_id, module_id, amount_cents, currency, status, access_expires_at
			FROM purchase_orders
			WHERE id = $1
		`, body.RequestID).Scan(&existingUserID, &existingModuleID, &existingAmount, &existingCurrency, &existingStatus, &existingExpiresAt)
		if err == nil {
			if existingUserID != userID || existingModuleID != body.ModuleID {
				writeError(w, http.StatusConflict, "order request id already used")
				return
			}
			location, locErr := time.LoadLocation("America/Recife")
			if locErr != nil {
				writeError(w, http.StatusInternalServerError, "load business timezone")
				return
			}
			endDate, dateErr := billing.AccessEndDate(existingExpiresAt, location)
			if dateErr != nil {
				writeError(w, http.StatusInternalServerError, "calculate access end date")
				return
			}
			writeJSON(w, http.StatusOK, createOrderResponse{
				ID:              body.RequestID,
				ModuleID:        existingModuleID,
				AmountCents:     existingAmount,
				Currency:        existingCurrency,
				Status:          existingStatus,
				AccessExpiresAt: existingExpiresAt,
				AccessEndDate:   endDate.Format("2006-01-02"),
			})
			return
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusInternalServerError, "load existing order")
			return
		}

		var examDate time.Time
		var salesClosed bool
		if err := tx.QueryRow(r.Context(), `
			SELECT m.exam_date, (m.slug = $2 OR EXISTS (
				SELECT 1 FROM courses c WHERE c.module_id = m.id AND c.slug = $2
			))
			FROM modules m
			WHERE m.id = $1 AND m.is_active = true AND m.exam_date IS NOT NULL
		`, body.ModuleID, closedExuPreparationSlug).Scan(&examDate, &salesClosed); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "purchasable module not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "load module")
			return
		}
		if salesClosed {
			writeError(w, http.StatusGone, "sales for this preparation are closed")
			return
		}

		var amountCents int32
		if err := tx.QueryRow(r.Context(), `
			SELECT p.price_cents
			FROM module_offers mo
			JOIN plans p ON p.id = mo.plan_id
			WHERE mo.module_id = $1
			  AND mo.is_active = true
			  AND p.is_active = true
			  AND p.price_cents > 0
		`, body.ModuleID).Scan(&amountCents); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusConflict, "purchase offer is not configured")
				return
			}
			writeError(w, http.StatusInternalServerError, "load canonical offer")
			return
		}

		rows, err := tx.Query(r.Context(), `
			SELECT id, document_type
			FROM legal_documents
			WHERE is_active = true
			  AND document_type IN ('purchase_terms', 'privacy_policy')
			ORDER BY document_type
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load legal documents")
			return
		}
		legalDocumentIDs := make([]uuid.UUID, 0, 2)
		legalTypes := make(map[string]bool, 2)
		for rows.Next() {
			var id uuid.UUID
			var documentType string
			if err := rows.Scan(&id, &documentType); err != nil {
				rows.Close()
				writeError(w, http.StatusInternalServerError, "decode legal documents")
				return
			}
			legalDocumentIDs = append(legalDocumentIDs, id)
			legalTypes[documentType] = true
		}
		if err := rows.Err(); err != nil {
			rows.Close()
			writeError(w, http.StatusInternalServerError, "iterate legal documents")
			return
		}
		rows.Close()
		if len(legalDocumentIDs) != 2 || !legalTypes["purchase_terms"] || !legalTypes["privacy_policy"] {
			writeError(w, http.StatusConflict, "current legal documents are not configured")
			return
		}

		location, err := time.LoadLocation("America/Recife")
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load business timezone")
			return
		}
		examCalendarDate := time.Date(examDate.Year(), examDate.Month(), examDate.Day(), 0, 0, 0, 0, location)
		accessExpiresAt, err := billing.CalculateAccessExpiry(examCalendarDate, location)
		if err != nil {
			writeError(w, http.StatusUnprocessableEntity, "invalid exam date")
			return
		}
		accessEndDate, err := billing.AccessEndDate(accessExpiresAt, location)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "calculate access end date")
			return
		}

		orderID := body.RequestID
		externalReference := orderID.String()
		var persistedOrderID uuid.UUID
		err = tx.QueryRow(r.Context(), `
			INSERT INTO purchase_orders (
				id, user_id, module_id, amount_cents, currency, status,
				provider, external_reference, access_expires_at
			) VALUES ($1, $2, $3, $4, $5, 'pending', 'asaas', $6, $7)
			ON CONFLICT (id) DO NOTHING
			RETURNING id
		`, orderID, userID, body.ModuleID, amountCents, purchaseCurrency, externalReference, accessExpiresAt).Scan(&persistedOrderID)
		if errors.Is(err, pgx.ErrNoRows) {
			// A concurrent identical request won the race. Roll back this
			// transaction and let the client retry the same request_id; the
			// early lookup above will return the persisted order deterministically.
			writeError(w, http.StatusConflict, "order request already being processed")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "create order")
			return
		}

		ipAddress := clientIPAddress(r)
		userAgent := r.UserAgent()
		for _, documentID := range legalDocumentIDs {
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO legal_acceptances (
					user_id, legal_document_id, order_id, acceptance_context,
					ip_address, user_agent
				) VALUES ($1, $2, $3, 'purchase', $4, $5)
			`, userID, documentID, orderID, ipAddress, userAgent); err != nil {
				writeError(w, http.StatusInternalServerError, "record legal acceptance")
				return
			}
		}

		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit order")
			return
		}

		writeJSON(w, http.StatusCreated, createOrderResponse{
			ID:              persistedOrderID,
			ModuleID:        body.ModuleID,
			AmountCents:     amountCents,
			Currency:        purchaseCurrency,
			Status:          string(billing.OrderPending),
			AccessExpiresAt: accessExpiresAt,
			AccessEndDate:   accessEndDate.Format("2006-01-02"),
		})
	}
}

func createCheckoutHandler(pool *pgxpool.Pool, checkout *checkoutRuntime) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if checkout == nil || checkout.client == nil || checkout.callbackBaseURL == "" {
			writeError(w, http.StatusServiceUnavailable, "checkout provider is not configured")
			return
		}
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		orderID, err := uuid.Parse(chi.URLParam(r, "orderID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid order id")
			return
		}

		// Also reject checkout retries for pending orders created before retirement.
		// Existing paid access, webhooks and study routes remain untouched.
		var salesClosed bool
		if err := pool.QueryRow(r.Context(), `
			SELECT EXISTS (
				SELECT 1 FROM purchase_orders po
				JOIN users u ON u.id = po.user_id AND u.firebase_uid = $2
				JOIN modules m ON m.id = po.module_id
				WHERE po.id = $1 AND (m.slug = 'harrison-22e' OR m.slug = $3 OR EXISTS (
					SELECT 1 FROM courses c WHERE c.module_id = m.id AND c.slug = $3
				))
			)
		`, orderID, user.UID, closedExuPreparationSlug).Scan(&salesClosed); err != nil {
			writeError(w, http.StatusInternalServerError, "check order availability")
			return
		}
		if salesClosed {
			writeError(w, http.StatusGone, "sales for this preparation are closed")
			return
		}
		attemptID := uuid.New()
		var externalReference, moduleName string
		var amountCents int32
		var accessExpiresAt time.Time
		err = pool.QueryRow(r.Context(), `
			UPDATE purchase_orders po
			SET checkout_state = 'creating',
			    checkout_attempt_id = $3,
			    checkout_started_at = now(),
			    checkout_last_error_at = NULL,
			    updated_at = now()
			FROM users u, modules m
			WHERE po.id = $1
			  AND po.user_id = u.id
			  AND u.firebase_uid = $2
			  AND po.module_id = m.id
			  AND po.status = 'pending'
			  AND po.provider = 'asaas'
			  AND po.provider_checkout_id IS NULL
			  AND po.checkout_state IN ('not_started', 'failed')
			RETURNING po.external_reference, po.amount_cents, m.name, po.access_expires_at
		`, orderID, user.UID, attemptID).Scan(&externalReference, &amountCents, &moduleName, &accessExpiresAt)
		if errors.Is(err, pgx.ErrNoRows) {
			var status, state string
			var existingID *string
			err = pool.QueryRow(r.Context(), `
				SELECT po.status, po.checkout_state, po.provider_checkout_id
				FROM purchase_orders po
				JOIN users u ON u.id = po.user_id
				WHERE po.id = $1 AND u.firebase_uid = $2
			`, orderID, user.UID).Scan(&status, &state, &existingID)
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "order not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusInternalServerError, "load order checkout state")
				return
			}
			if state == "ready" && existingID != nil {
				checkoutURL, urlErr := billing.CheckoutURL(*existingID)
				if urlErr != nil {
					writeError(w, http.StatusInternalServerError, "build checkout URL")
					return
				}
				writeJSON(w, http.StatusOK, checkoutResponse{OrderID: orderID, CheckoutID: *existingID, CheckoutURL: checkoutURL, State: state})
				return
			}
			if state == "creating" {
				writeError(w, http.StatusConflict, "checkout creation is already in progress")
				return
			}
			writeError(w, http.StatusConflict, fmt.Sprintf("checkout unavailable for order status %s", status))
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "claim checkout creation")
			return
		}

		location, err := time.LoadLocation("America/Recife")
		if err != nil {
			markCheckoutFailed(r, pool, orderID, attemptID)
			writeError(w, http.StatusInternalServerError, "load business timezone")
			return
		}
		endDate, err := billing.AccessEndDate(accessExpiresAt, location)
		if err != nil {
			markCheckoutFailed(r, pool, orderID, attemptID)
			writeError(w, http.StatusInternalServerError, "calculate checkout access end date")
			return
		}

		providerCheckout, err := checkout.client.CreateCheckout(r.Context(), billing.AsaasCheckoutRequest{
			ExternalReference: externalReference,
			ItemName:          "Preparatório APROVA — " + moduleName,
			ItemDescription:   "Acesso temporário até " + endDate.Format("02/01/2006"),
			AmountCents:       amountCents,
			MinutesToExpire:   60,
			SuccessURL:        checkoutCallbackURL(checkout.callbackBaseURL, "success", orderID),
			CancelURL:         checkoutCallbackURL(checkout.callbackBaseURL, "cancel", orderID),
			ExpiredURL:        checkoutCallbackURL(checkout.callbackBaseURL, "expired", orderID),
		})
		if err != nil {
			markCheckoutFailed(r, pool, orderID, attemptID)
			writeError(w, http.StatusBadGateway, "checkout provider request failed")
			return
		}

		var savedCheckoutID string
		err = pool.QueryRow(r.Context(), `
			UPDATE purchase_orders
			SET checkout_state = 'ready', provider_checkout_id = $3, updated_at = now()
			WHERE id = $1 AND checkout_attempt_id = $2 AND checkout_state = 'creating'
			RETURNING provider_checkout_id
		`, orderID, attemptID, providerCheckout.ID).Scan(&savedCheckoutID)
		if err != nil {
			// Do not reset to failed here: the provider already created a Checkout.
			// Leaving state=creating prevents an automatic retry from creating a
			// second external Checkout before manual reconciliation by externalReference.
			writeError(w, http.StatusInternalServerError, "persist provider checkout id")
			return
		}

		checkoutURL, err := billing.CheckoutURL(savedCheckoutID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "build checkout URL")
			return
		}
		writeJSON(w, http.StatusCreated, checkoutResponse{OrderID: orderID, CheckoutID: savedCheckoutID, CheckoutURL: checkoutURL, State: "ready"})
	}
}

func markCheckoutFailed(r *http.Request, pool *pgxpool.Pool, orderID, attemptID uuid.UUID) {
	_, _ = pool.Exec(r.Context(), `
		UPDATE purchase_orders
		SET checkout_state = 'failed', checkout_last_error_at = now(), updated_at = now()
		WHERE id = $1 AND checkout_attempt_id = $2 AND checkout_state = 'creating'
	`, orderID, attemptID)
}

func checkoutCallbackURL(baseURL, result string, orderID uuid.UUID) string {
	return fmt.Sprintf("%s/preparatorios?checkout=%s&order=%s", baseURL, result, orderID.String())
}

func clientIPAddress(r *http.Request) any {
	host := r.RemoteAddr
	if splitHost, _, err := net.SplitHostPort(host); err == nil {
		host = splitHost
	}
	if net.ParseIP(host) == nil {
		return nil
	}
	return host
}
