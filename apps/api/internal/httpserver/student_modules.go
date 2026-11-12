package httpserver

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type studentModuleSummary struct {
	ID       uuid.UUID             `json:"id"`
	Name     string                `json:"name"`
	Slug     string                `json:"slug"`
	ExamDate *string               `json:"exam_date"`
	Courses  []studentModuleCourse `json:"courses"`
}

type studentModuleCourse struct {
	ID          uuid.UUID `json:"id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
}

func studentModulesHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		rows, err := pool.Query(r.Context(), `
      SELECT m.id, m.name, m.slug, m.exam_date::text, c.id, c.title, c.description
      FROM modules m
      JOIN user_modules um ON um.module_id = m.id
      JOIN users u ON u.id = um.user_id
      LEFT JOIN courses c ON c.module_id = m.id AND c.is_published = true
      WHERE m.is_active = true AND u.firebase_uid = $1 AND u.is_active = true
      AND (m.slug <> 'harrison-22e' OR c.id IS NOT NULL)
      ORDER BY m.name, c.created_at DESC
    `, user.UID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list student modules")
			return
		}
		defer rows.Close()
		out := make([]studentModuleSummary, 0)
		idx := map[uuid.UUID]int{}
		for rows.Next() {
			var moduleID uuid.UUID
			var name, slug string
			var examDate *string
			var courseID *uuid.UUID
			var courseTitle, courseDescription *string
			if err := rows.Scan(&moduleID, &name, &slug, &examDate, &courseID, &courseTitle, &courseDescription); err != nil {
				writeError(w, http.StatusInternalServerError, "decode student modules")
				return
			}
			i, exists := idx[moduleID]
			if !exists {
				out = append(out, studentModuleSummary{ID: moduleID, Name: name, Slug: slug, ExamDate: examDate, Courses: []studentModuleCourse{}})
				i = len(out) - 1
				idx[moduleID] = i
			}
			if courseID != nil {
				out[i].Courses = append(out[i].Courses, studentModuleCourse{ID: *courseID, Title: *courseTitle, Description: *courseDescription})
			}
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate student modules")
			return
		}
		w.Header().Set("Cache-Control", "private, no-store")
		writeJSON(w, http.StatusOK, out)
	}
}
