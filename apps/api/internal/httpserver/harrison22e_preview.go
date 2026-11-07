package httpserver

import (
    "net/http"

    "github.com/go-chi/chi/v5"
    "github.com/google/uuid"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
)

// harrison22ePreviewRouter is mounted exclusively under /api/admin.
// Its endpoints never publish material or grant access to a student.
func harrison22ePreviewRouter(pool *pgxpool.Pool) chi.Router {
    r := chi.NewRouter()
    const slug = "harrison-22e-medicina"
    type previewLesson struct {
        ID string `json:"id"`
        Title string `json:"title"`
    }
    type previewPart struct {
        ID string `json:"id"`
        Title string `json:"title"`
        Position int32 `json:"position"`
        Lessons []previewLesson `json:"lessons"`
    }
    r.Get("/", func(w http.ResponseWriter, req *http.Request) {
        var courseID uuid.UUID
        var active, published bool
        err := pool.QueryRow(req.Context(), `
            SELECT c.id, m.is_active, c.is_published
            FROM courses c JOIN modules m ON m.id = c.module_id
            WHERE c.slug = $1 AND m.slug = 'harrison-22e'
        `, slug).Scan(&courseID, &active, &published)
        if err == pgx.ErrNoRows {
            writeError(w, http.StatusNotFound, "Harrison 22E not provisioned"); return
        }
        if err != nil { writeError(w, http.StatusInternalServerError, "load preview"); return }
        rows, err := pool.Query(req.Context(), `
            SELECT s.id::text, s.title, s.position, l.id::text, l.title
            FROM subjects s
            LEFT JOIN lessons l ON l.subject_id = s.id
            WHERE s.course_id = $1
            ORDER BY s.position, l.position, l.created_at
        `, courseID)
        if err != nil { writeError(w, http.StatusInternalServerError, "load chapters"); return }
        defer rows.Close()
        parts := []previewPart{}
        indexes := map[string]int{}
        for rows.Next() {
            var id, title string
            var pos int32
            var lessonID, lessonTitle *string
            if err := rows.Scan(&id, &title, &pos, &lessonID, &lessonTitle); err != nil {
                writeError(w, http.StatusInternalServerError, "decode preview"); return
            }
            i, exists := indexes[id]
            if !exists {
                i = len(parts)
                parts = append(parts, previewPart{ID:id, Title:title, Position:pos, Lessons:[]previewLesson{}})
                indexes[id] = i
            }
            if lessonID != nil && lessonTitle != nil {
                parts[i].Lessons = append(parts[i].Lessons, previewLesson{ID:*lessonID, Title:*lessonTitle})
            }
        }
        if err := rows.Err(); err != nil { writeError(w, http.StatusInternalServerError, "iterate preview"); return }
        writeJSON(w, http.StatusOK, map[string]any{
            "course_id":courseID, "slug":slug, "module_active":active,
            "course_published":published, "parts":parts,
            "editorial_status":"UNREVIEWED",
        })
    })
    r.Get("/lessons/{lessonID}", func(w http.ResponseWriter, req *http.Request) {
        lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
        if err != nil { writeError(w, http.StatusBadRequest, "invalid lesson id"); return }
        var title, content string
        err = pool.QueryRow(req.Context(), `
            SELECT l.title, l.content_markdown FROM lessons l
            JOIN subjects s ON s.id = l.subject_id
            JOIN courses c ON c.id = s.course_id
            JOIN modules m ON m.id = c.module_id
            WHERE l.id = $1 AND c.slug = $2 AND m.slug = 'harrison-22e'
        `, lessonID, slug).Scan(&title, &content)
        if err == pgx.ErrNoRows { writeError(w, http.StatusNotFound, "lesson not found"); return }
        if err != nil { writeError(w, http.StatusInternalServerError, "load lesson"); return }
        writeJSON(w, http.StatusOK, map[string]any{
            "id":lessonID, "title":title, "content_markdown":content,
            "media_access":"not_published_assets_staged_separately",
        })
    })
    return r
}
