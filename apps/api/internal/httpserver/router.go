// Package httpserver wires the HTTP router and route groups.
package httpserver

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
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
		r.Use(syncUserMiddleware(pool))

		r.Get("/me", meHandler)

		// Student-facing: only published courses belonging to modules granted
		// to the authenticated user are visible.
		r.Get("/courses", func(w http.ResponseWriter, r *http.Request) {
			user, ok := auth.UserFromContext(r.Context())
			if !ok {
				http.Error(w, "unauthenticated", http.StatusUnauthorized)
				return
			}

			type studentCourse struct {
				ID          uuid.UUID `json:"id"`
				Title       string    `json:"title"`
				Slug        string    `json:"slug"`
				Description string    `json:"description"`
				IsPublished bool      `json:"is_published"`
				CreatedAt   string    `json:"created_at"`
				UpdatedAt   string    `json:"updated_at"`
			}

			rows, err := pool.Query(r.Context(), `
				SELECT c.id, c.title, c.slug, c.description, c.is_published,
				       c.created_at::text, c.updated_at::text
				FROM courses c
				JOIN modules m ON m.id = c.module_id AND m.is_active = true
				JOIN user_modules um ON um.module_id = m.id
				JOIN users u ON u.id = um.user_id
				WHERE c.is_published = true
				  AND u.firebase_uid = $1
				ORDER BY c.created_at DESC
			`, user.UID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list accessible courses")
				return
			}
			defer rows.Close()

			courses := make([]studentCourse, 0)
			for rows.Next() {
				var course studentCourse
				if err := rows.Scan(
					&course.ID, &course.Title, &course.Slug, &course.Description,
					&course.IsPublished, &course.CreatedAt, &course.UpdatedAt,
				); err != nil {
					writeError(w, http.StatusInternalServerError, "decode accessible courses")
					return
				}
				courses = append(courses, course)
			}
			if err := rows.Err(); err != nil {
				writeError(w, http.StatusInternalServerError, "iterate accessible courses")
				return
			}
			writeJSON(w, http.StatusOK, courses)
		})

		// Student-facing study content for published courses. Answer keys are
		// deliberately omitted from this surface.
		r.Mount("/courses", courseStudyRouter(pool))

		// Admin is a separate security boundary. The Go API enforces that only
		// the owner account may reach these endpoints.
		r.Route("/admin", func(r chi.Router) {
			r.Use(adminOnly)
			r.Mount("/courses", coursesRouter(pool, q))
			r.Mount("/plans", plansRouter(q))
			r.Mount("/subscriptions", subscriptionsRouter(q))
			r.Mount("/users/{userID}/subscription", userSubscriptionRouter(q))
			r.Mount("/access", accessRouter(pool))
		})
	})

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

// Keep pgx referenced in this file for compatibility with handlers that use
// the shared package imports during incremental sqlc generation.
var _ = pgx.ErrNoRows
