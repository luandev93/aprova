package httpserver

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// studyRouter is mounted at /api/study. It serves the student-facing content
// the question carousel consumes: the subjects of a published course, and
// the questions of a subject with the answer key withheld. Grading happens
// server-side via the answer endpoint below — the client never receives
// is_correct up front, so correction can only happen after a confirmed
// submission, never by inspecting the payload.
func studyRouter(q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/courses/{courseID}/subjects", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := pathUUID(r, "courseID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}

		course, err := q.GetCourse(r.Context(), courseID)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "course not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get course")
			return
		}
		if !course.IsPublished {
			// A course that exists but isn't published yet looks the same as
			// one that doesn't exist to a student — never leak unpublished
			// catalog structure.
			writeError(w, http.StatusNotFound, "course not found")
			return
		}

		subjects, err := q.ListSubjectsByCourse(r.Context(), courseID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list subjects")
			return
		}
		writeJSON(w, http.StatusOK, subjects)
	})

	r.Get("/subjects/{subjectID}", func(w http.ResponseWriter, r *http.Request) {
		subjectID, err := pathUUID(r, "subjectID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid subject id")
			return
		}

		subject, err := requirePublishedSubject(r.Context(), q, subjectID)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "subject not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get subject")
			return
		}
		writeJSON(w, http.StatusOK, subject)
	})

	r.Get("/subjects/{subjectID}/questions", func(w http.ResponseWriter, r *http.Request) {
		subjectID, err := pathUUID(r, "subjectID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid subject id")
			return
		}

		_, err = requirePublishedSubject(r.Context(), q, subjectID)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "subject not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get subject")
			return
		}

		questions, err := q.ListQuestionsBySubject(r.Context(), subjectID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list questions")
			return
		}

		out := make([]studyQuestion, 0, len(questions))
		for _, question := range questions {
			options, err := q.ListOptionsByQuestion(r.Context(), question.ID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list options")
				return
			}
			out = append(out, toStudyQuestion(question, options))
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Post("/questions/{questionID}/answer", func(w http.ResponseWriter, r *http.Request) {
		questionID, err := pathUUID(r, "questionID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid question id")
			return
		}

		var body answerRequest
		if err := decodeJSON(r, &body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		var selectedID pgtype.UUID
		if err := selectedID.Scan(body.OptionID); err != nil {
			writeError(w, http.StatusBadRequest, "invalid option id")
			return
		}

		question, err := q.GetQuestion(r.Context(), questionID)
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "question not found")
			return
		}
		if err != nil {
			writeError(w, http.StatusInternalServerError, "get question")
			return
		}

		options, err := q.ListOptionsByQuestion(r.Context(), questionID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list options")
			return
		}

		var selected, correctOption *sqlc.QuestionOption
		for i := range options {
			if options[i].IsCorrect {
				correctOption = &options[i]
			}
			if options[i].ID == selectedID {
				selected = &options[i]
			}
		}

		if selected == nil {
			writeError(w, http.StatusBadRequest, "option does not belong to this question")
			return
		}
		if correctOption == nil {
			writeError(w, http.StatusInternalServerError, "question has no correct option configured")
			return
		}

		writeJSON(w, http.StatusOK, answerResponse{
			Correct:         selected.IsCorrect,
			CorrectOptionID: correctOption.ID,
			Explanation:     question.Explanation,
		})
	})

	return r
}

// requirePublishedSubject loads a subject and confirms its course is
// published, returning pgx.ErrNoRows otherwise. A subject that exists but
// whose course isn't published yet must look the same as one that doesn't
// exist at all — students should never be able to probe unpublished catalog
// structure by ID.
func requirePublishedSubject(ctx context.Context, q *sqlc.Queries, subjectID pgtype.UUID) (sqlc.Subject, error) {
	subject, err := q.GetSubject(ctx, subjectID)
	if err != nil {
		return sqlc.Subject{}, err
	}

	course, err := q.GetCourse(ctx, subject.CourseID)
	if err != nil {
		return sqlc.Subject{}, err
	}
	if !course.IsPublished {
		return sqlc.Subject{}, pgx.ErrNoRows
	}

	return subject, nil
}

// studyQuestionOption is the student-facing option shape: no is_correct.
type studyQuestionOption struct {
	ID       pgtype.UUID `json:"id"`
	Body     string      `json:"body"`
	Position int32       `json:"position"`
}

// studyQuestion is the student-facing question shape: no explanation up
// front — that's only revealed by the answer endpoint, after the student
// commits to a choice.
type studyQuestion struct {
	ID        pgtype.UUID           `json:"id"`
	SubjectID pgtype.UUID           `json:"subject_id"`
	Statement string                `json:"statement"`
	Options   []studyQuestionOption `json:"options"`
}

func toStudyQuestion(q sqlc.Question, options []sqlc.QuestionOption) studyQuestion {
	out := make([]studyQuestionOption, 0, len(options))
	for _, o := range options {
		out = append(out, studyQuestionOption{ID: o.ID, Body: o.Body, Position: o.Position})
	}
	return studyQuestion{ID: q.ID, SubjectID: q.SubjectID, Statement: q.Statement, Options: out}
}

type answerRequest struct {
	OptionID string `json:"option_id"`
}

type answerResponse struct {
	Correct         bool        `json:"correct"`
	CorrectOptionID pgtype.UUID `json:"correct_option_id"`
	Explanation     string      `json:"explanation"`
}
