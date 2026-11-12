package httpserver

import (
	"context"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	fbauth "firebase.google.com/go/v4/auth"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

const adminEmail = "luandev93@gmail.com"

// Keep the production account as the default; isolated environments can use
// a synthetic identity without reusing a real administrator's Firebase account.
func adminAccountEmail() string {
	if configured := strings.TrimSpace(os.Getenv("APROVA_ADMIN_EMAIL")); configured != "" {
		return strings.ToLower(configured)
	}
	return adminEmail
}

type accessUser struct {
	ID          uuid.UUID `json:"id"`
	Email       string    `json:"email"`
	DisplayName string    `json:"display_name"`
	Role        string    `json:"role"`
	IsActive    bool      `json:"is_active"`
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
	ModuleIDs     []string  `json:"module_ids"`
	BaseModuleIDs *[]string `json:"base_module_ids,omitempty"`
}

type setCourseModuleInput struct {
	ModuleID string `json:"module_id"`
}

type createUserInput struct {
	Email       string `json:"email"`
	Password    string `json:"password"`
	DisplayName string `json:"display_name"`
}

type updateUserInput struct {
	Email       string `json:"email"`
	DisplayName string `json:"display_name"`
}

type setUserStatusInput struct {
	IsActive bool `json:"is_active"`
}

type accessUserManager interface {
	CreateUser(context.Context, string, string) (string, error)
	UpdateUser(context.Context, string, string, string) error
	SetUserDisabled(context.Context, string, bool) error
	DeleteUser(context.Context, string) error
}

func adminOnly(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok || !strings.EqualFold(strings.TrimSpace(user.Email), adminAccountEmail()) {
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

			var isActive bool
			err := pool.QueryRow(r.Context(), `
				INSERT INTO users (firebase_uid, email)
				VALUES ($1, $2)
				ON CONFLICT (firebase_uid) DO UPDATE
				SET email = EXCLUDED.email, updated_at = now()
				RETURNING is_active
			`, user.UID, strings.TrimSpace(user.Email)).Scan(&isActive)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "sync user")
				return
			}
			if !isActive {
				writeError(w, http.StatusForbidden, "account disabled")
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

func accessRouter(pool *pgxpool.Pool, verifier accessUserManager) chi.Router {
	r := chi.NewRouter()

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
			log.Printf("access: create firebase user %q: %v", email, err)
			writeError(w, http.StatusBadRequest, "create firebase user: "+err.Error())
			return
		}

		var user accessUser
		if err := pool.QueryRow(r.Context(), `
			INSERT INTO users (firebase_uid, email, display_name)
			VALUES ($1, $2, $3)
			RETURNING id, email, display_name, role, is_active
		`, firebaseUID, email, strings.TrimSpace(input.DisplayName)).Scan(
			&user.ID, &user.Email, &user.DisplayName, &user.Role, &user.IsActive,
		); err != nil {
			writeError(w, http.StatusInternalServerError, "save user")
			return
		}
		writeJSON(w, http.StatusCreated, user)
	})

	r.Get("/users", func(w http.ResponseWriter, r *http.Request) {
		rows, err := pool.Query(r.Context(), `
			SELECT id, email, display_name, role, is_active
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
			if err := rows.Scan(&user.ID, &user.Email, &user.DisplayName, &user.Role, &user.IsActive); err != nil {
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

	r.Put("/users/{userID}", func(w http.ResponseWriter, r *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(r, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		var input updateUserInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		input.Email = strings.TrimSpace(input.Email)
		input.DisplayName = strings.TrimSpace(input.DisplayName)
		if input.Email == "" {
			writeError(w, http.StatusBadRequest, "email is required")
			return
		}
		if strings.EqualFold(input.Email, adminAccountEmail()) || verifier == nil {
			writeError(w, http.StatusForbidden, "protected account")
			return
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin user update")
			return
		}
		defer tx.Rollback(r.Context())

		var old accessUser
		var firebaseUID string
		err = tx.QueryRow(r.Context(), `
			SELECT id, firebase_uid, email, display_name, role, is_active
			FROM users
			WHERE id = $1 AND LOWER(email) <> LOWER($2)
			FOR UPDATE
		`, userID, adminAccountEmail()).Scan(&old.ID, &firebaseUID, &old.Email, &old.DisplayName, &old.Role, &old.IsActive)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}

		if err := verifier.UpdateUser(r.Context(), firebaseUID, input.Email, input.DisplayName); err != nil {
			if fbauth.IsEmailAlreadyExists(err) {
				writeError(w, http.StatusConflict, "email already registered")
				return
			}
			log.Printf("access: update firebase user %q: %v", old.Email, err)
			writeError(w, http.StatusBadRequest, "update firebase user")
			return
		}

		var updated accessUser
		err = tx.QueryRow(r.Context(), `
			UPDATE users
			SET email = $2, display_name = $3, updated_at = now()
			WHERE id = $1
			RETURNING id, email, display_name, role, is_active
		`, userID, input.Email, input.DisplayName).Scan(
			&updated.ID, &updated.Email, &updated.DisplayName, &updated.Role, &updated.IsActive,
		)
		if err != nil {
			_ = verifier.UpdateUser(r.Context(), firebaseUID, old.Email, old.DisplayName)
			writeError(w, http.StatusConflict, "save user")
			return
		}
		if err := tx.Commit(r.Context()); err != nil {
			_ = verifier.UpdateUser(r.Context(), firebaseUID, old.Email, old.DisplayName)
			writeError(w, http.StatusInternalServerError, "commit user update")
			return
		}
		writeJSON(w, http.StatusOK, updated)
	})

	r.Put("/users/{userID}/status", func(w http.ResponseWriter, r *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(r, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		var input setUserStatusInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		if verifier == nil {
			writeError(w, http.StatusInternalServerError, "user management unavailable")
			return
		}

		tx, err := pool.Begin(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "begin status update")
			return
		}
		defer tx.Rollback(r.Context())

		var user accessUser
		var firebaseUID string
		err = tx.QueryRow(r.Context(), `
			SELECT id, firebase_uid, email, display_name, role, is_active
			FROM users
			WHERE id = $1 AND LOWER(email) <> LOWER($2)
			FOR UPDATE
		`, userID, adminAccountEmail()).Scan(&user.ID, &firebaseUID, &user.Email, &user.DisplayName, &user.Role, &user.IsActive)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}

		if err := verifier.SetUserDisabled(r.Context(), firebaseUID, !input.IsActive); err != nil {
			log.Printf("access: set firebase status for %q: %v", user.Email, err)
			writeError(w, http.StatusBadRequest, "update user access")
			return
		}
		if _, err := tx.Exec(r.Context(), "UPDATE users SET is_active = $2, updated_at = now() WHERE id = $1", userID, input.IsActive); err != nil {
			_ = verifier.SetUserDisabled(r.Context(), firebaseUID, user.IsActive)
			writeError(w, http.StatusInternalServerError, "save user status")
			return
		}
		if err := tx.Commit(r.Context()); err != nil {
			_ = verifier.SetUserDisabled(r.Context(), firebaseUID, user.IsActive)
			writeError(w, http.StatusInternalServerError, "commit user status")
			return
		}
		user.IsActive = input.IsActive
		writeJSON(w, http.StatusOK, user)
	})

	r.Delete("/users/{userID}", func(w http.ResponseWriter, r *http.Request) {
		userID, err := uuid.Parse(chi.URLParam(r, "userID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid user id")
			return
		}
		if verifier == nil {
			writeError(w, http.StatusInternalServerError, "user management unavailable")
			return
		}

		var firebaseUID, email string
		err = pool.QueryRow(r.Context(), `
			SELECT firebase_uid, email FROM users
			WHERE id = $1 AND LOWER(email) <> LOWER($2)
		`, userID, adminAccountEmail()).Scan(&firebaseUID, &email)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get user")
			return
		}

		if err := verifier.DeleteUser(r.Context(), firebaseUID); err != nil && !fbauth.IsUserNotFound(err) {
			log.Printf("access: delete firebase user %q: %v", email, err)
			writeError(w, http.StatusBadRequest, "delete firebase user")
			return
		}
		tag, err := pool.Exec(r.Context(), "DELETE FROM users WHERE id = $1 AND LOWER(email) <> LOWER($2)", userID, adminAccountEmail())
		if err != nil {
			log.Printf("access: firebase user %q deleted but database cleanup failed: %v", email, err)
			writeError(w, http.StatusInternalServerError, "delete user data")
			return
		}
		if tag.RowsAffected() == 0 {
			writeError(w, http.StatusNotFound, "user not found")
			return
		}
		w.WriteHeader(http.StatusNoContent)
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
			WHERE m.is_active = true OR m.slug = 'harrison-22e'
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

		// Read the current manageable assignments once. Existing assignments
		// are never reinserted: a concurrent refund/revocation must not be
		// undone merely because a different module is being granted.
		current := make(map[uuid.UUID]bool)
		rows, err := tx.Query(r.Context(), `SELECT um.module_id FROM user_modules um
            JOIN modules m ON m.id=um.module_id
            WHERE um.user_id=$1 AND (m.is_active OR m.slug='harrison-22e')`, userID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "check access snapshot")
			return
		}
		for rows.Next() {
			var id uuid.UUID
			if err := rows.Scan(&id); err != nil {
				rows.Close()
				writeError(w, http.StatusInternalServerError, "read access snapshot")
				return
			}
			current[id] = true
		}
		err = rows.Err()
		rows.Close()
		if err != nil {
			writeError(w, http.StatusInternalServerError, "read access snapshot")
			return
		}
		if input.BaseModuleIDs != nil {
			expected := make(map[uuid.UUID]bool)
			for _, value := range *input.BaseModuleIDs {
				id, err := uuid.Parse(value)
				if err != nil {
					writeError(w, http.StatusBadRequest, "invalid base module id")
					return
				}
				expected[id] = true
			}
			matches := len(expected) == len(current)
			for id := range current {
				if !expected[id] {
					matches = false
				}
			}
			if !matches {
				writeError(w, http.StatusConflict, "module access changed; reload permissions")
				return
			}
		}

		// Reject unknown/unmanageable IDs before changing any assignment. An inactive
		// Harrison can be prepared explicitly; activation/publication remain separate.
		for _, moduleID := range moduleIDs {
			var allowed bool
			if err := tx.QueryRow(r.Context(), `SELECT EXISTS (
				SELECT 1 FROM modules WHERE id=$1 AND (is_active OR slug='harrison-22e')
			)`, moduleID).Scan(&allowed); err != nil {
				writeError(w, http.StatusInternalServerError, "check module")
				return
			}
			if !allowed {
				writeError(w, http.StatusBadRequest, "module unavailable")
				return
			}
		}

		if _, err := tx.Exec(r.Context(), `DELETE FROM user_module_access WHERE user_id = $1 AND module_id IN (SELECT id FROM modules WHERE is_active = true OR slug = 'harrison-22e') AND NOT (module_id = ANY($2::uuid[]))`, userID, moduleIDs); err != nil {
			writeError(w, http.StatusInternalServerError, "clear module access")
			return
		}
		for _, moduleID := range moduleIDs {
			if current[moduleID] {
				continue
			}
			if _, err := tx.Exec(r.Context(), `
				INSERT INTO user_module_access (user_id, module_id, access_expires_at, source_order_id)
				SELECT $1, id, NULL, NULL FROM modules WHERE id = $2 AND (is_active = true OR slug = 'harrison-22e')
				ON CONFLICT (user_id, module_id) DO UPDATE SET access_expires_at=NULL, source_order_id=NULL
                WHERE user_module_access.access_expires_at <= now()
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
			WHERE m.is_active = true OR m.slug = 'harrison-22e'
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
	if err := tx.QueryRow(ctx, "SELECT true FROM users WHERE id = $1 FOR UPDATE", userID).Scan(&exists); err != nil {
		return err
	}
	if !exists {
		return pgx.ErrNoRows
	}
	return nil
}
