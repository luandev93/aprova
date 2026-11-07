package httpserver

import (
    "archive/zip"
    "fmt"
    "io"
    "net/http"
    "os"
    "regexp"

    "github.com/go-chi/chi/v5"
    "github.com/google/uuid"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
)

var harrison22ePartPattern = regexp.MustCompile("^[0-9]{2}$")
var harrison22eFigurePattern = regexp.MustCompile("^fig_[A-Za-z0-9_-]+_p[0-9]+[.]png$")

// harrison22ePreviewRouter is mounted exclusively below /api/admin,
// protected by the existing Firebase and adminOnly middleware.
// No mutation, publication or student privilege is possible here.
func harrison22ePreviewRouter(pool *pgxpool.Pool) chi.Router {
    r := chi.NewRouter()
    const slug = "harrison-22e-medicina"

    type lesson struct {
        ID string `json:"id"`
        Title string `json:"title"`
    }
    type part struct {
        ID string `json:"id"`
        Title string `json:"title"`
        Position int32 `json:"position"`
        Lessons []lesson `json:"lessons"`
    }
    r.Get("/", func(w http.ResponseWriter, req *http.Request) {
        var courseID uuid.UUID
        var active, published bool
        err := pool.QueryRow(req.Context(),
            "SELECT c.id, m.is_active, c.is_published " +
            "FROM courses c JOIN modules m ON m.id = c.module_id " +
            "WHERE c.slug = $1 AND m.slug = 'harrison-22e'", slug).
            Scan(&courseID, &active, &published)
        if err == pgx.ErrNoRows {
            writeError(w, http.StatusNotFound, "Harrison 22E not provisioned")
            return
        }
        if err != nil {
            writeError(w, http.StatusInternalServerError, "load preview")
            return
        }
        rows, err := pool.Query(req.Context(),
            "SELECT s.id::text, s.title, s.position, l.id::text, l.title " +
            "FROM subjects s LEFT JOIN lessons l ON l.subject_id = s.id " +
            "WHERE s.course_id = $1 ORDER BY s.position, l.position, l.created_at", courseID)
        if err != nil {
            writeError(w, http.StatusInternalServerError, "load parts")
            return
        }
        defer rows.Close()
        parts := []part{}
        indexes := make(map[string]int)
        for rows.Next() {
            var id, title string
            var pos int32
            var lessonID, lessonTitle *string
            if err := rows.Scan(&id, &title, &pos, &lessonID, &lessonTitle); err != nil {
                writeError(w, http.StatusInternalServerError, "decode preview")
                return
            }
            index, exists := indexes[id]
            if !exists {
                index = len(parts)
                parts = append(parts, part{ID:id, Title:title, Position:pos, Lessons:[]lesson{}})
                indexes[id] = index
            }
            if lessonID != nil && lessonTitle != nil {
                parts[index].Lessons = append(parts[index].Lessons, lesson{ID:*lessonID, Title:*lessonTitle})
            }
        }
        if err := rows.Err(); err != nil {
            writeError(w, http.StatusInternalServerError, "iterate preview")
            return
        }
        writeJSON(w, http.StatusOK, map[string]any{
            "course_id":courseID, "slug":slug,
            "module_active":active, "course_published":published,
            "editorial_status":"UNREVIEWED", "parts":parts,
        })
    })

    r.Get("/lessons/{lessonID}", func(w http.ResponseWriter, req *http.Request) {
        id, err := uuid.Parse(chi.URLParam(req, "lessonID"))
        if err != nil {
            writeError(w, http.StatusBadRequest, "invalid lesson id")
            return
        }
        var title, content string
        err = pool.QueryRow(req.Context(),
            "SELECT l.title, l.content_markdown FROM lessons l " +
            "JOIN subjects s ON s.id = l.subject_id " +
            "JOIN courses c ON c.id = s.course_id " +
            "JOIN modules m ON m.id = c.module_id " +
            "WHERE l.id = $1 AND c.slug = $2 AND m.slug = 'harrison-22e'",
            id, slug).Scan(&title, &content)
        if err == pgx.ErrNoRows {
            writeError(w, http.StatusNotFound, "lesson not found")
            return
        }
        if err != nil {
            writeError(w, http.StatusInternalServerError, "load lesson")
            return
        }
        writeJSON(w, http.StatusOK, map[string]any{
            "id":id, "title":title, "content_markdown":content,
            "media_access":"not_published_assets_staged_separately",
        })
    })

    // Original figures are served only through authenticated admin preview.
    // This prevents licensed editorial material being copied under web/public.
    r.Get("/assets/{part}/{image}", func(w http.ResponseWriter, req *http.Request) {
        partNo, image := chi.URLParam(req, "part"), chi.URLParam(req, "image")
        if !harrison22ePartPattern.MatchString(partNo) || !harrison22eFigurePattern.MatchString(image) {
            writeError(w, http.StatusBadRequest, "invalid asset path")
            return
        }
        archive := os.Getenv("APROVA_HARRISON22E_ZIP_PATH")
        if archive == "" {
            writeError(w, http.StatusServiceUnavailable, "editorial media not mounted")
            return
        }
        reader, err := zip.OpenReader(archive)
        if err != nil {
            writeError(w, http.StatusServiceUnavailable, "editorial media unavailable")
            return
        }
        defer reader.Close()
        wanted := fmt.Sprintf("imagens_parte_%s/%s", partNo, image)
        for _, file := range reader.File {
            if file.Name != wanted {
                continue
            }
            if file.UncompressedSize64 > 8<<20 {
                writeError(w, http.StatusRequestEntityTooLarge, "asset too large")
                return
            }
            body, err := file.Open()
            if err != nil {
                writeError(w, http.StatusInternalServerError, "read asset")
                return
            }
            defer body.Close()
            w.Header().Set("Content-Type", "image/png")
            w.Header().Set("Cache-Control", "private, no-store")
            _, _ = io.Copy(w, io.LimitReader(body, 8<<20))
            return
        }
        writeError(w, http.StatusNotFound, "asset not found")
    })
    return r
}
