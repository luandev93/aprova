package httpserver

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

type quickQuizStateResponse struct {
	QuizKey   string          `json:"quiz_key"`
	State     json.RawMessage `json:"state"`
	UpdatedAt *time.Time      `json:"updated_at"`
}

func quickQuizStateRouter(pool *pgxpool.Pool) chi.Router {
	r := chi.NewRouter()

	r.Get("/{quizKey}", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		quizKey := chi.URLParam(req, "quizKey")
		if quizKey == "" || len(quizKey) > 80 {
			writeError(w, http.StatusBadRequest, "invalid quiz key")
			return
		}

		var out quickQuizStateResponse
		out.QuizKey = quizKey
		err := pool.QueryRow(req.Context(), `
			SELECT qq.state, qq.updated_at
			FROM users u
			JOIN user_quick_quiz_state qq ON qq.user_id = u.id
			WHERE u.firebase_uid = $1 AND qq.quiz_key = $2
		`, user.UID, quizKey).Scan(&out.State, &out.UpdatedAt)
		if err != nil {
			if err == pgx.ErrNoRows {
				out.State = json.RawMessage(`{}`)
				writeJSON(w, http.StatusOK, out)
				return
			}
			writeError(w, http.StatusInternalServerError, "get quick quiz state")
			return
		}
		writeJSON(w, http.StatusOK, out)
	})

	r.Put("/{quizKey}", func(w http.ResponseWriter, req *http.Request) {
		user, ok := auth.UserFromContext(req.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		quizKey := chi.URLParam(req, "quizKey")
		if quizKey == "" || len(quizKey) > 80 {
			writeError(w, http.StatusBadRequest, "invalid quiz key")
			return
		}

		req.Body = http.MaxBytesReader(w, req.Body, 512<<10)
		var input struct {
			State json.RawMessage `json:"state"`
		}
		if err := decodeJSON(req, &input); err != nil || len(input.State) == 0 || !json.Valid(input.State) {
			writeError(w, http.StatusBadRequest, "invalid state")
			return
		}

		var updatedAt time.Time
		err := pool.QueryRow(req.Context(), `
			INSERT INTO user_quick_quiz_state(user_id, quiz_key, state)
			SELECT id, $2, $3::jsonb FROM users WHERE firebase_uid = $1
			ON CONFLICT(user_id, quiz_key)
			DO UPDATE SET state = EXCLUDED.state, updated_at = now()
			RETURNING updated_at
		`, user.UID, quizKey, input.State).Scan(&updatedAt)
		if err != nil {
			if err == pgx.ErrNoRows {
				writeError(w, http.StatusNotFound, "user not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "save quick quiz state")
			return
		}

		writeJSON(w, http.StatusOK, quickQuizStateResponse{QuizKey: quizKey, State: input.State, UpdatedAt: &updatedAt})
	})

	return r
}
