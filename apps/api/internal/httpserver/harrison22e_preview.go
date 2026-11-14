package httpserver

import (
    "fmt"
    "net/http"
    "os"
    "path/filepath"
    "regexp"
    "strconv"

    "github.com/go-chi/chi/v5"
    "github.com/google/uuid"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
)

var harrison22ePartPattern = regexp.MustCompile("^[0-9]{2}$")
var harrison22eFigurePattern = regexp.MustCompile("^fig_[A-Za-z0-9_-]+_p[0-9]+(?:_[0-9]+)?[.]png$")

// Source packages arrived in four non-sequential sets. Explicit mapping prevents
// arbitrary file reads and ensures each image is loaded from the correct ZIP.
var harrison22ePartPackages = map[string]int{
    "01":1, "05":1, "07":1, "15":1, "17":1,
    "03":2, "06":2, "12":2, "14":2, "20":2,
    "02":3, "08":3, "09":3, "13":3, "16":3, "18":3, "19":3,
    "04":4, "10":4, "11":4,
}

// harrison22eArchiveForPart accepts only the twenty source parts. The
// directory contains the original four packages, mounted read-only in staging.
func harrison22eArchiveForPart(partNo string) string {
    packageNo, ok := harrison22ePartPackages[partNo]
    if !ok { return "" }
    if directory := os.Getenv("APROVA_HARRISON22E_ZIP_DIR"); directory != "" {
        return filepath.Join(directory, fmt.Sprintf("Harrison_22E_PTBR_parte%d_de_4.zip", packageNo))
    }
    if packageNo == 1 { return os.Getenv("APROVA_HARRISON22E_ZIP_PATH") }
    return ""
}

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
    type chapterRef struct {
        Number int `json:"number"`
        Title string `json:"title"`
        SourcePage int `json:"source_page"`
        BodyVerified bool `json:"body_verified"`
    }
    type part struct {
        ID string `json:"id"`
        Title string `json:"title"`
        Position int32 `json:"position"`
        Lessons []lesson `json:"lessons"`
        ChapterIndex []chapterRef `json:"chapter_index"`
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
                parts = append(parts, part{ID:id, Title:title, Position:pos, Lessons:[]lesson{}, ChapterIndex:[]chapterRef{}})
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
        chapters, err := pool.Query(req.Context(),
            "SELECT subject_id::text, chapter_number, title, source_pdf_page, body_span_verified " +
            "FROM harrison22e_chapter_index WHERE course_id=$1 ORDER BY chapter_number",courseID)
        if err != nil {writeError(w,http.StatusInternalServerError,"load editorial chapter index");return}
        defer chapters.Close()
        for chapters.Next() {
            var subjectID string
            var entry chapterRef
            if err:=chapters.Scan(&subjectID,&entry.Number,&entry.Title,&entry.SourcePage,&entry.BodyVerified);err!=nil {
                writeError(w,http.StatusInternalServerError,"decode editorial chapter index");return
            }
            if idx,found:=indexes[subjectID];found {
                parts[idx].ChapterIndex=append(parts[idx].ChapterIndex,entry)
            }
        }
        if err:=chapters.Err();err!=nil {writeError(w,http.StatusInternalServerError,"iterate editorial chapters");return}
        w.Header().Set("Cache-Control","private, no-store")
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
        if req.URL.Query().Has("chapter") {
            number,parseErr:=strconv.Atoi(req.URL.Query().Get("chapter"))
            if parseErr!=nil || number<1 || number>505 {
                writeError(w,http.StatusBadRequest,"invalid chapter number");return
            }
            nav,navErr:=harrison22eChapterJumpForLesson(req.Context(),pool,id,number,content)
            if navErr==pgx.ErrNoRows {writeError(w,http.StatusNotFound,"chapter unavailable");return}
            if navErr!=nil {writeError(w,http.StatusInternalServerError,"load chapter location");return}
            w.Header().Set("Cache-Control","private, no-store")
            writeJSON(w,http.StatusOK,nav)
            return
        }
        if req.URL.Query().Has("find") {
            term := req.URL.Query().Get("find")
            if len([]rune(term)) > harrison22eMaxSearchCharacters {
                writeError(w, http.StatusBadRequest, "search term too long")
                return
            }
            line := harrison22eFindLine(content, term)
            destination := -1
            if line >= 0 { destination = harrison22ePageForLine(content, line) }
            writeJSON(w, http.StatusOK, map[string]any{
                "line_index":line, "page":destination,
            })
            return
        }
        page := 0
        if raw := req.URL.Query().Get("page"); raw != "" {
            parsed, err := strconv.Atoi(raw)
            if err != nil { writeError(w, http.StatusBadRequest, "invalid page"); return }
            page = parsed
        }
        reading, err := harrison22ePaginate(content, page)
        if err != nil {
            writeError(w, http.StatusBadRequest, "page out of bounds")
            return
        }
        w.Header().Set("Cache-Control", "private, no-store")
        writeJSON(w, http.StatusOK, map[string]any{
            "id":id, "title":title, "content_markdown":reading.ContentMarkdown,
            "page":reading.Page, "start_line":reading.StartLine, "total_pages":reading.TotalPages,
            "total_lines":reading.TotalLines, "figure_captions":harrison22eCaptionsForPage(content,reading.ContentMarkdown), "next_page":reading.NextPage,
            "media_access":"not_published_assets_staged_separately",
        })
    })

    // The adminRouter parent enforces the Firebase adminOnly middleware.
    r.Get("/assets/{part}/{image}", serveHarrison22eAsset)
    return r
}
