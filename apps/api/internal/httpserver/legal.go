package httpserver

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type legalStatusItem struct {
	DocumentType string `json:"document_type"`
	Version      string `json:"version"`
	Title        string `json:"title"`
	Accepted     bool   `json:"accepted"`
}

type legalStatusResponse struct {
	Documents []legalStatusItem `json:"documents"`
	PlatformAccepted bool       `json:"platform_accepted"`
}

func legalRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	r.Get("/status", legalStatusHandler(pool))
	r.Post("/accept-platform", acceptPlatformTermsHandler(pool))
	return r
}

func legalStatusHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
		rows, err := pool.Query(r.Context(), `
			SELECT ld.document_type, ld.version, ld.title,
			       EXISTS (
			           SELECT 1 FROM legal_acceptances la
			           JOIN users u ON u.id = la.user_id
			           WHERE u.firebase_uid = $1
			             AND la.legal_document_id = ld.id
			             AND la.acceptance_context IN ('first_access', 'policy_update')
			       )
			FROM legal_documents ld
			WHERE ld.is_active = true
			ORDER BY ld.document_type
		`, user.UID)
		if err != nil { writeError(w, http.StatusInternalServerError, "load legal status"); return }
		defer rows.Close()
		out := legalStatusResponse{Documents: make([]legalStatusItem, 0)}
		for rows.Next() {
			var item legalStatusItem
			if err := rows.Scan(&item.DocumentType, &item.Version, &item.Title, &item.Accepted); err != nil { writeError(w, http.StatusInternalServerError, "decode legal status"); return }
			if item.DocumentType == "platform_terms" { out.PlatformAccepted = item.Accepted }
			out.Documents = append(out.Documents, item)
		}
		writeJSON(w, http.StatusOK, out)
	}
}

func acceptPlatformTermsHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
		var userID, documentID uuid.UUID
		err := pool.QueryRow(r.Context(), `
			SELECT u.id, ld.id
			FROM users u
			CROSS JOIN legal_documents ld
			WHERE u.firebase_uid = $1
			  AND ld.document_type = 'platform_terms'
			  AND ld.is_active = true
		`, user.UID).Scan(&userID, &documentID)
		if errors.Is(err, pgx.ErrNoRows) { writeError(w, http.StatusServiceUnavailable, "platform terms not configured"); return }
		if err != nil { writeError(w, http.StatusInternalServerError, "load platform terms"); return }
		if _, err := pool.Exec(r.Context(), `
			INSERT INTO legal_acceptances (
				user_id, legal_document_id, order_id, acceptance_context, ip_address, user_agent
			) VALUES ($1, $2, NULL, 'first_access', $3, $4)
			ON CONFLICT (user_id, legal_document_id, acceptance_context) WHERE order_id IS NULL DO NOTHING
		`, userID, documentID, clientIPAddress(r), r.UserAgent()); err != nil {
			writeError(w, http.StatusInternalServerError, "record platform terms acceptance")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"accepted": true})
	}
}

func requirePlatformTerms(pool *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, ok := auth.UserFromContext(r.Context())
			if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
			var documentID uuid.UUID
			if err := pool.QueryRow(r.Context(), `SELECT id FROM legal_documents WHERE document_type='platform_terms' AND is_active=true`).Scan(&documentID); err != nil {
				if errors.Is(err, pgx.ErrNoRows) { writeError(w, http.StatusServiceUnavailable, "platform terms not configured"); return }
				writeError(w, http.StatusInternalServerError, "load platform terms"); return
			}
			var accepted bool
			if err := pool.QueryRow(r.Context(), `
				SELECT EXISTS (
					SELECT 1 FROM legal_acceptances la
					JOIN users u ON u.id = la.user_id
					WHERE u.firebase_uid = $1 AND la.legal_document_id = $2
					  AND la.acceptance_context IN ('first_access','policy_update')
				)
			`, user.UID, documentID).Scan(&accepted); err != nil { writeError(w, http.StatusInternalServerError, "check platform terms"); return }
			if !accepted { writeError(w, http.StatusPreconditionRequired, "legal acceptance required"); return }
			next.ServeHTTP(w, r)
		})
	}
}
