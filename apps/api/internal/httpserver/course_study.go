package httpserver

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type studyCourseResponse struct {
	ID          uuid.UUID      `json:"id"`
	Title       string         `json:"title"`
	Slug        string         `json:"slug"`
	Description string         `json:"description"`
	Subjects    []studySubject `json:"subjects"`
}

type studySubject struct {
	ID       uuid.UUID     `json:"id"`
	Title    string        `json:"title"`
	Position int32         `json:"position"`
	Lessons  []studyLesson `json:"lessons"`
}

type studyLesson struct {
	ID              uuid.UUID       `json:"id"`
	Title           string          `json:"title"`
	Position        int32           `json:"position"`
	ContentMarkdown string          `json:"content_markdown"`
	Questions       []studyQuestion `json:"questions"`
}

type studyQuestion struct {
	ID        uuid.UUID             `json:"id"`
	Statement string                `json:"statement"`
	Options   []studyQuestionOption `json:"options"`
}

type studyQuestionOption struct {
	ID       uuid.UUID `json:"id"`
	Body     string    `json:"body"`
	Position int32     `json:"position"`
}

// courseStudyRouter serves the student study tree for published courses.
// Correct answers and explanations are intentionally omitted so the public
// study endpoint cannot leak the answer key before the student submits.
func courseStudyRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Get("/{courseID}", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}

		var out studyCourseResponse
		if err := pool.QueryRow(r.Context(), `
			SELECT id, title, slug, description
			FROM courses
			WHERE id = $1 AND is_published = true
		`, courseID).Scan(&out.ID, &out.Title, &out.Slug, &out.Description); err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "get course")
			return
		}

		rows, err := pool.Query(r.Context(), `
			SELECT s.id, s.title, s.position,
			       l.id, l.title, l.position, l.content_markdown,
			       q.id, q.statement,
			       qo.id, qo.body, qo.position
			FROM subjects s
			JOIN lessons l ON l.subject_id = s.id
			JOIN lesson_questions lq ON lq.lesson_id = l.id
			JOIN questions q ON q.id = lq.question_id
			JOIN question_options qo ON qo.question_id = q.id
			WHERE s.course_id = $1
			ORDER BY s.position ASC, s.created_at ASC,
			         l.position ASC, l.created_at ASC,
			         lq.position ASC, qo.position ASC
		`, courseID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list course content")
			return
		}
		defer rows.Close()

		subjectIndex := make(map[uuid.UUID]int)
		lessonIndex := make(map[uuid.UUID]struct{ subject, lesson int })

		for rows.Next() {
			var subjectID, lessonID, questionID, optionID uuid.UUID
			var subjectTitle, lessonTitle, lessonContent, questionStatement, optionBody string
			var subjectPosition, lessonPosition, optionPosition int32

			if err := rows.Scan(
				&subjectID, &subjectTitle, &subjectPosition,
				&lessonID, &lessonTitle, &lessonPosition, &lessonContent,
				&questionID, &questionStatement,
				&optionID, &optionBody, &optionPosition,
			); err != nil {
				writeError(w, http.StatusInternalServerError, "decode course content")
				return
			}

			si, ok := subjectIndex[subjectID]
			if !ok {
				out.Subjects = append(out.Subjects, studySubject{
					ID: subjectID, Title: subjectTitle, Position: subjectPosition,
					Lessons: []studyLesson{},
				})
				si = len(out.Subjects) - 1
				subjectIndex[subjectID] = si
			}

			li, ok := lessonIndex[lessonID]
			if !ok {
				out.Subjects[si].Lessons = append(out.Subjects[si].Lessons, studyLesson{
					ID: lessonID, Title: lessonTitle, Position: lessonPosition,
					ContentMarkdown: lessonContent, Questions: []studyQuestion{},
				})
				li = struct{ subject, lesson int }{subject: si, lesson: len(out.Subjects[si].Lessons) - 1}
				lessonIndex[lessonID] = li
			}

			qs := &out.Subjects[li.subject].Lessons[li.lesson].Questions
			qi := -1
			for i := range *qs {
				if (*qs)[i].ID == questionID {
					qi = i
					break
				}
			}
			if qi == -1 {
				*qs = append(*qs, studyQuestion{ID: questionID, Statement: questionStatement, Options: []studyQuestionOption{}})
				qi = len(*qs) - 1
			}
			(*qs)[qi].Options = append((*qs)[qi].Options, studyQuestionOption{
				ID: optionID, Body: optionBody, Position: optionPosition,
			})
		}

		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate course content")
			return
		}
		if out.Subjects == nil {
			out.Subjects = []studySubject{}
		}

		writeJSON(w, http.StatusOK, out)
	})

	return r
}
