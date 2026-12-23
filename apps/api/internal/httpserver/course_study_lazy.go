package httpserver

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

// lazyCourseQuestionThreshold: acima disso o curso inteiro numa resposta só
// fica grande demais (o SEFAZ PE, com ~14,7 mil questões, dava 44 MB e levava
// minutos, para uma API com 512 MB). O curso então vai sem o conteúdo das
// aulas e cada aula é buscada ao ser aberta. Nenhum curso anterior passa disso.
var lazyCourseQuestionThreshold = 3000

// courseQuestionTotal conta as questões vinculadas às aulas do curso.
func courseQuestionTotal(r *http.Request, pool *pgxpool.Pool, courseID uuid.UUID) (int, error) {
	var total int
	err := pool.QueryRow(r.Context(), `
		SELECT COUNT(*) FROM lesson_questions lq
		JOIN lessons l ON l.id = lq.lesson_id
		JOIN subjects s ON s.id = l.subject_id
		WHERE s.course_id = $1`, courseID).Scan(&total)
	return total, err
}

// serveLazyCourse responde com disciplinas e aulas (título, posição, conclusão
// e contagens), sem teoria nem questões. O acesso já foi checado pelo chamador.
func serveLazyCourse(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool, uid string, courseID uuid.UUID, out studyCourseResponse) {
	rows, err := pool.Query(r.Context(), `
		SELECT s.id, s.title, s.position, l.id, l.title, l.position, ulp.lesson_id IS NOT NULL,
		       COALESCE(qc.total, 0), COALESCE(qc.answered, 0)
		FROM subjects s
		JOIN courses c ON c.id = s.course_id
		JOIN modules m ON m.id = c.module_id AND m.is_active = true
		JOIN user_modules um ON um.module_id = m.id
		JOIN users u ON u.id = um.user_id AND u.firebase_uid = $1
		JOIN lessons l ON l.subject_id = s.id
		LEFT JOIN user_lesson_progress ulp ON ulp.user_id = u.id AND ulp.lesson_id = l.id
		LEFT JOIN LATERAL (
			SELECT COUNT(*)::int AS total,
			       COUNT(*) FILTER (WHERE EXISTS (
			         SELECT 1 FROM user_question_attempts a
			         WHERE a.user_id = u.id AND a.question_id = q.id
			           AND (q.answer_key_changed_at IS NULL OR a.answered_at > q.answer_key_changed_at)
			       ))::int AS answered
			FROM lesson_questions lq
			JOIN questions q ON q.id = lq.question_id AND q.is_active = true
			WHERE lq.lesson_id = l.id
		) qc ON true
		WHERE s.course_id = $2 AND c.is_published = true
		ORDER BY s.position ASC, s.created_at ASC, l.position ASC, l.created_at ASC`, uid, courseID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "list course lessons")
		return
	}
	defer rows.Close()
	subjectIndex := map[uuid.UUID]int{}
	out.Lazy = true
	out.Subjects = []studySubject{}
	for rows.Next() {
		var subjectID, lessonID uuid.UUID
		var subjectTitle, lessonTitle string
		var subjectPosition, lessonPosition int32
		var completed bool
		var total, answered int
		if err := rows.Scan(&subjectID, &subjectTitle, &subjectPosition, &lessonID, &lessonTitle, &lessonPosition, &completed, &total, &answered); err != nil {
			writeError(w, http.StatusInternalServerError, "decode course lessons")
			return
		}
		si, ok := subjectIndex[subjectID]
		if !ok {
			out.Subjects = append(out.Subjects, studySubject{ID: subjectID, Title: subjectTitle, Position: subjectPosition, Lessons: []studyLesson{}})
			si = len(out.Subjects) - 1
			subjectIndex[subjectID] = si
		}
		out.Subjects[si].Lessons = append(out.Subjects[si].Lessons, studyLesson{
			ID: lessonID, Title: lessonTitle, Position: lessonPosition, Completed: completed,
			Questions: []studyQuestion{}, QuestionCount: total, AnsweredCount: answered,
		})
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "iterate course lessons")
		return
	}
	if err := pool.QueryRow(r.Context(), `
		SELECT COUNT(*) FROM curriculum_topics ct
		JOIN subjects s ON s.id = ct.subject_id
		WHERE s.course_id = $1 AND ct.parent_id IS NULL AND ct.priority = 'OFICIAL'`, courseID).Scan(&out.OfficialTopics); err != nil {
		writeError(w, http.StatusInternalServerError, "count official topics")
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// lessonDetailHandler devolve uma aula completa (teoria, questões, alternativas
// e respostas já dadas). Mesmo controle de acesso do curso inteiro.
func lessonDetailHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}
		lessonID, err := uuid.Parse(chi.URLParam(r, "lessonID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid lesson id")
			return
		}
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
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
			WHERE s.course_id = $2 AND l.id = $3 AND c.is_published = true
			ORDER BY lq.position ASC, qo.position ASC`, user.UID, courseID, lessonID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get lesson")
			return
		}
		defer rows.Close()
		var out studyCourseResponse
		if err := scanStudyRows(rows, &out); err != nil {
			writeError(w, http.StatusInternalServerError, "decode lesson")
			return
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate lesson")
			return
		}
		if len(out.Subjects) == 0 || len(out.Subjects[0].Lessons) == 0 {
			writeError(w, http.StatusNotFound, "lesson not found")
			return
		}
		lesson := out.Subjects[0].Lessons[0]
		lesson.QuestionCount = len(lesson.Questions)
		for _, q := range lesson.Questions {
			if q.Answer != nil {
				lesson.AnsweredCount++
			}
		}
		writeJSON(w, http.StatusOK, lesson)
	}
}

