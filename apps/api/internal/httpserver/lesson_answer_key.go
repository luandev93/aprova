package httpserver

import (
	"net/http"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Gabarito comentado da aula, para a IMPRESSÃO. Só leitura: não registra tentativa, não marca nada como
// respondido nem mexe no progresso. Devolve só as questões pedidas (pela chave estável) que pertencem à
// aula e estão ativas. O aluno já recebe a mesma informação ao responder cada questão; aqui ela vem de uma
// vez para sair no fim do papel. Mesmo controle de acesso das demais rotas da aula (curso publicado,
// módulo ativo, aluno com acesso).

const (
	answerKeyMaxBody   = 64 << 10
	answerKeyMaxKeys   = 600
	answerKeyMaxKeyLen = 160
)

type answerKeyInput struct {
	Keys []string `json:"keys"`
}

type answerKeyItem struct {
	Key                   string `json:"key"`
	CorrectOptionPosition int32  `json:"correct_option_position"`
	Explanation           string `json:"explanation"`
}

func registerLessonAnswerKeyRoute(r chi.Router, pool *pgxpool.Pool) {
	r.Post("/{courseID}/lessons/{lessonID}/answer-key", lessonAnswerKeyHandler(pool))
}

func lessonAnswerKeyHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		_, _, lessonID, ok := studyStateAccess(w, r, pool, true)
		if !ok {
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, answerKeyMaxBody)
		var input answerKeyInput
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid body")
			return
		}
		if len(input.Keys) == 0 || len(input.Keys) > answerKeyMaxKeys {
			writeError(w, http.StatusBadRequest, "keys must have between 1 and 600 items")
			return
		}
		seen := make(map[string]struct{}, len(input.Keys))
		keys := make([]string, 0, len(input.Keys))
		for _, key := range input.Keys {
			if key == "" || utf8.RuneCountInString(key) > answerKeyMaxKeyLen {
				writeError(w, http.StatusBadRequest, "invalid key")
				return
			}
			if _, dup := seen[key]; dup {
				continue
			}
			seen[key] = struct{}{}
			keys = append(keys, key)
		}
		rows, err := pool.Query(r.Context(), `
			SELECT q.external_key, correct.position, q.explanation
			FROM lesson_questions lq
			JOIN questions q ON q.id = lq.question_id AND q.is_active = true
			JOIN LATERAL (
				SELECT position FROM question_options WHERE question_id = q.id AND is_correct = true ORDER BY position LIMIT 1
			) correct ON true
			WHERE lq.lesson_id = $1 AND q.external_key = ANY($2::text[])
			ORDER BY lq.position
		`, lessonID, keys)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "load answer key")
			return
		}
		defer rows.Close()
		items := make([]answerKeyItem, 0, len(keys))
		for rows.Next() {
			var item answerKeyItem
			if err := rows.Scan(&item.Key, &item.CorrectOptionPosition, &item.Explanation); err != nil {
				writeError(w, http.StatusInternalServerError, "read answer key")
				return
			}
			items = append(items, item)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "read answer key")
			return
		}
		w.Header().Set("Cache-Control", "private, no-store")
		writeJSON(w, http.StatusOK, map[string]any{"items": items})
	}
}
