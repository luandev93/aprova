package httpserver

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

func coursesRouter(pool *pgxpool.Pool, q *sqlc.Queries) chi.Router {
	r := chi.NewRouter()

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		courses, err := q.ListCourses(r.Context())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list courses")
			return
		}
		if courses == nil {
			courses = []sqlc.Course{}
		}
		writeJSON(w, http.StatusOK, courses)
	})

	r.Post("/", func(w http.ResponseWriter, r *http.Request) {
		var params sqlc.CreateCourseParams
		if err := decodeJSON(r, &params); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}

		course, err := q.CreateCourse(r.Context(), params)
		if err != nil {
			writeError(w, http.StatusBadRequest, "create course")
			return
		}
		writeJSON(w, http.StatusCreated, course)
	})

	r.Route("/{courseID}", func(r chi.Router) {
		r.Get("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "courseID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid course id")
				return
			}

			course, err := q.GetCourse(r.Context(), id)
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusInternalServerError, "get course")
				return
			}
			writeJSON(w, http.StatusOK, course)
		})

		r.Put("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "courseID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid course id")
				return
			}

			var body sqlc.CreateCourseParams
			if err := decodeJSON(r, &body); err != nil {
				writeError(w, http.StatusBadRequest, "invalid body")
				return
			}

			course, err := updateCourseWithAdminRelease(r.Context(), pool, q, sqlc.UpdateCourseParams{
				ID:          id,
				Title:       body.Title,
				Slug:        body.Slug,
				Description: body.Description,
				IsPublished: body.IsPublished,
			})
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			if err != nil {
				writeError(w, http.StatusBadRequest, "update course")
				return
			}
			writeJSON(w, http.StatusOK, course)
		})

		r.Delete("/", func(w http.ResponseWriter, r *http.Request) {
			id, err := pathUUID(r, "courseID")
			if err != nil {
				writeError(w, http.StatusBadRequest, "invalid course id")
				return
			}

			if err := q.DeleteCourse(r.Context(), id); err != nil {
				writeError(w, http.StatusInternalServerError, "delete course")
				return
			}
			w.WriteHeader(http.StatusNoContent)
		})

		r.Mount("/subjects", subjectsRouter(pool, q))
	})

	return r
}
