// Package httpserver wires the HTTP router and route groups.
package httpserver

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/billing"
	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

type checkoutRuntime struct {
	client          *billing.AsaasClient
	callbackBaseURL string
}

func NewRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string) http.Handler {
	return newRouter(pool, verifier, allowedOrigins, nil)
}

// NewRouterWithAsaas enables only the hosted Checkout creation path. Payment
// confirmation still depends on the authenticated/idempotent webhook path.
func NewRouterWithAsaas(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string, client *billing.AsaasClient, callbackBaseURL string) http.Handler {
	var checkout *checkoutRuntime
	if client != nil {
		checkout = &checkoutRuntime{client: client, callbackBaseURL: strings.TrimRight(callbackBaseURL, "/")}
	}
	return newRouter(pool, verifier, allowedOrigins, checkout)
}

func newRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string, checkout *checkoutRuntime) http.Handler {
	q := sqlc.New(pool)
	r := chi.NewRouter()
	r.Use(middleware.RequestID); r.Use(middleware.RealIP); r.Use(middleware.Logger); r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{AllowedOrigins: allowedOrigins, AllowedMethods: []string{"GET","POST","PUT","PATCH","DELETE","OPTIONS"}, AllowedHeaders: []string{"Authorization","Content-Type"}, AllowCredentials: true}))
	r.Get("/health", healthHandler(pool))
	r.Route("/api", func(r chi.Router) {
		// The support form lives on the login screen, so this endpoint must be
		// available before authentication. It still has strict validation,
		// honeypot filtering and per-IP throttling in supportHandler.
		r.Post("/support", supportHandler(sendSupportEmail))

		r.Group(func(r chi.Router) {
			r.Use(verifier.Middleware); r.Use(syncUserMiddleware(pool)); r.Get("/me", meHandler)
			r.Get("/student/modules", studentModulesHandler(pool))
			r.Get("/student/subjects/{subjectID}", studentSubjectHandler(pool))
			// Purchase orders are authenticated and derive price/legal versions on
			// the server. Checkout is optional and remains sandbox-configured until
			// the release gates explicitly enable a provider credential.
			r.Mount("/orders", ordersRouter(pool, checkout))
			// courseStudyRouter owns both course listing (GET /) and a single
			// course's content (GET /{courseID}); this used to also be registered
			// inline here, which duplicated the same route.
			r.Mount("/courses",courseStudyRouter(pool)); r.Mount("/student",studentExperienceRouter(pool)); r.Mount("/student/mock-exams",mockExamsRouter(pool))
			r.Route("/admin",func(r chi.Router){r.Use(adminOnly);r.Mount("/",adminRouter(pool,q,verifier))})
		})
	})
	return r
}

// adminRouter is factored out so tests can exercise it directly, without the
// adminOnly middleware that production traffic goes through.
func adminRouter(pool *pgxpool.Pool, q *sqlc.Queries, verifier *auth.Verifier) chi.Router {
	r := chi.NewRouter()
	r.Mount("/courses", coursesRouter(pool, q))
	r.Mount("/plans", plansRouter(q))
	r.Mount("/subscriptions", subscriptionsRouter(q))
	r.Mount("/users/{userID}/subscription", userSubscriptionRouter(q))
	r.Mount("/access", accessRouter(pool, verifier))
	return r
}

func healthHandler(pool *pgxpool.Pool) http.HandlerFunc{return func(w http.ResponseWriter,r *http.Request){if err:=pool.Ping(r.Context());err!=nil{w.WriteHeader(http.StatusServiceUnavailable);json.NewEncoder(w).Encode(map[string]string{"status":"degraded","error":err.Error()});return};w.Header().Set("Content-Type","application/json");w.WriteHeader(http.StatusOK);json.NewEncoder(w).Encode(map[string]string{"status":"ok"})}}
func meHandler(w http.ResponseWriter,r *http.Request){user,ok:=auth.UserFromContext(r.Context());if !ok{http.Error(w,"unauthenticated",http.StatusUnauthorized);return};w.Header().Set("Content-Type","application/json");json.NewEncoder(w).Encode(map[string]string{"uid":user.UID,"email":user.Email})}
