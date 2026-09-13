package httpserver

import (
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const (
	legalTermsUser     = "TERMS_USER"
	legalTermsPartner  = "TERMS_PARTNER"
	legalPrivacyPolicy = "PRIVACY_POLICY"
)

type legalDocumentDefinition struct {
	Type    string
	Version string
	Title   string
	URL     string
}

var currentLegalDocuments = map[string]legalDocumentDefinition{
	legalTermsUser: {
		Type: legalTermsUser, Version: "1.0", Title: "Termos de Uso do APROVA", URL: "/termos",
	},
	legalTermsPartner: {
		Type: legalTermsPartner, Version: "1.0", Title: "Termos do Programa de Parceiros APROVA", URL: "/termos-parceiro",
	},
	legalPrivacyPolicy: {
		Type: legalPrivacyPolicy, Version: "1.0", Title: "Política de Privacidade do APROVA", URL: "/privacidade",
	},
}

type legalDocumentStatus struct {
	Type       string     `json:"type"`
	Version    string     `json:"version"`
	Title      string     `json:"title"`
	URL        string     `json:"url"`
	Required   bool       `json:"required"`
	Accepted   bool       `json:"accepted"`
	AcceptedAt *time.Time `json:"accepted_at"`
}

type legalStatusResponse struct {
	IsPartner   bool                  `json:"is_partner"`
	AllAccepted bool                  `json:"all_accepted"`
	Documents   []legalDocumentStatus `json:"documents"`
}

type legalAcceptInput struct {
	DocumentTypes []string `json:"document_types"`
}

func legalRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	r.Get("/status", legalStatusHandler(pool))
	r.Post("/accept", legalAcceptHandler(pool))
	return r
}

func loadLegalStatus(r *http.Request, pool *pgxpool.Pool) (legalStatusResponse, uuid.UUID, error) {
	identity, ok := auth.UserFromContext(r.Context())
	if !ok {
		return legalStatusResponse{}, uuid.Nil, pgx.ErrNoRows
	}

	var userID uuid.UUID
	var isPartner bool
	if err := pool.QueryRow(r.Context(), `
		SELECT u.id,
		       EXISTS (SELECT 1 FROM partners p WHERE p.user_id = u.id AND p.status = 'ATIVO')
		FROM users u
		WHERE u.firebase_uid = $1
	`, identity.UID).Scan(&userID, &isPartner); err != nil {
		return legalStatusResponse{}, uuid.Nil, err
	}

	accepted := make(map[string]time.Time)
	rows, err := pool.Query(r.Context(), `
		SELECT document_type, document_version, accepted_at
		FROM legal_acceptances
		WHERE user_id = $1
	`, userID)
	if err != nil {
		return legalStatusResponse{}, uuid.Nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var documentType, version string
		var acceptedAt time.Time
		if err := rows.Scan(&documentType, &version, &acceptedAt); err != nil {
			return legalStatusResponse{}, uuid.Nil, err
		}
		accepted[documentType+"@"+version] = acceptedAt
	}
	if err := rows.Err(); err != nil {
		return legalStatusResponse{}, uuid.Nil, err
	}

	requiredTypes := []string{legalTermsUser, legalPrivacyPolicy}
	if isPartner {
		requiredTypes = append(requiredTypes, legalTermsPartner)
	}

	status := legalStatusResponse{IsPartner: isPartner, AllAccepted: true, Documents: make([]legalDocumentStatus, 0, len(requiredTypes))}
	for _, documentType := range requiredTypes {
		definition := currentLegalDocuments[documentType]
		acceptedAt, found := accepted[definition.Type+"@"+definition.Version]
		item := legalDocumentStatus{
			Type: definition.Type, Version: definition.Version, Title: definition.Title, URL: definition.URL,
			Required: true, Accepted: found,
		}
		if found {
			acceptedCopy := acceptedAt
			item.AcceptedAt = &acceptedCopy
		} else {
			status.AllAccepted = false
		}
		status.Documents = append(status.Documents, item)
	}

	return status, userID, nil
}

func legalStatusHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		status, _, err := loadLegalStatus(r, pool)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}
			writeError(w, http.StatusInternalServerError, "load legal acceptance status")
			return
		}
		writeJSON(w, http.StatusOK, status)
	}
}

func legalAcceptHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		status, userID, err := loadLegalStatus(r, pool)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusUnauthorized, "unauthenticated")
				return
			}
			writeError(w, http.StatusInternalServerError, "load legal acceptance status")
			return
		}

		var input legalAcceptInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		if len(input.DocumentTypes) == 0 {
			writeError(w, http.StatusBadRequest, "document_types is required")
			return
		}

		allowed := map[string]bool{legalTermsUser: true, legalPrivacyPolicy: true}
		if status.IsPartner {
			allowed[legalTermsPartner] = true
		}

		uniqueTypes := make([]string, 0, len(input.DocumentTypes))
		seen := make(map[string]bool)
		for _, documentType := range input.DocumentTypes {
			documentType = strings.TrimSpace(documentType)
			if !allowed[documentType] {
				writeError(w, http.StatusBadRequest, "document type is not applicable to this account")
				return
			}
			if !seen[documentType] {
				seen[documentType] = true
				uniqueTypes = append(uniqueTypes, documentType)
			}
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin legal acceptance")
			return
		}
		defer tx.Rollback(r.Context())

		ipAddress := requestClientIP(r)
		userAgent := strings.TrimSpace(r.UserAgent())
		for _, documentType := range uniqueTypes {
			definition := currentLegalDocuments[documentType]
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO legal_acceptances (user_id, document_type, document_version, ip_address, user_agent)
				VALUES ($1, $2, $3, NULLIF($4, ''), NULLIF($5, ''))
				ON CONFLICT (user_id, document_type, document_version) DO NOTHING
			`, userID, definition.Type, definition.Version, ipAddress, userAgent); err != nil {
				writeError(w, http.StatusInternalServerError, "save legal acceptance")
				return
			}
		}

		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit legal acceptance")
			return
		}

		updated, _, err := loadLegalStatus(r, pool)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "reload legal acceptance status")
			return
		}
		writeJSON(w, http.StatusOK, updated)
	}
}

func requestClientIP(r *http.Request) string {
	value := strings.TrimSpace(r.RemoteAddr)
	if host, _, err := net.SplitHostPort(value); err == nil {
		return host
	}
	return value
}
