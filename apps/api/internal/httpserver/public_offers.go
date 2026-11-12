package httpserver

import (
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/billing"
)

type publicOfferResponse struct {
	CourseSlug           string    `json:"course_slug"`
	CourseTitle          string    `json:"course_title"`
	ModuleID             uuid.UUID `json:"module_id"`
	AmountCents          int32     `json:"amount_cents"`
	Currency             string    `json:"currency"`
	ExamDate             string    `json:"exam_date"`
	AccessEndDate        string    `json:"access_end_date"`
	PurchaseTermsVersion string    `json:"purchase_terms_version"`
	PrivacyPolicyVersion string    `json:"privacy_policy_version"`
}

// Commercial retirement never changes enrollments, publication or student access.
const closedExuPreparationSlug = "medico-plantonista-exu-pe-2026"

const pmpePreparationSlug = "pmpe-qom-clinica-geral-2026"

// A configured plan alone must not advertise the new PMPE acquisition flow.
// Keep other course contracts unchanged while PMPE is brought online.
func publicOfferCheckoutHandler(pool *pgxpool.Pool, checkout *checkoutRuntime) http.HandlerFunc {
	loadOffer := publicOfferHandler(pool)
	return func(w http.ResponseWriter, r *http.Request) {
		if chi.URLParam(r, "courseSlug") == pmpePreparationSlug &&
			(checkout == nil || !checkout.client.IsProduction() || checkout.callbackBaseURL == "" || len(checkout.webhookToken) < 32) {
			w.Header().Set("Cache-Control", "no-store")
			writeError(w, http.StatusServiceUnavailable, "purchase is not available")
			return
		}
		loadOffer(w, r)
	}
}

func publicOfferHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		slug := chi.URLParam(r, "courseSlug")
		if slug == closedExuPreparationSlug || slug == "harrison-22e-medicina" {
			writeError(w, http.StatusNotFound, "offer not available")
			return
		}
		var out publicOfferResponse
		var examDate time.Time
		if err := pool.QueryRow(r.Context(), `
			SELECT c.slug, c.title, m.id, p.price_cents, m.exam_date
			FROM courses c
			JOIN modules m ON m.id = c.module_id AND m.is_active = true AND m.exam_date IS NOT NULL
			JOIN module_offers mo ON mo.module_id = m.id AND mo.is_active = true
			JOIN plans p ON p.id = mo.plan_id AND p.is_active = true AND p.price_cents > 0
			WHERE c.slug = $1 AND c.is_published = true
			AND m.slug <> $2 AND m.slug <> 'harrison-22e'
			AND NOT EXISTS (SELECT 1 FROM courses retired WHERE retired.module_id = m.id AND retired.slug = $2)
		`, slug, closedExuPreparationSlug).Scan(&out.CourseSlug, &out.CourseTitle, &out.ModuleID, &out.AmountCents, &examDate); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "offer not available")
				return
			}
			writeError(w, http.StatusInternalServerError, "load public offer")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT document_type, version
			FROM legal_documents
			WHERE is_active = true AND document_type IN ('purchase_terms', 'privacy_policy')
		`)
		if err != nil {
			writeError(w, http.StatusServiceUnavailable, "purchase legal documents unavailable")
			return
		}
		defer rows.Close()
		for rows.Next() {
			var documentType, version string
			if err := rows.Scan(&documentType, &version); err != nil {
				writeError(w, http.StatusInternalServerError, "decode legal versions")
				return
			}
			switch documentType {
			case "purchase_terms":
				out.PurchaseTermsVersion = version
			case "privacy_policy":
				out.PrivacyPolicyVersion = version
			}
		}
		if out.PurchaseTermsVersion == "" || out.PrivacyPolicyVersion == "" {
			writeError(w, http.StatusServiceUnavailable, "purchase legal documents unavailable")
			return
		}

		location, err := time.LoadLocation("America/Recife")
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load business timezone")
			return
		}
		examCalendarDate := time.Date(examDate.Year(), examDate.Month(), examDate.Day(), 0, 0, 0, 0, location)
		expiresAt, err := billing.CalculateAccessExpiry(examCalendarDate, location)
		if err != nil {
			writeError(w, http.StatusUnprocessableEntity, "invalid exam date")
			return
		}
		endDate, err := billing.AccessEndDate(expiresAt, location)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "calculate access end date")
			return
		}
		out.Currency = "BRL"
		out.ExamDate = examCalendarDate.Format("2006-01-02")
		out.AccessEndDate = endDate.Format("2006-01-02")
		writeJSON(w, http.StatusOK, out)
	}
}
