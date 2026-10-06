package httpserver

import (
	"errors"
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

func ordersRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	r.Post("/", createOrderHandler(pool))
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
		if err := decodeJSON(r, &body); err != nil || body.ModuleID == uuid.Nil {
			writeError(w, http.StatusBadRequest, "invalid body")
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

		var examDate time.Time
		if err := tx.QueryRow(r.Context(), `
			SELECT exam_date
			FROM modules
			WHERE id = $1 AND is_active = true AND exam_date IS NOT NULL
		`, body.ModuleID).Scan(&examDate); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "purchasable module not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "load module")
			return
		}

		// Pricing fails closed while the current schema has no module-to-plan
		// relationship. The browser never supplies a price or plan identifier.
		// Exactly one active plan is required until an explicit offer mapping is
		// introduced in a reconciled migration.
		var activePlanCount int
		var amountCents int32
		if err := tx.QueryRow(r.Context(), `
			SELECT COUNT(*), COALESCE(MIN(price_cents), 0)::integer
			FROM plans
			WHERE is_active = true
		`).Scan(&activePlanCount, &amountCents); err != nil {
			writeError(w, http.StatusInternalServerError, "load canonical price")
			return
		}
		if activePlanCount != 1 || amountCents <= 0 {
			writeError(w, http.StatusConflict, "purchase offer is not configured")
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
		// PostgreSQL DATE is a calendar value, not an instant. Rebuild it in the
		// business timezone before applying the 30-day access rule so a UTC scan
		// cannot shift the official exam to the previous local day.
		examCalendarDate := time.Date(
			examDate.Year(), examDate.Month(), examDate.Day(),
			0, 0, 0, 0, location,
		)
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

		orderID := uuid.New()
		externalReference := orderID.String()
		if _, err := tx.Exec(r.Context(), `
			INSERT INTO purchase_orders (
				id, user_id, module_id, amount_cents, currency, status,
				provider, external_reference, access_expires_at
			) VALUES ($1, $2, $3, $4, $5, 'pending', 'asaas', $6, $7)
		`, orderID, userID, body.ModuleID, amountCents, purchaseCurrency, externalReference, accessExpiresAt); err != nil {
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
			ID:              orderID,
			ModuleID:        body.ModuleID,
			AmountCents:     amountCents,
			Currency:        purchaseCurrency,
			Status:          string(billing.OrderPending),
			AccessExpiresAt: accessExpiresAt,
			AccessEndDate:   accessEndDate.Format("2006-01-02"),
		})
	}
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
