package httpserver

import (
 "context"
 "errors"
 "io"
 "net/http"
 "os"
 "strings"

 "cloud.google.com/go/storage"
 "github.com/go-chi/chi/v5"
 "github.com/google/uuid"
 "github.com/jackc/pgx/v5"
 "github.com/jackc/pgx/v5/pgxpool"

 "github.com/luandev93/aprova/apps/api/internal/auth"
 "github.com/luandev93/aprova/apps/api/internal/harrisonmedia"
)

const harrisonCourseSlug = "pmpe-qom-clinica-geral-2026"

// Every figure request rechecks Firebase identity, admin-granted module access,
// course publication, and the item's individual clinical/editorial approval.
// Never expose Harrison images under apps/web/public or a public bucket URL.
func authorizedHarrisonSource(ctx context.Context, pool *pgxpool.Pool, uid string, courseID, questionID uuid.UUID) (string, error) {
 var source string
 err := pool.QueryRow(ctx, "\n"+
  "SELECT q.source_question_ref FROM questions q "+
  "JOIN lesson_questions lq ON lq.question_id=q.id "+
  "JOIN lessons l ON l.id=lq.lesson_id "+
  "JOIN subjects s ON s.id=l.subject_id "+
  "JOIN courses c ON c.id=s.course_id "+
  "JOIN modules m ON m.id=c.module_id AND m.is_active=true "+
  "JOIN user_modules um ON um.module_id=m.id "+
  "JOIN users u ON u.id=um.user_id AND u.firebase_uid=$1 AND u.is_active=true "+
  "WHERE c.id=$2 AND q.id=$3 AND c.slug=$4 AND c.is_published=true "+
  "AND q.source_type='MATERIAL_REFERENCIA_ADAPTADO' "+
  "AND q.source_question_ref LIKE 'HARRISON20E:%' "+
  "AND q.is_active=true AND q.review_status='VALIDADA' AND q.editorial_status='APPROVED' LIMIT 1",
  uid, courseID, questionID, harrisonCourseSlug).Scan(&source)
 return source,err
}

func harrisonFiguresRouter(pool *pgxpool.Pool) chi.Router {
 r:=chi.NewRouter()
 r.Use(func(next http.Handler) http.Handler{
  return http.HandlerFunc(func(w http.ResponseWriter,req *http.Request){
   w.Header().Set("Cache-Control","private, no-store")
   w.Header().Set("X-Content-Type-Options","nosniff")
   if os.Getenv("HARRISON_MEDIA_ENABLED")!="true" {writeError(w,http.StatusNotFound,"figure not found");return}
   next.ServeHTTP(w,req)
  })
 })
 locate:=func(w http.ResponseWriter,req *http.Request)([]harrisonmedia.Figure,bool){
  user,ok:=auth.UserFromContext(req.Context());if !ok {writeError(w,http.StatusUnauthorized,"unauthenticated");return nil,false}
  courseID,err:=uuid.Parse(chi.URLParam(req,"courseID"));if err!=nil {writeError(w,http.StatusBadRequest,"invalid course id");return nil,false}
  questionID,err:=uuid.Parse(chi.URLParam(req,"questionID"));if err!=nil {writeError(w,http.StatusBadRequest,"invalid question id");return nil,false}
  source,err:=authorizedHarrisonSource(req.Context(),pool,user.UID,courseID,questionID)
  if errors.Is(err,pgx.ErrNoRows){writeError(w,http.StatusNotFound,"figure not found");return nil,false}
  if err!=nil {writeError(w,http.StatusInternalServerError,"figure authorization failed");return nil,false}
  figs,err:=harrisonmedia.ForSource(source)
  if err!=nil {writeError(w,http.StatusInternalServerError,"figure catalog unavailable");return nil,false}
  if len(figs)==0 {writeError(w,http.StatusNotFound,"figure not found");return nil,false}
  return figs,true
 }
 r.Get("/",func(w http.ResponseWriter,req *http.Request){
  figs,ok:=locate(w,req);if !ok{return}
  if strings.TrimSpace(os.Getenv("HARRISON_MEDIA_BUCKET"))=="" {writeError(w,http.StatusServiceUnavailable,"private media not configured");return}
  writeJSON(w,http.StatusOK,struct{ Figures []harrisonmedia.Figure `json:"figures"` }{Figures:figs})
 })
 r.Get("/{figureID}",func(w http.ResponseWriter,req *http.Request){
  figs,ok:=locate(w,req);if !ok{return}
  figureID:=chi.URLParam(req,"figureID")
  var selected *harrisonmedia.Figure
  for i:=range figs {if figs[i].ID==figureID {selected=&figs[i];break}}
  if selected==nil {writeError(w,http.StatusNotFound,"figure not found");return}
  bucket:=strings.TrimSpace(os.Getenv("HARRISON_MEDIA_BUCKET"))
  if bucket=="" {writeError(w,http.StatusServiceUnavailable,"private media not configured");return}
  client,err:=storage.NewClient(req.Context())
  if err!=nil {writeError(w,http.StatusServiceUnavailable,"private media unavailable");return}
  defer client.Close()
  object:=client.Bucket(bucket).Object(harrisonmedia.ObjectName(figureID))
  attrs,err:=object.Attrs(req.Context())
  if errors.Is(err,storage.ErrObjectNotExist){writeError(w,http.StatusNotFound,"figure not found");return}
  if err!=nil {writeError(w,http.StatusServiceUnavailable,"private media unavailable");return}
  if attrs.Metadata["source_id"]!="HARRISON20E:"+selected.SourceID ||
     attrs.Metadata["figure_id"]!=selected.ID || attrs.Metadata["edition"]!="20th" {
   writeError(w,http.StatusServiceUnavailable,"media identity mismatch");return
  }
  if attrs.Size<=0 || attrs.Size>8<<20 || attrs.ContentType!="image/png" {
   writeError(w,http.StatusServiceUnavailable,"invalid media object");return
  }
  reader,err:=object.NewReader(req.Context())
  if errors.Is(err,storage.ErrObjectNotExist){writeError(w,http.StatusNotFound,"figure not found");return}
  if err!=nil {writeError(w,http.StatusServiceUnavailable,"private media unavailable");return}
  defer reader.Close()
  w.Header().Set("Content-Type","image/png")
  w.Header().Set("Content-Disposition","inline")
  _,_=io.Copy(w,reader)
 })
 return r
}
