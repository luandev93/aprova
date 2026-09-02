package httpserver

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

func plansRouter(q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		plans, err := q.ListPlans(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list plans")
			return
		}
		writeJSON(w, http.StatusOK, plans)
	})

	r.Post("/", func(w http.ResponseWriter, r *http.Request) {
		var params sqlc.CreatePlanParams
		if err := decodeJSON(r, &params); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		plan, err := q.CreatePlan(r.Context(), params)
		if err != nil {
			writeError(w, http.StatusBadRequest, "create plan")
			return
		}
		writeJSON(w, http.StatusCreated, plan)
	})

	r.Route("/{planID}", func(r chi.Router) {
		r.Get("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "planID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid plan id")
				return
			}

			plan, err := q.GetPlan(r.Context(), id)
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "plan not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusInternalServerError, "get plan")
				return
			}
			writeJSON(w, http.StatusOK, plan)
		})

		r.Put("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "planID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid plan id")
				return
			}

			var body sqlc.CreatePlanParams
			if err := decodeJSON(r, &body); err != nil {
				writeError(w, http.StatusBadRequest, "invalid body")
				return
			}

			plan, err := q.UpdatePlan(r.Context(), sqlc.UpdatePlanParams{
				ID:         id,
				Name:       body.Name,
				Slug:       body.Slug,
				PriceCents: body.PriceCents,
				IsActive:   body.IsActive,
			})
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "plan not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusBadRequest, "update plan")
				return
			}
			writeJSON(w, http.StatusOK, plan)
		})

		r.Delete("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "planID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid plan id")
				return
			}

			if err := q.DeletePlan(r.Context(), id); err != nil {
				writeError(w, http.StatusInternalServerError, "delete plan")
				return
			}
			w.WriteHeader(http.StatusNoContent)
		})
	})

	return r
}
