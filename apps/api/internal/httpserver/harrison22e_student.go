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
        var courseID, readerUserID uuid.UUID
        var courseTitle string
        err := pool.QueryRow(req.Context(),
            "SELECT c.id,c.title,u.id FROM courses c " +
            "JOIN modules m ON m.id=c.module_id AND m.slug='harrison-22e' AND m.is_active=true " +
            "JOIN user_modules um ON um.module_id=m.id " +
            "JOIN users u ON u.id=um.user_id AND u.firebase_uid=$1 AND u.is_active=true " +
            "WHERE c.slug='harrison-22e-medicina' AND c.is_published=true",
            user.UID).Scan(&courseID,&courseTitle,&readerUserID)
        if err==pgx.ErrNoRows {writeError(w,http.StatusNotFound,"course unavailable");return}
        if err!=nil {writeError(w,http.StatusInternalServerError,"load student course");return}

        type lesson struct {
            ID string `json:"id"`
            Title string `json:"title"`
            Completed bool `json:"completed"`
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
            Position int `json:"position"`
            Lessons []lesson `json:"lessons"`
            ChapterIndex []chapterRef `json:"chapter_index"`
        }
        rows,err:=pool.Query(req.Context(),
            "SELECT s.id::text,s.title,s.position,l.id::text,l.title,(ulp.lesson_id IS NOT NULL) " +
            "FROM subjects s LEFT JOIN lessons l ON l.subject_id=s.id " +
            "LEFT JOIN user_lesson_progress ulp ON ulp.lesson_id=l.id AND ulp.user_id=$2 " +
            "WHERE s.course_id=$1 ORDER BY s.position,l.position",
            courseID,readerUserID)
        if err!=nil {writeError(w,http.StatusInternalServerError,"load student parts");return}
        defer rows.Close()
        parts:=[]part{}
        byID:=map[string]int{}
        for rows.Next() {
            var id,title string
            var position int
            var lid,ltitle *string
            var completed bool
            if err:=rows.Scan(&id,&title,&position,&lid,&ltitle,&completed);err!=nil {
                writeError(w,http.StatusInternalServerError,"decode student parts");return
            }
            idx,exists:=byID[id]
            if !exists {
                idx=len(parts)
                parts=append(parts,part{ID:id,Title:title,Position:position,Lessons:[]lesson{},ChapterIndex:[]chapterRef{}})
                byID[id]=idx
            }
            if lid!=nil && ltitle!=nil {
                parts[idx].Lessons=append(parts[idx].Lessons,lesson{ID:*lid,Title:*ltitle,Completed:completed})
            }
        }
        if err:=rows.Err();err!=nil {writeError(w,http.StatusInternalServerError,"iterate student parts");return}
        chapters, err := pool.Query(req.Context(),
            "SELECT subject_id::text, chapter_number, title, source_pdf_page, body_span_verified " +
            "FROM harrison22e_chapter_index WHERE course_id=$1 ORDER BY chapter_number",
            courseID)
        if err != nil {writeError(w,http.StatusInternalServerError,"load Harrison chapter index");return}
        defer chapters.Close()
        for chapters.Next() {
            var subject string
            var index chapterRef
            if err:=chapters.Scan(&subject,&index.Number,&index.Title,&index.SourcePage,&index.BodyVerified);err!=nil {
                writeError(w,http.StatusInternalServerError,"decode Harrison chapter index");return
            }
            if item,exists:=byID[subject];exists {
                parts[item].ChapterIndex=append(parts[item].ChapterIndex,index)
            }
        }
        if err:=chapters.Err();err!=nil {
            writeError(w,http.StatusInternalServerError,"iterate Harrison chapter index");return
        }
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
            term:=req.URL.Query().Get("find")
            if len([]rune(term))>harrison22eMaxSearchCharacters {
                writeError(w,http.StatusBadRequest,"search term too long");return
            }
            line:=harrison22eFindLine(content,term)
            destination:=-1
            if line>=0 {destination=harrison22ePageForLine(content,line)}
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
            "page":reading.Page,"start_line":reading.StartLine,"total_pages":reading.TotalPages,"total_lines":reading.TotalLines, "figure_captions":harrison22eCaptionsForPage(content,reading.ContentMarkdown),
        })
    })

    r.Put("/lessons/{lessonID}/complete", harrison22eCompletionHandler(pool, true))
    r.Delete("/lessons/{lessonID}/complete", harrison22eCompletionHandler(pool, false))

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

 // harrison22eCompletionHandler reuses existing user_lesson_progress rows,
 // with stricter Harrison-specific publication and access checks.
 func harrison22eCompletionHandler(pool *pgxpool.Pool, completed bool) http.HandlerFunc {
     return func(w http.ResponseWriter, req *http.Request) {
         user, ok := auth.UserFromContext(req.Context())
         if !ok { writeError(w,http.StatusUnauthorized,"unauthenticated"); return }
         lessonID, err := uuid.Parse(chi.URLParam(req,"lessonID"))
         if err != nil { writeError(w,http.StatusBadRequest,"invalid lesson id"); return }
         userID, _, err := harrison22eReaderAccess(req.Context(),pool,user.UID,lessonID)
         if err == pgx.ErrNoRows { writeError(w,http.StatusNotFound,"lesson unavailable"); return }
         if err != nil { writeError(w,http.StatusInternalServerError,"lesson access check"); return }
         if completed {
             _, err=pool.Exec(req.Context(),
                 "INSERT INTO user_lesson_progress(user_id,lesson_id) VALUES ($1,$2) " +
                 "ON CONFLICT (user_id,lesson_id) DO UPDATE SET updated_at=now()",
                 userID,lessonID)
         } else {
             _, err=pool.Exec(req.Context(),
                 "DELETE FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2",
                 userID,lessonID)
         }
         if err != nil { writeError(w,http.StatusInternalServerError,"update Harrison lesson completion"); return }
         w.Header().Set("Cache-Control","private, no-store")
         writeJSON(w,http.StatusOK,map[string]bool{"completed":completed})
     }
 }
