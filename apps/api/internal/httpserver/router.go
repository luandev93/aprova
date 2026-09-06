// Package httpserver wires the HTTP router and route groups.
package httpserver

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// NewRouter builds the top-level chi router. Routes under /api require a
// verified Firebase identity; /healthz stays open for Cloud Run health checks.
func NewRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string) http.Handler {
	q := sqlc.New(pool)
	r := chi.NewRouter()

	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   allowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Authorization", "Content-Type"},
		AllowCredentials: true,
	}))

	r.Get("/healthz", healthHandler(pool))

	r.Route("/api", func(r chi.Router) {
		r.Use(verifier.Middleware)

		r.Get("/me", meHandler)

		// Student-facing: published catalog only.
		r.Get("/courses", func(w http.ResponseWriter, r *http.Request) {
			courses, err := q.ListPublishedCourses(r.Context())
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list courses")
				return
			}
			if courses == nil {
				courses = []sqlc.Course{}
			}
			writeJSON(w, http.StatusOK, courses)
		})

		// Student-facing study content for published courses. Answer keys are
		// deliberately omitted from this surface.
		r.Mount("/courses", courseStudyRouter(pool))

		// Admin CRUD. Role/entitlement checks are a documented follow-up
		// (docs/app-handoff.md) — every /api/* route currently only requires
		// a verified Firebase identity, not a specific role.
		r.Mount("/admin", adminRouter(pool, q))
	})

	return r
}

// adminRouter is factored out so tests can exercise it directly, without the
// Firebase-verified /api wrapper that production traffic goes through.
func adminRouter(pool *pgxpool.Pool, q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()
	r.Mount("/courses", coursesRouter(pool, q))
	r.Mount("/plans", plansRouter(q))
	r.Mount("/subscriptions", subscriptionsRouter(q))
	r.Mount("/users/{userID}/subscription", userSubscriptionRouter(q))
	return r
}

func healthHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			w.WriteHeader(http.StatusServiceUnavailable)
			json.NewEncoder(w).Encode(map[string]string{"status": "degraded", "error": err.Error()})
			return
		}
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	}
}

func meHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := auth.UserFromContext(r.Context())
	if !ok {
		http.Error(w, "unauthenticated", http.StatusUnauthorized)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"uid": user.UID, "email": user.Email})
}
