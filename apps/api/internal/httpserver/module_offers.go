package httpserver

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type moduleOfferAdminRow struct {
	ModuleID       uuid.UUID  `json:"module_id"`
	ModuleName     string     `json:"module_name"`
	ModuleSlug     string     `json:"module_slug"`
	ModuleActive   bool       `json:"module_active"`
	PlanID         *uuid.UUID `json:"plan_id"`
	PlanName       *string    `json:"plan_name"`
	PlanSlug       *string    `json:"plan_slug"`
	PriceCents     *int32     `json:"price_cents"`
	OfferActive    *bool      `json:"offer_active"`
}

type upsertModuleOfferRequest struct {
	PlanID   uuid.UUID `json:"plan_id"`
	IsActive bool      `json:"is_active"`
}

type moduleOfferResponse struct {
	ModuleID uuid.UUID `json:"module_id"`
	PlanID   uuid.UUID `json:"plan_id"`
	IsActive bool      `json:"is_active"`
}

func moduleOffersRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		rows, err := pool.Query(r.Context(), `
			SELECT m.id, m.name, m.slug, m.is_active,
			       mo.plan_id, p.name, p.slug, p.price_cents, mo.is_active
			FROM modules m
			LEFT JOIN module_offers mo ON mo.module_id = m.id
			LEFT JOIN plans p ON p.id = mo.plan_id
			ORDER BY m.name, m.id
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list module offers")
			return
		}
		defer rows.Close()

		out := make([]moduleOfferAdminRow, 0)
		for rows.Next() {
			var row moduleOfferAdminRow
			if err := rows.Scan(
				&row.ModuleID,
				&row.ModuleName,
				&row.ModuleSlug,
				&row.ModuleActive,
				&row.PlanID,
				&row.PlanName,
				&row.PlanSlug,
				&row.PriceCents,
				&row.OfferActive,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "decode module offers")
				return
			}
			out = append(out, row)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate module offers")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Put("/{moduleID}", func(w http.ResponseWriter, r *http.Request) {
		moduleID, err := uuid.Parse(chi.URLParam(r, "moduleID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid module id")
			return
		}
		var body upsertModuleOfferRequest
		if err := decodeJSON(r, &body); err != nil || body.PlanID == uuid.Nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		var out moduleOfferResponse
		err = pool.QueryRow(r.Context(), `
			INSERT INTO module_offers (module_id, plan_id, is_active)
			SELECT m.id, p.id, $3
			FROM modules m
			CROSS JOIN plans p
			WHERE m.id = $1 AND p.id = $2
			ON CONFLICT (module_id) DO UPDATE
			SET plan_id = EXCLUDED.plan_id,
			    is_active = EXCLUDED.is_active,
			    updated_at = now()
			RETURNING module_id, plan_id, is_active
		`, moduleID, body.PlanID, body.IsActive).Scan(&out.ModuleID, &out.PlanID, &out.IsActive)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "module or plan not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "save module offer")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})

	return r
}
