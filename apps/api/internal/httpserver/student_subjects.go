package httpserver

import (
  "net/http"
  "github.com/go-chi/chi/v5"
  "github.com/google/uuid"
  "github.com/jackc/pgx/v5/pgxpool"
  "github.com/luandev93/aprova/apps/api/internal/auth"
)

func studentSubjectHandler(pool *pgxpool.Pool) http.HandlerFunc {
  return func(w http.ResponseWriter, r *http.Request) {
    user, ok := auth.UserFromContext(r.Context()); if !ok { writeError(w,http.StatusUnauthorized,"unauthenticated"); return }
    subjectID, err := uuid.Parse(chi.URLParam(r,"subjectID")); if err != nil { writeError(w,http.StatusBadRequest,"invalid subject id"); return }
    var courseID uuid.UUID; var subjectTitle, teachingMethod string
    if err := pool.QueryRow(r.Context(), `SELECT s.course_id,s.title,c.teaching_method FROM subjects s JOIN courses c ON c.id=s.course_id AND c.is_published=true JOIN modules m ON m.id=c.module_id AND m.is_active=true JOIN user_modules um ON um.module_id=m.id JOIN users u ON u.id=um.user_id WHERE s.id=$1 AND u.firebase_uid=$2`,subjectID,user.UID).Scan(&courseID,&subjectTitle,&teachingMethod); err != nil { writeError(w,http.StatusNotFound,"subject not found"); return }
    type option struct { ID uuid.UUID `json:"id"`; Body string `json:"body"`; Position int32 `json:"position"` }
    type question struct { ID uuid.UUID `json:"id"`; Statement string `json:"statement"`; Options []option `json:"options"`; Source *studyQuestionSource `json:"source"`; Answer *studyAnswerResponse `json:"answer"` }
    type lesson struct { ID uuid.UUID `json:"id"`; Title string `json:"title"`; Position int32 `json:"position"`; ContentMarkdown string `json:"content_markdown"`; Completed bool `json:"completed"`; Questions []question `json:"questions"` }
    out := struct { ID uuid.UUID `json:"id"`; CourseID uuid.UUID `json:"course_id"`; Title string `json:"title"`; TeachingMethod string `json:"teaching_method"`; Lessons []lesson `json:"lessons"` }{ID:subjectID,CourseID:courseID,Title:subjectTitle,TeachingMethod:teachingMethod,Lessons:[]lesson{}}
    rows, err := pool.Query(r.Context(), `SELECT l.id,l.title,l.position,l.content_markdown,ulp.lesson_id IS NOT NULL,
            q.id,q.statement,q.explanation,qsrc.source_type,qsrc.board,qsrc.organization,qsrc.exam_year,qsrc.question_ref,
            correct_opt.position,latest.selected_position,latest.is_correct,
            qo.id,qo.body,qo.position
        FROM lessons l
        JOIN subjects s ON s.id=l.subject_id
        JOIN courses c ON c.id=s.course_id AND c.is_published=true
        JOIN modules m ON m.id=c.module_id AND m.is_active=true
        JOIN user_modules um ON um.module_id=m.id
        JOIN users u ON u.id=um.user_id
        LEFT JOIN user_lesson_progress ulp ON ulp.user_id=u.id AND ulp.lesson_id=l.id
        LEFT JOIN lesson_questions lq ON lq.lesson_id=l.id
        LEFT JOIN questions q ON q.id=lq.question_id AND q.is_active=true
        LEFT JOIN question_sources qsrc ON qsrc.id=q.source_id
        LEFT JOIN LATERAL (
            SELECT position FROM question_options WHERE question_id=q.id AND is_correct=true LIMIT 1
        ) correct_opt ON true
        LEFT JOIN LATERAL (
            SELECT selected_position, is_correct FROM user_question_attempts
            WHERE user_id=u.id AND question_id=q.id
              -- an answer given before the answer key changed is kept for history
              -- but no longer shown as the student's current answer
              AND (q.answer_key_changed_at IS NULL OR answered_at > q.answer_key_changed_at)
            ORDER BY answered_at DESC LIMIT 1
        ) latest ON true
        LEFT JOIN question_options qo ON qo.question_id=q.id
        WHERE s.id=$1 AND u.firebase_uid=$2
        ORDER BY l.position,l.created_at,lq.position,qo.position`,subjectID,user.UID)
    if err != nil { writeError(w,http.StatusInternalServerError,"list subject content"); return }; defer rows.Close()
    lessonIdx := map[uuid.UUID]int{}
    for rows.Next(){
        var lid uuid.UUID
        var qid,oid *uuid.UUID
        var lt,content string
        var statement,explanation,body *string
        var lp int32
        var op *int32
        var completed bool
        var sourceType,sourceBoard,sourceOrg,sourceRef *string
        var sourceYear *int32
        var correctOptionPosition,latestSelectedPosition *int32
        var latestIsCorrect *bool
        if err:=rows.Scan(&lid,&lt,&lp,&content,&completed,&qid,&statement,&explanation,&sourceType,&sourceBoard,&sourceOrg,&sourceYear,&sourceRef,&correctOptionPosition,&latestSelectedPosition,&latestIsCorrect,&oid,&body,&op);err!=nil{writeError(w,http.StatusInternalServerError,"decode subject content");return}
        li,exists:=lessonIdx[lid];if !exists{out.Lessons=append(out.Lessons,lesson{ID:lid,Title:lt,Position:lp,ContentMarkdown:content,Completed:completed,Questions:[]question{}});li=len(out.Lessons)-1;lessonIdx[lid]=li}
        if qid==nil || oid==nil || statement==nil || explanation==nil || body==nil || op==nil {continue}
        qi:=-1;for i:=range out.Lessons[li].Questions{if out.Lessons[li].Questions[i].ID==*qid{qi=i;break}}
        if qi<0{
            var source *studyQuestionSource
            if sourceType!=nil{source=&studyQuestionSource{Type:*sourceType,Board:sourceBoard,Organization:sourceOrg,Year:sourceYear,Ref:sourceRef}}
            var answer *studyAnswerResponse
            if latestSelectedPosition!=nil && correctOptionPosition!=nil {
                answer=&studyAnswerResponse{Correct: latestIsCorrect!=nil && *latestIsCorrect, SelectedPosition: *latestSelectedPosition, CorrectOptionPosition: *correctOptionPosition, Explanation: *explanation}
            }
            out.Lessons[li].Questions=append(out.Lessons[li].Questions,question{ID:*qid,Statement:*statement,Options:[]option{},Source:source,Answer:answer});qi=len(out.Lessons[li].Questions)-1
        }
        out.Lessons[li].Questions[qi].Options=append(out.Lessons[li].Questions[qi].Options,option{ID:*oid,Body:*body,Position:*op})
    }
    if err:=rows.Err();err!=nil{writeError(w,http.StatusInternalServerError,"iterate subject content");return};writeJSON(w,http.StatusOK,out)
  }
}
