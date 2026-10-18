package httpserver

import (
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// subscriptionsRouter manages user entitlement (which plan a user has and
// its status). Mounted at /api/admin/subscriptions and, per-user, at
// /api/admin/users/{userID}/subscription.
func subscriptionsRouter(q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		subs, err := q.ListSubscriptions(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list subscriptions")
			return
		}
		writeJSON(w, http.StatusOK, subs)
	})

	return r
}

func userSubscriptionRouter(q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		userID, err := pathUUID(r, "userID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}

		sub, err := q.GetSubscriptionByUser(r.Context(), userID)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "no subscription for user")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get subscription")
			return
		}
		writeJSON(w, http.StatusOK, sub)
	})

	r.Put("/", func(w http.ResponseWriter, r *http.Request) {
		userID, err := pathUUID(r, "userID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}

		var body struct {
			PlanID           string `json:"plan_id"`
			Status           string `json:"status"`
			CurrentPeriodEnd string `json:"current_period_end"`
		}
		if err := decodeJSON(r, &body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		var planID pgtype.UUID
		if err := planID.Scan(body.PlanID); err != nil {
			writeError(w, http.StatusBadRequest, "invalid plan id")
			return
		}

		var periodEnd pgtype.Timestamptz
		if body.CurrentPeriodEnd != "" {
			t, err := time.Parse(time.RFC3339, body.CurrentPeriodEnd)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid current_period_end (expected RFC3339)")
				return
			}
			periodEnd = pgtype.Timestamptz{Time: t, Valid: true}
		}

		sub, err := q.UpsertSubscription(r.Context(), sqlc.UpsertSubscriptionParams{
			UserID:           userID,
			PlanID:           planID,
			Status:           body.Status,
			CurrentPeriodEnd: periodEnd,
		})
		if err != nil {
			writeError(w, http.StatusBadRequest, "upsert subscription")
			return
		}
		writeJSON(w, http.StatusOK, sub)
	})

	return r
}
