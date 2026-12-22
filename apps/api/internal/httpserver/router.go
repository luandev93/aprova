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

type checkoutRuntime struct { client *billing.AsaasClient; callbackBaseURL string; webhookToken string }

func NewRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string) http.Handler { return newRouter(pool, verifier, allowedOrigins, nil) }
func NewRouterWithAsaas(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string, client *billing.AsaasClient, callbackBaseURL, webhookToken string) http.Handler {
	var checkout *checkoutRuntime
	if client != nil { checkout = &checkoutRuntime{client: client, callbackBaseURL: strings.TrimRight(callbackBaseURL, "/"), webhookToken: strings.TrimSpace(webhookToken)} }
	return newRouter(pool, verifier, allowedOrigins, checkout)
}

func newRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string, checkout *checkoutRuntime) http.Handler {
	q := sqlc.New(pool); r := chi.NewRouter()
	r.Use(middleware.RequestID); r.Use(middleware.RealIP); r.Use(middleware.Logger); r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{AllowedOrigins: allowedOrigins, AllowedMethods: []string{"GET","POST","PUT","PATCH","DELETE","OPTIONS"}, AllowedHeaders: []string{"Authorization","Content-Type","asaas-access-token"}, AllowCredentials: true}))
	r.Get("/health", healthHandler(pool))
	r.Route("/api", func(r chi.Router) {
		r.Post("/support", supportHandler(sendSupportEmail))
		r.Get("/public/offers/{courseSlug}", publicOfferCheckoutHandler(pool, checkout))
		if checkout != nil && checkout.webhookToken != "" { r.Post("/webhooks/asaas", asaasWebhookHandler(pool, checkout.webhookToken)) }
		r.Group(func(r chi.Router) {
			r.Use(verifier.Middleware); r.Use(syncUserMiddleware(pool)); r.Use(singleActiveLoginMiddleware(pool)); r.Get("/me", meHandler)
			r.Mount("/legal", legalRouter(pool))
			r.Mount("/orders", purchaseOrdersRouter(pool, checkout))
			r.Route("/admin", func(r chi.Router) { r.Use(adminOnly); r.Mount("/", adminRouter(pool, q, verifier)) })
			r.Group(func(r chi.Router) {
				r.Use(requirePlatformTerms(pool))
				r.Get("/student/modules", studentModulesHandler(pool))
				r.Get("/student/subjects/{subjectID}", studentSubjectHandler(pool))
				r.Mount("/courses", courseStudyRouter(pool))
				r.Mount("/student/harrison-22e", harrison22eStudentRouter(pool))
				r.Mount("/student", studentExperienceRouter(pool))
				r.Mount("/student/mock-exams", mockExamsRouter(pool))
				r.Get("/student/sefaz-pe-simulado", sefazpeSimuladoHandler(pool))
				r.Mount("/student/quick-quiz", quickQuizStateRouter(pool))
			})
		})
	})
	return r
}

func adminRouter(pool *pgxpool.Pool, q *sqlc.Queries, verifier *auth.Verifier) chi.Router {
	r := chi.NewRouter(); r.Mount("/courses", coursesRouter(pool, q)); r.Mount("/plans", plansRouter(q)); r.Mount("/offers", moduleOffersRouter(pool)); r.Mount("/subscriptions", subscriptionsRouter(q)); r.Mount("/users/{userID}/subscription", userSubscriptionRouter(q)); r.Mount("/access", accessRouter(pool, verifier)); r.Mount("/students", adminStudentsRouter(pool)); r.Mount("/harrison-22e", harrison22ePreviewRouter(pool)); return r
}
func healthHandler(pool *pgxpool.Pool) http.HandlerFunc{return func(w http.ResponseWriter,r *http.Request){if err:=pool.Ping(r.Context());err!=nil{w.WriteHeader(http.StatusServiceUnavailable);json.NewEncoder(w).Encode(map[string]string{"status":"degraded","error":err.Error()});return};w.Header().Set("Content-Type","application/json");w.WriteHeader(http.StatusOK);json.NewEncoder(w).Encode(map[string]string{"status":"ok"})}}
func meHandler(w http.ResponseWriter,r *http.Request){user,ok:=auth.UserFromContext(r.Context());if !ok{http.Error(w,"unauthenticated",http.StatusUnauthorized);return};w.Header().Set("Content-Type","application/json");json.NewEncoder(w).Encode(map[string]string{"uid":user.UID,"email":user.Email})}
