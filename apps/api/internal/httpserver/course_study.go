package httpserver

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type studyCourseResponse struct {
	ID uuid.UUID `json:"id"`; Title string `json:"title"`; Slug string `json:"slug"`; Description string `json:"description"`; Subjects []studySubject `json:"subjects"`
	// TeachingMethod: AULA_PRIMEIRO (lesson text, then questions) or
	// QUESTOES_PRIMEIRO (APROVADO method: past-exam questions with their
	// comments first; the lesson summary is collapsed for reference).
	TeachingMethod string `json:"teaching_method"`
	// OfficialTopics counts curriculum_topics rows with priority = 'OFICIAL'
	// (top-level only, not the finer-grained tags derived from question
	// topic_tags) — the topics expressly named in the edital's own matrix,
	// as opposed to complementary content kept for study but outside its
	// literal text. Shown as a trust/coverage signal on the course page.
	OfficialTopics int `json:"official_topics"`
	// Lazy: cursos muito grandes (SEFAZ PE) vão sem o conteúdo das aulas;
	// o aluno carrega cada aula ao abri-la (GET /{courseID}/lessons/{lessonID}).
	Lazy bool `json:"lazy,omitempty"`
}
type studySubject struct { ID uuid.UUID `json:"id"`; Title string `json:"title"`; Position int32 `json:"position"`; Lessons []studyLesson `json:"lessons"` }
type studyLesson struct { ID uuid.UUID `json:"id"`; Title string `json:"title"`; Position int32 `json:"position"`; ContentMarkdown string `json:"content_markdown"`; Completed bool `json:"completed"`; Questions []studyQuestion `json:"questions"`
	// Só no modo lazy: contagens no lugar das questões.
	QuestionCount int `json:"question_count,omitempty"`; AnsweredCount int `json:"answered_count,omitempty"` }
type studyQuestion struct { ID uuid.UUID `json:"id"`; Key string `json:"key,omitempty"`; Statement string `json:"statement"`; Options []studyQuestionOption `json:"options"`; Source *studyQuestionSource `json:"source"`; Answer *studyAnswerResponse `json:"answer"` }
type studyQuestionOption struct { ID uuid.UUID `json:"id"`; Body string `json:"body"`; Position int32 `json:"position"` }
// studyQuestionSource is nil for questions with no linked question_sources row (source_id IS NULL) —
// the frontend treats a missing source the same as an unbranded/inédita APROVA question.
type studyQuestionSource struct {
	Type         string  `json:"type"`
	Board        *string `json:"board"`
	Organization *string `json:"organization"`
	Year         *int32  `json:"year"`
	Ref          *string `json:"ref"`
}
type studyAnswerInput struct { OptionPosition int32 `json:"option_position"` }
type studyAnswerResponse struct { Correct bool `json:"correct"`; SelectedPosition int32 `json:"selected_position"`; CorrectOptionPosition int32 `json:"correct_option_position"`; Explanation string `json:"explanation"` }

func courseStudyRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()
	// Every figure is served by authenticated API, never as a public static asset.
	r.Mount("/{courseID}/questions/{questionID}/figures", harrisonFiguresRouter(pool))
	// Onde o aluno parou e marcações de texto (na conta) e o banco de questões do curso.
	registerStudyStateRoutes(r, pool)
	registerQuestionBankRoutes(r, pool)
	registerLessonAnswerKeyRoute(r, pool)
	r.Get("/", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		type studentCourse struct {
			ID uuid.UUID `json:"id"`
			Title string `json:"title"`
			Slug string `json:"slug"`
			Description string `json:"description"`
			IsPublished bool `json:"is_published"`
			CreatedAt string `json:"created_at"`
			UpdatedAt string `json:"updated_at"`
		}
		rows, err := pool.Query(req.Context(), `
			SELECT c.id, c.title, c.slug, c.description, c.is_published,
			       c.created_at::text, c.updated_at::text
			FROM courses c
			JOIN modules m ON m.id = c.module_id AND m.is_active = true
			JOIN user_modules um ON um.module_id = m.id
			JOIN users u ON u.id = um.user_id
			WHERE c.is_published = true AND u.firebase_uid = $1
			ORDER BY c.created_at DESC`, user.UID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list accessible courses")
			return
		}
		defer rows.Close()
		courses := make([]studentCourse, 0)
		for rows.Next() {
			var course studentCourse
			if err := rows.Scan(
				&course.ID, &course.Title, &course.Slug, &course.Description,
				&course.IsPublished, &course.CreatedAt, &course.UpdatedAt,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "decode accessible courses")
				return
			}
			courses = append(courses, course)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate accessible courses")
			return
		}
		writeJSON(w, http.StatusOK, courses)
	})
	r.Get("/{courseID}", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID")); if err != nil { writeError(w, http.StatusBadRequest, "invalid course id"); return }
		user, ok := auth.UserFromContext(r.Context()); if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
		var out studyCourseResponse
		if err := pool.QueryRow(r.Context(), `SELECT c.id, c.title, c.slug, c.description, c.teaching_method FROM courses c JOIN modules m ON m.id = c.module_id AND m.is_active = true JOIN user_modules um ON um.module_id = m.id JOIN users u ON u.id = um.user_id AND u.firebase_uid = $2 WHERE c.id = $1 AND c.is_published = true`, courseID, user.UID).Scan(&out.ID, &out.Title, &out.Slug, &out.Description, &out.TeachingMethod); err != nil { if err == pgx.ErrNoRows { writeError(w, http.StatusNotFound, "course not found"); return }; writeError(w, http.StatusInternalServerError, "get course"); return }
		if total, err := courseQuestionTotal(r, pool, courseID); err != nil { writeError(w, http.StatusInternalServerError, "count course questions"); return } else if total > lazyCourseQuestionThreshold { serveLazyCourse(w, r, pool, user.UID, courseID, out); return }
		rows, err := pool.Query(r.Context(), `SELECT s.id, s.title, s.position, l.id, l.title, l.position, l.content_markdown, ulp.lesson_id IS NOT NULL,
				q.id, q.external_key, q.statement, q.explanation, qsrc.source_type, qsrc.board, qsrc.organization, qsrc.exam_year, qsrc.question_ref,
				correct_opt.position, latest.selected_position, latest.is_correct,
				qo.id, qo.body, qo.position
			FROM subjects s
			JOIN courses c ON c.id = s.course_id
			JOIN modules m ON m.id = c.module_id AND m.is_active = true
			JOIN user_modules um ON um.module_id = m.id
			JOIN users u ON u.id = um.user_id AND u.firebase_uid = $1
			JOIN lessons l ON l.subject_id = s.id
			LEFT JOIN user_lesson_progress ulp ON ulp.user_id = u.id AND ulp.lesson_id = l.id
			LEFT JOIN lesson_questions lq ON lq.lesson_id = l.id
			LEFT JOIN questions q ON q.id = lq.question_id AND q.is_active = true
			LEFT JOIN question_sources qsrc ON qsrc.id = q.source_id
			LEFT JOIN LATERAL (
				SELECT position FROM question_options WHERE question_id = q.id AND is_correct = true LIMIT 1
			) correct_opt ON true
			LEFT JOIN LATERAL (
				SELECT selected_position, is_correct FROM user_question_attempts
				WHERE user_id = u.id AND question_id = q.id
				  AND (q.answer_key_changed_at IS NULL OR answered_at > q.answer_key_changed_at)
				ORDER BY answered_at DESC LIMIT 1
			) latest ON true
			LEFT JOIN question_options qo ON qo.question_id = q.id
			WHERE s.course_id = $2 AND c.is_published = true
			ORDER BY s.position ASC, s.created_at ASC, l.position ASC, l.created_at ASC, lq.position ASC, qo.position ASC`, user.UID, courseID)
		if err != nil { writeError(w, http.StatusInternalServerError, "list course content"); return }; defer rows.Close()
		if err := scanStudyRows(rows, &out); err != nil { writeError(w, http.StatusInternalServerError, "decode course content"); return }
		if err := rows.Err(); err != nil { writeError(w, http.StatusInternalServerError, "iterate course content"); return }; if out.Subjects == nil { out.Subjects=[]studySubject{} }
		if err := pool.QueryRow(r.Context(), `
			SELECT COUNT(*) FROM curriculum_topics ct
			JOIN subjects s ON s.id = ct.subject_id
			WHERE s.course_id = $1 AND ct.parent_id IS NULL AND ct.priority = 'OFICIAL'
		`, courseID).Scan(&out.OfficialTopics); err != nil { writeError(w, http.StatusInternalServerError, "count official topics"); return }
		writeJSON(w, http.StatusOK, out)
	})

	r.Get("/{courseID}/lessons/{lessonID}", lessonDetailHandler(pool))
	r.Post("/{courseID}/questions/{questionID}/answer", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID")); if err != nil { writeError(w, http.StatusBadRequest, "invalid course id"); return }; questionID, err := uuid.Parse(chi.URLParam(r, "questionID")); if err != nil { writeError(w, http.StatusBadRequest, "invalid question id"); return }; user, ok := auth.UserFromContext(r.Context()); if !ok { writeError(w, http.StatusUnauthorized, "unauthenticated"); return }
		var input studyAnswerInput; if err := json.NewDecoder(r.Body).Decode(&input); err != nil { writeError(w, http.StatusBadRequest, "invalid body"); return }; if input.OptionPosition < 1 || input.OptionPosition > 5 { writeError(w, http.StatusBadRequest, "option_position must be between 1 and 5"); return }
		var userID uuid.UUID; if err := pool.QueryRow(r.Context(), "SELECT id FROM users WHERE firebase_uid = $1", user.UID).Scan(&userID); err != nil { writeError(w, http.StatusInternalServerError, "get user"); return }
		var correctPosition int32; var explanation string
		err = pool.QueryRow(r.Context(), `SELECT qo.position, q.explanation FROM courses c JOIN modules m ON m.id = c.module_id AND m.is_active = true JOIN user_modules um ON um.module_id = m.id JOIN users u ON u.id = um.user_id AND u.firebase_uid = $1 JOIN subjects s ON s.course_id = c.id JOIN lessons l ON l.subject_id = s.id JOIN lesson_questions lq ON lq.lesson_id = l.id AND lq.question_id = $3 JOIN questions q ON q.id = lq.question_id AND q.is_active = true JOIN question_options qo ON qo.question_id = q.id AND qo.is_correct = true WHERE c.id = $2 AND c.is_published = true LIMIT 1`, user.UID, courseID, questionID).Scan(&correctPosition, &explanation)
		if err != nil { if err == pgx.ErrNoRows { writeError(w, http.StatusNotFound, "question not found"); return }; writeError(w, http.StatusInternalServerError, "check answer"); return }
		correct := input.OptionPosition == correctPosition
		if _, err := pool.Exec(r.Context(), `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, $3, $4)`, userID, questionID, input.OptionPosition, correct); err != nil { writeError(w, http.StatusInternalServerError, "record answer"); return }
		writeJSON(w, http.StatusOK, studyAnswerResponse{Correct: correct, SelectedPosition: input.OptionPosition, CorrectOptionPosition: correctPosition, Explanation: explanation})
	})
	return r
}

// scanStudyRows monta as disciplinas, aulas, questões e alternativas a partir
// das linhas da consulta de conteúdo do curso (compartilhado pelo endpoint do
// curso inteiro e pelo da aula isolada).
func scanStudyRows(rows pgx.Rows, out *studyCourseResponse) error {
	subjectIndex := make(map[uuid.UUID]int); lessonIndex := make(map[uuid.UUID]struct{ subject, lesson int })
	for rows.Next() {
		var subjectID, lessonID uuid.UUID
		var questionID, optionID *uuid.UUID
		var subjectTitle, lessonTitle, lessonContent string
		var questionStatement, explanation, optionBody, questionKey *string
		var subjectPosition, lessonPosition int32
		var optionPosition *int32
		var completed bool
		var sourceType, sourceBoard, sourceOrg, sourceRef *string
		var sourceYear *int32
		var correctOptionPosition, latestSelectedPosition *int32
		var latestIsCorrect *bool
		if err := rows.Scan(&subjectID, &subjectTitle, &subjectPosition, &lessonID, &lessonTitle, &lessonPosition, &lessonContent, &completed, &questionID, &questionKey, &questionStatement, &explanation, &sourceType, &sourceBoard, &sourceOrg, &sourceYear, &sourceRef, &correctOptionPosition, &latestSelectedPosition, &latestIsCorrect, &optionID, &optionBody, &optionPosition); err != nil { return err }
		si, ok := subjectIndex[subjectID]; if !ok { out.Subjects = append(out.Subjects, studySubject{ID: subjectID, Title: subjectTitle, Position: subjectPosition, Lessons: []studyLesson{}}); si = len(out.Subjects)-1; subjectIndex[subjectID] = si }
		li, ok := lessonIndex[lessonID]; if !ok { out.Subjects[si].Lessons = append(out.Subjects[si].Lessons, studyLesson{ID: lessonID, Title: lessonTitle, Position: lessonPosition, ContentMarkdown: lessonContent, Completed: completed, Questions: []studyQuestion{}}); li = struct{subject, lesson int}{si, len(out.Subjects[si].Lessons)-1}; lessonIndex[lessonID] = li }
		// Aulas teóricas podem não ter questões; manter a aula acessível e sem questões fictícias.
		if questionID == nil || optionID == nil || optionBody == nil || optionPosition == nil || questionStatement == nil || explanation == nil { continue }
		qs := &out.Subjects[li.subject].Lessons[li.lesson].Questions; qi := -1; for i := range *qs { if (*qs)[i].ID == *questionID { qi=i; break } }
		if qi == -1 {
			var source *studyQuestionSource
			if sourceType != nil { source = &studyQuestionSource{Type: *sourceType, Board: sourceBoard, Organization: sourceOrg, Year: sourceYear, Ref: sourceRef} }
			var answer *studyAnswerResponse
			if latestSelectedPosition != nil && correctOptionPosition != nil {
				answer = &studyAnswerResponse{Correct: latestIsCorrect != nil && *latestIsCorrect, SelectedPosition: *latestSelectedPosition, CorrectOptionPosition: *correctOptionPosition, Explanation: *explanation}
			}
			key := ""; if questionKey != nil { key = *questionKey }
			*qs = append(*qs, studyQuestion{ID: *questionID, Key: key, Statement: *questionStatement, Options: []studyQuestionOption{}, Source: source, Answer: answer}); qi=len(*qs)-1
		}
		(*qs)[qi].Options=append((*qs)[qi].Options, studyQuestionOption{ID: *optionID, Body: *optionBody, Position: *optionPosition})
	}
	return nil
}
