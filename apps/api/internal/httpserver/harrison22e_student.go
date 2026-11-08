package httpserver

import (
    "net/http"
    "strconv"

    "github.com/go-chi/chi/v5"
    "github.com/google/uuid"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"

    "github.com/luandev93/aprova/apps/api/internal/auth"
)

// harrison22eStudentRouter is never available to unassigned users: every
// route checks the existing user_modules, module activation and publication.
// It is mounted after authentication and active-session middleware.
func harrison22eStudentRouter(pool *pgxpool.Pool) chi.Router {
    r := chi.NewRouter()
    r.Mount("/positions", harrison22ePositionRouter(pool))

    r.Get("/catalog",func(w http.ResponseWriter, req *http.Request) {
        user, ok := auth.UserFromContext(req.Context())
        if !ok { writeError(w,http.StatusUnauthorized,"unauthenticated");return }
        var courseID uuid.UUID
        var courseTitle string
        err := pool.QueryRow(req.Context(),
            "SELECT c.id,c.title FROM courses c " +
            "JOIN modules m ON m.id=c.module_id AND m.slug='harrison-22e' AND m.is_active=true " +
            "JOIN user_modules um ON um.module_id=m.id " +
            "JOIN users u ON u.id=um.user_id AND u.firebase_uid=$1 AND u.is_active=true " +
            "WHERE c.slug='harrison-22e-medicina' AND c.is_published=true",
            user.UID).Scan(&courseID,&courseTitle)
        if err==pgx.ErrNoRows {writeError(w,http.StatusNotFound,"course unavailable");return}
        if err!=nil {writeError(w,http.StatusInternalServerError,"load student course");return}

        type lesson struct {
            ID string `json:"id"`
            Title string `json:"title"`
        }
        type part struct {
            ID string `json:"id"`
            Title string `json:"title"`
            Position int `json:"position"`
            Lessons []lesson `json:"lessons"`
        }
        rows,err:=pool.Query(req.Context(),
            "SELECT s.id::text,s.title,s.position,l.id::text,l.title " +
            "FROM subjects s LEFT JOIN lessons l ON l.subject_id=s.id " +
            "WHERE s.course_id=$1 ORDER BY s.position,l.position",
            courseID)
        if err!=nil {writeError(w,http.StatusInternalServerError,"load student parts");return}
        defer rows.Close()
        parts:=[]part{}
        byID:=map[string]int{}
        for rows.Next() {
            var id,title string
            var position int
            var lid,ltitle *string
            if err:=rows.Scan(&id,&title,&position,&lid,&ltitle);err!=nil {
                writeError(w,http.StatusInternalServerError,"decode student parts");return
            }
            idx,exists:=byID[id]
            if !exists {
                idx=len(parts)
                parts=append(parts,part{ID:id,Title:title,Position:position,Lessons:[]lesson{}})
                byID[id]=idx
            }
            if lid!=nil && ltitle!=nil {
                parts[idx].Lessons=append(parts[idx].Lessons,lesson{ID:*lid,Title:*ltitle})
            }
        }
        if err:=rows.Err();err!=nil {writeError(w,http.StatusInternalServerError,"iterate student parts");return}
        w.Header().Set("Cache-Control","private, no-store")
        writeJSON(w,http.StatusOK,map[string]any{
            "course_id":courseID,"title":courseTitle,"parts":parts,
        })
    })

    r.Get("/lessons/{lessonID}",func(w http.ResponseWriter,req *http.Request) {
        user,ok:=auth.UserFromContext(req.Context())
        if !ok {writeError(w,http.StatusUnauthorized,"unauthenticated");return}
        id,err:=uuid.Parse(chi.URLParam(req,"lessonID"))
        if err!=nil {writeError(w,http.StatusBadRequest,"invalid lesson id");return}
        _,_,err=harrison22eReaderAccess(req.Context(),pool,user.UID,id)
        if err==pgx.ErrNoRows {writeError(w,http.StatusNotFound,"lesson unavailable");return}
        if err!=nil {writeError(w,http.StatusInternalServerError,"reading access failed");return}
        var title,content string
        err=pool.QueryRow(req.Context(),
            "SELECT l.title,l.content_markdown FROM lessons l " +
            "JOIN subjects s ON s.id=l.subject_id " +
            "JOIN courses c ON c.id=s.course_id AND c.slug='harrison-22e-medicina' " +
            "WHERE l.id=$1",id).Scan(&title,&content)
        if err==pgx.ErrNoRows {writeError(w,http.StatusNotFound,"lesson unavailable");return}
        if err!=nil {writeError(w,http.StatusInternalServerError,"read lesson");return}
        if req.URL.Query().Has("find") {
            term:=req.URL.Query().Get("find")
            if len([]rune(term))>harrison22eMaxSearchCharacters {
                writeError(w,http.StatusBadRequest,"search term too long");return
            }
            line:=harrison22eFindLine(content,term)
            destination:=-1
            if line>=0 {destination=line/harrison22eDefaultPageLines}
            writeJSON(w,http.StatusOK,map[string]int{"line_index":line,"page":destination})
            return
        }
        page:=0
        if raw:=req.URL.Query().Get("page");raw!="" {
            page,err=strconv.Atoi(raw)
            if err!=nil {writeError(w,http.StatusBadRequest,"invalid page");return}
        }
        reading,err:=harrison22ePaginate(content,page)
        if err!=nil {writeError(w,http.StatusBadRequest,"page out of bounds");return}
        w.Header().Set("Cache-Control","private, no-store")
        writeJSON(w,http.StatusOK,map[string]any{
            "id":id,"title":title,"content_markdown":reading.ContentMarkdown,
            "page":reading.Page,"total_pages":reading.TotalPages,"total_lines":reading.TotalLines,
        })
    })

    r.Get("/assets/{part}/{image}",func(w http.ResponseWriter,req *http.Request) {
        user,ok:=auth.UserFromContext(req.Context())
        if !ok {writeError(w,http.StatusUnauthorized,"unauthenticated");return}
        var allowed bool
        err:=pool.QueryRow(req.Context(),`
            SELECT EXISTS (
              SELECT 1 FROM users u
              JOIN user_modules um ON um.user_id=u.id
              JOIN modules m ON m.id=um.module_id AND m.slug='harrison-22e' AND m.is_active=true
              JOIN courses c ON c.module_id=m.id AND c.slug='harrison-22e-medicina' AND c.is_published=true
              WHERE u.firebase_uid=$1 AND u.is_active=true
            )
        `,user.UID).Scan(&allowed)
        if err!=nil {writeError(w,http.StatusInternalServerError,"media access check");return}
        if !allowed {writeError(w,http.StatusNotFound,"media unavailable");return}
        serveHarrison22eAsset(w,req)
    })
    return r
}
