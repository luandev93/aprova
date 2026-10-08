package httpserver

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const maxPurchaseOrderBodyBytes = 64 << 10

type purchaseLegalVersionInput struct {
	PurchaseTermsVersion string `json:"purchase_terms_version"`
	PrivacyPolicyVersion string `json:"privacy_policy_version"`
}

// purchaseOrdersRouter adds a server-side guard to order creation without
// changing the checkout retry endpoint. The versions submitted by the browser
// must be exactly the active versions the public offer displayed.
func purchaseOrdersRouter(pool *pgxpool.Pool, checkout *checkoutRuntime) chi.Router {
	r := chi.NewRouter()
	r.Use(purchaseLegalVersionGuard(pool))
	r.Mount("/", ordersRouter(pool, checkout))
	return r
}

func purchaseLegalVersionGuard(pool *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Method != http.MethodPost || r.URL.Path != "/" {
				next.ServeHTTP(w, r)
				return
			}

			body, err := io.ReadAll(io.LimitReader(r.Body, maxPurchaseOrderBodyBytes+1))
			if err != nil || len(body) > maxPurchaseOrderBodyBytes {
				writeError(w, http.StatusBadRequest, "invalid order body")
				return
			}
			r.Body = io.NopCloser(bytes.NewReader(body))

			var input purchaseLegalVersionInput
			if err := json.Unmarshal(body, &input); err != nil {
				next.ServeHTTP(w, r)
				return
			}
			input.PurchaseTermsVersion = strings.TrimSpace(input.PurchaseTermsVersion)
			input.PrivacyPolicyVersion = strings.TrimSpace(input.PrivacyPolicyVersion)
			if input.PurchaseTermsVersion == "" || input.PrivacyPolicyVersion == "" {
				writeError(w, http.StatusConflict, "legal documents changed; refresh offer")
				return
			}

			var purchaseVersion, privacyVersion string
			if err := pool.QueryRow(r.Context(), `
				SELECT
					MAX(version) FILTER (WHERE document_type = 'purchase_terms'),
					MAX(version) FILTER (WHERE document_type = 'privacy_policy')
				FROM legal_documents
				WHERE is_active = true
				  AND document_type IN ('purchase_terms', 'privacy_policy')
			`).Scan(&purchaseVersion, &privacyVersion); err != nil {
				writeError(w, http.StatusServiceUnavailable, "purchase legal documents unavailable")
				return
			}
			if input.PurchaseTermsVersion != purchaseVersion || input.PrivacyPolicyVersion != privacyVersion {
				writeError(w, http.StatusConflict, "legal documents changed; refresh offer")
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
