package httpserver

import (
    "context"
    "net/http"

    "github.com/go-chi/chi/v5"
    "github.com/google/uuid"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"

    "github.com/luandev93/aprova/apps/api/internal/auth"
)

type harrison22eSavedPage struct {
    Page int `json:"page"`
    TotalPages int `json:"total_pages"`
}
type harrison22ePageInput struct {
    Page int `json:"page"`
}

// Only a user explicitly granted the *active and published* Harrison 22E can
// fetch or save a reading bookmark. Unpublished material stays inaccessible
// even when its UUID is guessed or a module assignment exists.
func harrison22eReaderAccess(ctx context.Context, pool *pgxpool.Pool, firebaseUID string, lessonID uuid.UUID) (uuid.UUID, int, error) {
    var userID uuid.UUID
    var lineCount int
    err := pool.QueryRow(ctx, `
        SELECT u.id,
               (1 + length(l.content_markdown) - length(replace(l.content_markdown, E'
', '')))::int
        FROM users u
        JOIN user_modules um ON um.user_id=u.id
        JOIN modules m ON m.id=um.module_id AND m.is_active=true AND m.slug='harrison-22e'
        JOIN courses c ON c.module_id=m.id AND c.is_published=true AND c.slug='harrison-22e-medicina'
        JOIN subjects s ON s.course_id=c.id
        JOIN lessons l ON l.subject_id=s.id AND l.id=$2
        WHERE u.firebase_uid=$1 AND u.is_active=true
    `, firebaseUID, lessonID).Scan(&userID, &lineCount)
    return userID, lineCount, err
}

// harrison22eLessonPageCount computes bookmarks using the exact same Markdown
// boundaries used by lesson responses. This read occurs only after the caller
// has passed the strict Harrison-specific access check.
func harrison22eLessonPageCount(ctx context.Context, pool *pgxpool.Pool, lessonID uuid.UUID) (int, error) {
    var markdown string
    err := pool.QueryRow(ctx,"SELECT content_markdown FROM lessons WHERE id=$1",lessonID).Scan(&markdown)
    if err!=nil { return 0,err }
    return harrison22ePageCount(markdown),nil
}

// Mounted under authenticated /api/student/harrison-22e/positions. The
// table is isolated and does not change completion or question history.
func harrison22ePositionRouter(pool *pgxpool.Pool) chi.Router {
    r := chi.NewRouter()
    r.Get("/{lessonID}", func(w http.ResponseWriter, req *http.Request) {
        user, ok := auth.UserFromContext(req.Context())
        if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
        lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
        if err != nil { writeError(w, http.StatusBadRequest, "invalid lesson id"); return }
        userID, _, err := harrison22eReaderAccess(req.Context(), pool, user.UID, lessonID)
        if err == pgx.ErrNoRows { writeError(w, http.StatusNotFound, "lesson unavailable"); return }
        if err != nil { writeError(w, http.StatusInternalServerError, "reading access failed"); return }
        pages, err := harrison22eLessonPageCount(req.Context(), pool, lessonID)
        if err != nil { writeError(w, http.StatusInternalServerError, "read lesson page count"); return }
        var saved int
        err = pool.QueryRow(req.Context(),
            "SELECT page_index FROM harrison22e_reading_positions WHERE user_id=$1 AND lesson_id=$2",
            userID, lessonID).Scan(&saved)
        if err != nil && err != pgx.ErrNoRows {
            writeError(w, http.StatusInternalServerError, "load reading position"); return
        }
        if saved >= pages { saved = pages-1 }
        w.Header().Set("Cache-Control", "private, no-store")
        writeJSON(w, http.StatusOK, harrison22eSavedPage{Page:saved, TotalPages:pages})
    })
    r.Put("/{lessonID}", func(w http.ResponseWriter, req *http.Request) {
        user, ok := auth.UserFromContext(req.Context())
        if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
        lessonID, err := uuid.Parse(chi.URLParam(req, "lessonID"))
        if err != nil { writeError(w, http.StatusBadRequest, "invalid lesson id"); return }
        var input harrison22ePageInput
        if err := decodeJSON(req, &input); err != nil {
            writeError(w, http.StatusBadRequest, "invalid body"); return
        }
        userID, _, err := harrison22eReaderAccess(req.Context(), pool, user.UID, lessonID)
        if err == pgx.ErrNoRows { writeError(w, http.StatusNotFound, "lesson unavailable"); return }
        if err != nil { writeError(w, http.StatusInternalServerError, "reading access failed"); return }
        totalPages, err := harrison22eLessonPageCount(req.Context(), pool, lessonID)
        if err != nil { writeError(w, http.StatusInternalServerError, "read lesson page count"); return }
        if input.Page < 0 || input.Page >= totalPages {
            writeError(w, http.StatusBadRequest, "reading page out of bounds"); return
        }
        _, err = pool.Exec(req.Context(), `
            INSERT INTO harrison22e_reading_positions(user_id,lesson_id,page_index)
            VALUES ($1,$2,$3)
            ON CONFLICT (user_id,lesson_id) DO UPDATE
            SET page_index=EXCLUDED.page_index, updated_at=now()
        `, userID, lessonID, input.Page)
        if err != nil { writeError(w, http.StatusInternalServerError, "save reading position"); return }
        w.Header().Set("Cache-Control", "private, no-store")
        writeJSON(w, http.StatusOK, harrison22eSavedPage{Page:input.Page, TotalPages:totalPages})
    })
    return r
}
