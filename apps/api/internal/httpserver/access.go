package httpserver

import (
	"context"
	"log"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	fbauth "firebase.google.com/go/v4/auth"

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
	ID       uuid.UUID      `json:"id"`
	Name     string         `json:"name"`
	Slug     string         `json:"slug"`
	IsActive bool           `json:"is_active"`
	Enabled  bool           `json:"enabled"`
	Courses  []accessCourse `json:"courses"`
}

type setUserModulesInput struct {
	ModuleIDs []string `json:"module_ids"`
}

type setCourseModuleInput struct {
	ModuleID string `json:"module_id"`
}

type createUserInput struct {
	Email       string `json:"email"`
	Password    string `json:"password"`
	DisplayName string `json:"display_name"`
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

func ensureUserExists(ctx context.Context, pool *pgxpool.Pool, userID uuid.UUID) error {
	var exists bool
	if err := pool.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM users WHERE id = $1)", userID).Scan(&exists); err != nil {
		return err
	}
	if !exists {
		return pgx.ErrNoRows
	}
	return nil
}

func accessRouter(pool *pgxpool.Pool, verifier *auth.Verifier) chi.Router {
	r := chi.NewRouter()

	// Creates the Firebase Auth account and the matching Postgres row in one
	// step, so the student shows up in the picker below immediately instead
	// of only after their first login (syncUserMiddleware normally creates
	// that row lazily, on first authenticated request).
	r.Post("/users", func(w http.ResponseWriter, r *http.Request) {
		var input createUserInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		email := strings.TrimSpace(input.Email)
		if email == "" {
			writeError(w, http.StatusBadRequest, "email is required")
			return
		}
		if len(input.Password) < 6 {
			writeError(w, http.StatusBadRequest, "password must be at least 6 characters")
			return
		}
		if verifier == nil {
			writeError(w, http.StatusInternalServerError, "user creation unavailable")
			return
		}

		firebaseUID, err := verifier.CreateUser(r.Context(), email, input.Password)
		if err != nil {
			if fbauth.IsEmailAlreadyExists(err) {
				writeError(w, http.StatusConflict, "email already registered")
				return
			}
			// The Admin SDK error (permission, password policy, invalid
			// email, quota...) was previously discarded here, leaving both
			// the server logs and the admin UI with no way to tell why
			// user creation failed. Logging it is safe (server-side only)
			// and this whole route is already gated to the single admin
			// email by adminOnly, so echoing it back is safe too.
			log.Printf("access: create firebase user %q: %v", email, err)
			writeError(w, http.StatusBadRequest, "create firebase user: "+err.Error())
			return
		}

		var user accessUser
		if err := pool.QueryRow(r.Context(), `
			INSERT INTO users (firebase_uid, email, display_name)
			VALUES ($1, $2, $3)
			RETURNING id, email, display_name, role
		`, firebaseUID, email, strings.TrimSpace(input.DisplayName)).Scan(
			&user.ID, &user.Email, &user.DisplayName, &user.Role,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "save user")
			return
		}
		writeJSON(w, http.StatusCreated, user)
	})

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

		if err := ensureUserExistsTx(r.Context(), tx, userID); err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "check user")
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

	r.Get("/courses/{courseID}/module", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}
		var moduleID *uuid.UUID
		var moduleName *string
		if err := pool.QueryRow(r.Context(), `
			SELECT m.id, m.name
			FROM courses c
			LEFT JOIN modules m ON m.id = c.module_id
			WHERE c.id = $1
		`, courseID).Scan(&moduleID, &moduleName); err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get course module")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"module_id": moduleID, "module_name": moduleName})
	})

	r.Put("/courses/{courseID}/module", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}
		var input setCourseModuleInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		moduleID, err := uuid.Parse(input.ModuleID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid module id")
			return
		}
		commandTag, err := pool.Exec(r.Context(), `
			UPDATE courses
			SET module_id = $2, updated_at = now()
			WHERE id = $1
			  AND EXISTS (SELECT 1 FROM modules WHERE id = $2 AND is_active = true)
		`, courseID, moduleID)
		if err != nil {
			writeError(w, http.StatusBadRequest, "assign course module")
			return
		}
		if commandTag.RowsAffected() == 0 {
			var courseExists bool
			if err := pool.QueryRow(r.Context(), "SELECT EXISTS (SELECT 1 FROM courses WHERE id = $1)", courseID).Scan(&courseExists); err != nil {
				writeError(w, http.StatusInternalServerError, "check course")
				return
			}
			if !courseExists {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			writeError(w, http.StatusBadRequest, "active module not found")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"ok": true, "module_id": moduleID})
	})

	return r
}

func ensureUserExistsTx(ctx context.Context, tx pgx.Tx, userID uuid.UUID) error {
	var exists bool
	if err := tx.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM users WHERE id = $1)", userID).Scan(&exists); err != nil {
		return err
	}
	if !exists {
		return pgx.ErrNoRows
	}
	return nil
}
