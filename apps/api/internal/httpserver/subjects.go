package httpserver

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// subjectsRouter is mounted at /api/admin/courses/{courseID}/subjects.
func subjectsRouter(pool *pgxpool.Pool, q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := pathUUID(r, "courseID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}

		subjects, err := q.ListSubjectsByCourse(r.Context(), courseID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list subjects")
			return
		}
		if subjects == nil {
			subjects = []sqlc.Subject{}
		}
		writeJSON(w, http.StatusOK, subjects)
	})

	r.Post("/", func(w http.ResponseWriter, r *http.Request) {
		courseID, err := pathUUID(r, "courseID")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}

		var body struct {
			Title    string `json:"title"`
			Position int32  `json:"position"`
		}
		if err := decodeJSON(r, &body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		subject, err := q.CreateSubject(r.Context(), sqlc.CreateSubjectParams{
			CourseID: courseID,
			Title:    body.Title,
			Position: body.Position,
		})
		if err != nil {
			writeError(w, http.StatusBadRequest, "create subject")
			return
		}
		writeJSON(w, http.StatusCreated, subject)
	})

	r.Route("/{subjectID}", func(r chi.Router) {
		r.Get("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "subjectID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid subject id")
				return
			}

			subject, err := q.GetSubject(r.Context(), id)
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

		r.Put("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "subjectID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid subject id")
				return
			}

			var body struct {
				Title    string `json:"title"`
				Position int32  `json:"position"`
			}
			if err := decodeJSON(r, &body); err != nil {
				writeError(w, http.StatusBadRequest, "invalid body")
				return
			}

			subject, err := q.UpdateSubject(r.Context(), sqlc.UpdateSubjectParams{
				ID:       id,
				Title:    body.Title,
				Position: body.Position,
			})
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "subject not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusBadRequest, "update subject")
				return
			}
			writeJSON(w, http.StatusOK, subject)
		})

		r.Delete("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "subjectID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid subject id")
				return
			}

			if err := q.DeleteSubject(r.Context(), id); err != nil {
				writeError(w, http.StatusInternalServerError, "delete subject")
				return
			}
			w.WriteHeader(http.StatusNoContent)
		})

		r.Mount("/questions", questionsRouter(pool, q))
	})

	return r
}
