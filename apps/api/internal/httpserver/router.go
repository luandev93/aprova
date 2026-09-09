// Package httpserver wires the HTTP router and route groups.
package httpserver

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

func NewRouter(pool *pgxpool.Pool, verifier *auth.Verifier, allowedOrigins []string) http.Handler {
	q := sqlc.New(pool)
	r := chi.NewRouter()
	r.Use(middleware.RequestID); r.Use(middleware.RealIP); r.Use(middleware.Logger); r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{AllowedOrigins: allowedOrigins, AllowedMethods: []string{"GET","POST","PUT","PATCH","DELETE","OPTIONS"}, AllowedHeaders: []string{"Authorization","Content-Type"}, AllowCredentials: true}))
	r.Get("/health", healthHandler(pool))
	r.Route("/api", func(r chi.Router) {
		r.Use(verifier.Middleware); r.Use(syncUserMiddleware(pool)); r.Get("/me", meHandler)
		r.Get("/student/modules", studentModulesHandler(pool))
		r.Get("/student/subjects/{subjectID}", studentSubjectHandler(pool))
		r.Get("/courses", func(w http.ResponseWriter, req *http.Request) {
			user,ok:=auth.UserFromContext(req.Context());if !ok{http.Error(w,"unauthenticated",http.StatusUnauthorized);return}
			type studentCourse struct { ID uuid.UUID `json:"id"`; Title string `json:"title"`; Slug string `json:"slug"`; Description string `json:"description"`; IsPublished bool `json:"is_published"`; CreatedAt string `json:"created_at"`; UpdatedAt string `json:"updated_at"` }
			rows,err:=pool.Query(req.Context(),`SELECT c.id,c.title,c.slug,c.description,c.is_published,c.created_at::text,c.updated_at::text FROM courses c JOIN modules m ON m.id=c.module_id AND m.is_active=true JOIN user_modules um ON um.module_id=m.id JOIN users u ON u.id=um.user_id WHERE c.is_published=true AND u.firebase_uid=$1 ORDER BY c.created_at DESC`,user.UID);if err!=nil{writeError(w,http.StatusInternalServerError,"list accessible courses");return};defer rows.Close();courses:=make([]studentCourse,0);for rows.Next(){var c studentCourse;if err:=rows.Scan(&c.ID,&c.Title,&c.Slug,&c.Description,&c.IsPublished,&c.CreatedAt,&c.UpdatedAt);err!=nil{writeError(w,http.StatusInternalServerError,"decode accessible courses");return};courses=append(courses,c)};if err:=rows.Err();err!=nil{writeError(w,http.StatusInternalServerError,"iterate accessible courses");return};writeJSON(w,http.StatusOK,courses)
		})
		r.Mount("/courses",courseStudyRouter(pool)); r.Mount("/student",studentExperienceRouter(pool)); r.Mount("/student/mock-exams",mockExamsRouter(pool))
		r.Route("/admin",func(r chi.Router){r.Use(adminOnly);r.Mount("/",adminRouter(pool,q,verifier))})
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
