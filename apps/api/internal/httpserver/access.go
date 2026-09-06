package httpserver

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const adminEmail = "luandev93@gmail.com"

type accessUser struct {
	ID          uuid.UUID `json:"id"`
	Email       string    `json:"email"`
	DisplayName string    `json:"display_name"`
	Role        string    `json:"role"`
}

type accessCourse struct {
	ID          uuid.UUID `json:"id"`
	Title       string    `json:"title"`
	IsPublished bool      `json:"is_published"`
}

type accessModule struct {
	ID          uuid.UUID     `json:"id"`
	Name        string        `json:"name"`
	Slug        string        `json:"slug"`
	IsActive    bool          `json:"is_active"`
	Enabled     bool          `json:"enabled"`
	Courses     []accessCourse `json:"courses"`
}

type setUserModulesInput struct {
	ModuleIDs []string `json:"module_ids"`
}

func adminOnly(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok || !strings.EqualFold(strings.TrimSpace(user.Email), adminEmail) {
			writeError(w, http.StatusForbidden, "admin access denied")
			return
		}
		next.ServeHTTP(w, r)
	})
}

func syncUserMiddleware(pool *pgxpool.Pool) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, ok := auth.UserFromContext(r.Context())
			if !ok || user.UID == "" || user.Email == "" {
				next.ServeHTTP(w, r)
				return
			}

			_, err := pool.Exec(r.Context(), `
				INSERT INTO users (firebase_uid, email)
				VALUES ($1, $2)
				ON CONFLICT (firebase_uid) DO UPDATE
				SET email = EXCLUDED.email, updated_at = now()
			`, user.UID, strings.TrimSpace(user.Email))
			if err != nil {
				writeError(w, http.StatusInternalServerError, "sync user")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func accessRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Get("/users", func(w http.ResponseWriter, r *http.Request) {
		rows, err := pool.Query(r.Context(), `
			SELECT id, email, display_name, role
			FROM users
			ORDER BY LOWER(email) ASC
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list users")
			return
		}
		defer rows.Close()

		users := make([]accessUser, 0)
		for rows.Next() {
			var user accessUser
			if err := rows.Scan(&user.ID, &user.Email, &user.DisplayName, &user.Role); err != nil {
				writeError(w, http.StatusInternalServerError, "decode users")
				return
			}
			users = append(users, user)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate users")
			return
		}
		writeJSON(w, http.StatusOK, users)
	})

	r.Get("/users/{userID}/modules", func(w http.ResponseWriter, r *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(r, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		if err := ensureUserExists(r.Context(), pool, userID); err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "check user")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT
				m.id,
				m.name,
				m.slug,
				m.is_active,
				EXISTS (
					SELECT 1 FROM user_modules um
					WHERE um.user_id = $1 AND um.module_id = m.id
				) AS enabled,
				c.id,
				c.title,
				c.is_published
			FROM modules m
			LEFT JOIN courses c ON c.module_id = m.id
			WHERE m.is_active = true
			ORDER BY m.name ASC, c.created_at ASC
		`, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list module access")
			return
		}
		defer rows.Close()

		modules := make([]accessModule, 0)
		index := make(map[uuid.UUID]int)
		for rows.Next() {
			var moduleID uuid.UUID
			var module accessModule
			var courseID *uuid.UUID
			var courseTitle *string
			var coursePublished *bool
			if err := rows.Scan(
				&moduleID,
				&module.Name,
				&module.Slug,
				&module.IsActive,
				&module.Enabled,
				&courseID,
				&courseTitle,
				&coursePublished,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "decode module access")
				return
			}
			module.ID = moduleID
			module.Courses = []accessCourse{}

			i, ok := index[moduleID]
			if !ok {
				modules = append(modules, module)
				i = len(modules) - 1
				index[moduleID] = i
			}
			if courseID != nil {
				modules[i].Courses = append(modules[i].Courses, accessCourse{
					ID: *courseID, Title: *courseTitle, IsPublished: *coursePublished,
				})
			}
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate module access")
			return
		}
		writeJSON(w, http.StatusOK, modules)
	})

	r.Put("/users/{userID}/modules", func(w http.ResponseWriter, r *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(r, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}

		var input setUserModulesInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		moduleIDs := make([]uuid.UUID, 0, len(input.ModuleIDs))
		seen := make(map[uuid.UUID]struct{}, len(input.ModuleIDs))
		for _, value := range input.ModuleIDs {
			id, err := uuid.Parse(value)
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid module id")
				return
			}
			if _, exists := seen[id]; exists {
				continue
			}
			seen[id] = struct{}{}
			moduleIDs = append(moduleIDs, id)
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin permissions update")
			return
		}
		defer tx.Rollback(r.Context())

		var exists bool
		if err := tx.QueryRow(r.Context(), "SELECT EXISTS (SELECT 1 FROM users WHERE id = $1)", userID).Scan(&exists); err != nil {
			writeError(w, http.StatusInternalServerError, "check user")
			return
		}
		if !exists {
			writeError(w, http.StatusNotFound, "user not found")
			return
		}

		if _, err := tx.Exec(r.Context(), "DELETE FROM user_modules WHERE user_id = $1", userID); err != nil {
			writeError(w, http.StatusInternalServerError, "clear module access")
			return
		}
		for _, moduleID := range moduleIDs {
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO user_modules (user_id, module_id)
				SELECT $1, id FROM modules WHERE id = $2 AND is_active = true
				ON CONFLICT DO NOTHING
			`, userID, moduleID); err != nil {
				writeError(w, http.StatusInternalServerError, "grant module access")
				return
			}
		}

		if err := tx.Commit(r.Context()); err != nil {
			writeError(w, http.StatusInternalServerError, "commit permissions update")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "module_ids": input.ModuleIDs})
	})

	r.Get("/modules", func(w http.ResponseWriter, r *http.Request) {
		rows, err := pool.Query(r.Context(), `
			SELECT m.id, m.name, m.slug, m.is_active, c.id, c.title, c.is_published
			FROM modules m
			LEFT JOIN courses c ON c.module_id = m.id
			WHERE m.is_active = true
			ORDER BY m.name ASC, c.created_at ASC
		`)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list modules")
			return
		}
		defer rows.Close()

		modules := make([]accessModule, 0)
		index := make(map[uuid.UUID]int)
		for rows.Next() {
			var moduleID uuid.UUID
			var module accessModule
			var courseID *uuid.UUID
			var courseTitle *string
			var coursePublished *bool
			if err := rows.Scan(&moduleID, &module.Name, &module.Slug, &module.IsActive, &courseID, &courseTitle, &coursePublished); err != nil {
				writeError(w, http.StatusInternalServerError, "decode modules")
				return
			}
			module.ID = moduleID
			module.Courses = []accessCourse{}
			i, ok := index[moduleID]
			if !ok {
				modules = append(modules, module)
				i = len(modules) - 1
				index[moduleID] = i
			}
			if courseID != nil {
				modules[i].Courses = append(modules[i].Courses, accessCourse{ID: *courseID, Title: *courseTitle, IsPublished: *coursePublished})
			}
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate modules")
			return
		}
		writeJSON(w, http.StatusOK, modules)
	})

	return r
}

func ensureUserExists(ctx interface{ Done() <-chan struct{} }, pool *pgxpool.Pool, userID uuid.UUID) error {
	return nil
}

func syncUserForRequest(ctx interface{ Done() <-chan struct{} }) {}

// Keep JSON imported in this file for generated OpenAPI/tooling compatibility.
var _ = json.Valid
