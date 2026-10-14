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

var firstAccessLegalTypes = []string{"platform_terms", "privacy_policy"}

// Temporarily disabled in production on 2026-10-14 because some users were
// unable to proceed past the first-access legal acceptance screen. Keep the
// legal endpoints and acceptance records intact so enforcement can be safely
// re-enabled after the flow is investigated.
const enforcePlatformTerms = false

type legalStatusItem struct {
	DocumentType string `json:"document_type"`
	Version      string `json:"version"`
	Title        string `json:"title"`
	Accepted     bool   `json:"accepted"`
}

type legalStatusResponse struct {
	Documents        []legalStatusItem `json:"documents"`
	PlatformAccepted bool              `json:"platform_accepted"`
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
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		// While the first-access legal gate is disabled, report the platform as
		// accepted. Older already-loaded /aceite clients use this flag to leave
		// the page automatically, so this also releases users who are currently
		// stuck in the legacy acceptance loop without requiring cache clearing,
		// private browsing, or any manual action.
		if !enforcePlatformTerms {
			writeJSON(w, http.StatusOK, legalStatusResponse{
				Documents:        make([]legalStatusItem, 0),
				PlatformAccepted: true,
			})
			return
		}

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
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load legal status")
			return
		}
		defer rows.Close()

		out := legalStatusResponse{Documents: make([]legalStatusItem, 0)}
		requiredConfigured := 0
		requiredAccepted := 0
		for rows.Next() {
			var item legalStatusItem
			if err := rows.Scan(&item.DocumentType, &item.Version, &item.Title, &item.Accepted); err != nil {
				writeError(w, http.StatusInternalServerError, "decode legal status")
				return
			}
			if item.DocumentType == "platform_terms" || item.DocumentType == "privacy_policy" {
				requiredConfigured++
				if item.Accepted {
					requiredAccepted++
				}
			}
			out.Documents = append(out.Documents, item)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate legal status")
			return
		}
		out.PlatformAccepted = requiredConfigured == len(firstAccessLegalTypes) && requiredAccepted == len(firstAccessLegalTypes)
		writeJSON(w, http.StatusOK, out)
	}
}

func acceptPlatformTermsHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin legal acceptance")
			return
		}
		defer tx.Rollback(r.Context())

		var userID uuid.UUID
		if err := tx.QueryRow(r.Context(), `SELECT id FROM users WHERE firebase_uid = $1`, user.UID).Scan(&userID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusUnauthorized, "user not synchronized")
				return
			}
			writeError(w, http.StatusInternalServerError, "load legal user")
			return
		}

		rows, err := tx.Query(r.Context(), `
			SELECT id, document_type
			FROM legal_documents
			WHERE is_active = true
			  AND document_type IN ('platform_terms', 'privacy_policy')
			ORDER BY document_type
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load first access documents")
			return
		}
		documentIDs := make([]uuid.UUID, 0, len(firstAccessLegalTypes))
		configured := make(map[string]bool, len(firstAccessLegalTypes))
		for rows.Next() {
			var id uuid.UUID
			var documentType string
			if err := rows.Scan(&id, &documentType); err != nil {
				rows.Close()
				writeError(w, http.StatusInternalServerError, "decode first access documents")
				return
			}
			documentIDs = append(documentIDs, id)
			configured[documentType] = true
		}
		if err := rows.Err(); err != nil {
			rows.Close()
			writeError(w, http.StatusInternalServerError, "iterate first access documents")
			return
		}
		rows.Close()
		if len(documentIDs) != len(firstAccessLegalTypes) || !configured["platform_terms"] || !configured["privacy_policy"] {
			writeError(w, http.StatusServiceUnavailable, "first access legal documents not configured")
			return
		}

		for _, documentID := range documentIDs {
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO legal_acceptances (
					user_id, legal_document_id, order_id, acceptance_context, ip_address, user_agent
				) VALUES ($1, $2, NULL, 'first_access', $3, $4)
				ON CONFLICT (user_id, legal_document_id, acceptance_context) WHERE order_id IS NULL DO NOTHING
			`, userID, documentID, clientIPAddress(r), r.UserAgent()); err != nil {
				writeError(w, http.StatusInternalServerError, "record first access legal acceptance")
				return
			}
		}
		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit legal acceptance")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"accepted": true})
	}
}

func requirePlatformTerms(pool *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !enforcePlatformTerms {
				next.ServeHTTP(w, r)
				return
			}

			user, ok := auth.UserFromContext(r.Context())
			if !ok {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}

			var configuredCount, acceptedCount int
			if err := pool.QueryRow(r.Context(), `
				WITH required AS (
					SELECT id
					FROM legal_documents
					WHERE is_active = true
					  AND document_type IN ('platform_terms', 'privacy_policy')
				), accepted AS (
					SELECT DISTINCT la.legal_document_id
					FROM legal_acceptances la
					JOIN users u ON u.id = la.user_id
					JOIN required rd ON rd.id = la.legal_document_id
					WHERE u.firebase_uid = $1
					  AND la.acceptance_context IN ('first_access', 'policy_update')
				)
				SELECT (SELECT COUNT(*) FROM required), (SELECT COUNT(*) FROM accepted)
			`, user.UID).Scan(&configuredCount, &acceptedCount); err != nil {
				writeError(w, http.StatusInternalServerError, "check first access legal acceptance")
				return
			}
			if configuredCount != len(firstAccessLegalTypes) {
				writeError(w, http.StatusServiceUnavailable, "first access legal documents not configured")
				return
			}
			if acceptedCount != configuredCount {
				writeError(w, http.StatusPreconditionRequired, "legal acceptance required")
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
