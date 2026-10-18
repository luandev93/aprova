package httpserver

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

type questionOptionInput struct {
	Body      string `json:"body"`
	IsCorrect bool   `json:"is_correct"`
	Position  int32  `json:"position"`
}

type questionInput struct {
	Statement   string                `json:"statement"`
	Explanation string                `json:"explanation"`
	Options     []questionOptionInput `json:"options"`
}

type questionResponse struct {
	ID          pgtype.UUID           `json:"id"`
	SubjectID   pgtype.UUID           `json:"subject_id"`
	Statement   string                `json:"statement"`
	Explanation string                `json:"explanation"`
	CreatedAt   pgtype.Timestamptz    `json:"created_at"`
	UpdatedAt   pgtype.Timestamptz    `json:"updated_at"`
	Options     []sqlc.QuestionOption `json:"options"`
}

func toQuestionResponse(q sqlc.Question, options []sqlc.QuestionOption) questionResponse {
	if options == nil {
		options = []sqlc.QuestionOption{}
	}
	return questionResponse{
		ID:          q.ID,
		SubjectID:   q.SubjectID,
		Statement:   q.Statement,
		Explanation: q.Explanation,
		CreatedAt:   q.CreatedAt,
		UpdatedAt:   q.UpdatedAt,
		Options:     options,
	}
}

// questionsRouter is mounted at
// /api/admin/courses/{courseID}/subjects/{subjectID}/questions.
// Question + options are always written together inside a transaction, since
// a question without at least its intended options is an inconsistent state.
func questionsRouter(pool *pgxpool.Pool, q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		subjectID, err := pathUUID(r, "subjectID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid subject id")
			return
		}

		questions, err := q.ListQuestionsBySubject(r.Context(), subjectID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list questions")
			return
		}

		out := make([]questionResponse, 0, len(questions))
		for _, question := range questions {
			options, err := q.ListOptionsByQuestion(r.Context(), question.ID)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list options")
				return
			}
			out = append(out, toQuestionResponse(question, options))
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Post("/", func(w http.ResponseWriter, r *http.Request) {
		subjectID, err := pathUUID(r, "subjectID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid subject id")
			return
		}

		var body questionInput
		if err := decodeJSON(r, &body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		question, options, err := withTx(r.Context(), pool, q, func(ctx context.Context, tx *sqlc.Queries) (sqlc.Question, []sqlc.QuestionOption, error) {
			question, err := tx.CreateQuestion(ctx, sqlc.CreateQuestionParams{
				SubjectID:   subjectID,
				Statement:   body.Statement,
				Explanation: body.Explanation,
			})
			if err != nil {
				return sqlc.Question{}, nil, err
			}

			options, err := createOptions(ctx, tx, question.ID, body.Options)
			return question, options, err
		})
		if err != nil {
			writeError(w, http.StatusBadRequest, "create question")
			return
		}
		writeJSON(w, http.StatusCreated, toQuestionResponse(question, options))
	})

	r.Route("/{questionID}", func(r chi.Router) {
		r.Get("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "questionID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid question id")
				return
			}

			question, err := q.GetQuestion(r.Context(), id)
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "question not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusInternalServerError, "get question")
				return
			}

			options, err := q.ListOptionsByQuestion(r.Context(), id)
			if err != nil {
				writeError(w, http.StatusInternalServerError, "list options")
				return
			}
			writeJSON(w, http.StatusOK, toQuestionResponse(question, options))
		})

		r.Put("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "questionID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid question id")
				return
			}

			var body questionInput
			if err := decodeJSON(r, &body); err != nil {
				writeError(w, http.StatusBadRequest, "invalid body")
				return
			}

			question, options, err := withTx(r.Context(), pool, q, func(ctx context.Context, tx *sqlc.Queries) (sqlc.Question, []sqlc.QuestionOption, error) {
				question, err := tx.UpdateQuestion(ctx, sqlc.UpdateQuestionParams{
					ID:          id,
					Statement:   body.Statement,
					Explanation: body.Explanation,
				})
				if err != nil {
					return sqlc.Question{}, nil, err
				}

				if err := tx.DeleteOptionsByQuestion(ctx, id); err != nil {
					return sqlc.Question{}, nil, err
				}

				options, err := createOptions(ctx, tx, id, body.Options)
				return question, options, err
			})
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "question not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusBadRequest, "update question")
				return
			}
			writeJSON(w, http.StatusOK, toQuestionResponse(question, options))
		})

		r.Delete("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "questionID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid question id")
				return
			}

			if err := q.DeleteQuestion(r.Context(), id); err != nil {
				writeError(w, http.StatusInternalServerError, "delete question")
				return
			}
			w.WriteHeader(http.StatusNoContent)
		})
	})

	return r
}

func createOptions(ctx context.Context, tx *sqlc.Queries, questionID pgtype.UUID, inputs []questionOptionInput) ([]sqlc.QuestionOption, error) {
	options := make([]sqlc.QuestionOption, 0, len(inputs))
	for _, input := range inputs {
		option, err := tx.CreateQuestionOption(ctx, sqlc.CreateQuestionOptionParams{
			QuestionID: questionID,
			Body:       input.Body,
			IsCorrect:  input.IsCorrect,
			Position:   input.Position,
		})
		if err != nil {
			return nil, err
		}
		options = append(options, option)
	}
	return options, nil
}

// withTx runs fn inside a database transaction, committing on success and
// rolling back otherwise.
func withTx[A, B any](ctx context.Context, pool *pgxpool.Pool, q *sqlc.Queries, fn func(ctx context.Context, tx *sqlc.Queries) (A, B, error)) (A, B, error) {
	tx, err := pool.Begin(ctx)
	if err != nil {
		var zeroA A
		var zeroB B
		return zeroA, zeroB, err
	}
	defer tx.Rollback(ctx)

	a, b, err := fn(ctx, q.WithTx(tx))
	if err != nil {
		var zeroA A
		var zeroB B
		return zeroA, zeroB, err
	}

	if err := tx.Commit(ctx); err != nil {
		var zeroA A
		var zeroB B
		return zeroA, zeroB, err
	}

	return a, b, nil
}
