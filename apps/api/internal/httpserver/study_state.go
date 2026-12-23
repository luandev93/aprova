package httpserver

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"time"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

// Estado de estudo na conta do aluno: onde parou de ler cada aula e as
// marcações de texto. Só grava estado do próprio aluno; nunca marca aula como
// concluída (isso continua em /lessons/{id}/complete).

const (
	studyStateMaxBody     = 256 << 10
	studyStateMaxSection  = 9999
	studyStateMaxTotal    = 10000
	studyStateMaxItems    = 400
	studyStateMaxIDLen    = 64
	studyStateMaxQuoteLen = 1500
	studyStateMaxContext  = 64
)

type studyReadingInput struct {
	Section int   `json:"section"`
	Total   int   `json:"total"`
	Read    []int `json:"read"`
}

type studyHighlightItem struct {
	ID     string `json:"id"`
	Color  string `json:"color"`
	Quote  string `json:"quote"`
	Prefix string `json:"prefix"`
	Suffix string `json:"suffix"`
	Start  int    `json:"start"`
}

type studyHighlightsInput struct {
	Items *[]studyHighlightItem `json:"items"`
}

type studyReadingOut struct {
	Section   int    `json:"section"`
	Total     int    `json:"total"`
	Read      []int  `json:"read"`
	UpdatedAt string `json:"updated_at"`
}

// registerStudyStateRoutes registra as rotas relativas ao router montado em
// /api/courses.
func registerStudyStateRoutes(r chi.Router, pool *pgxpool.Pool) {
	r.Get("/{courseID}/study-state", studyStateGetHandler(pool))
	r.Get("/{courseID}/lessons/{lessonID}/highlights", studyHighlightsGetHandler(pool))
	r.Put("/{courseID}/lessons/{lessonID}/reading", studyReadingPutHandler(pool))
	r.Put("/{courseID}/lessons/{lessonID}/highlights/{section}", studyHighlightsPutHandler(pool))
}

// studyStateAccess aplica o mesmo controle de acesso do curso/aula
// (course_study.go, course_study_lazy.go): curso publicado, módulo ativo e
// aluno com acesso ao módulo. Quando lessonID não é nulo, a aula também
// precisa pertencer ao curso. Devolve o id interno do aluno; qualquer falha de
// acesso vira 404 sem detalhes. Retorna false quando já respondeu.
func studyStateAccess(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool, lessonRequired bool) (userID, courseID, lessonID uuid.UUID, ok bool) {
	courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid course id")
		return
	}
	if lessonRequired {
		lessonID, err = uuid.Parse(chi.URLParam(r, "lessonID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid lesson id")
			return
		}
	}
	user, found := auth.UserFromContext(r.Context())
	if !found {
		writeError(w, http.StatusUnauthorized, "unauthenticated")
		return
	}
	var lessonArg any
	if lessonRequired {
		lessonArg = lessonID
	}
	err = pool.QueryRow(r.Context(), `
		SELECT u.id
		FROM courses c
		JOIN modules m ON m.id = c.module_id AND m.is_active = true
		JOIN user_modules um ON um.module_id = m.id
		JOIN users u ON u.id = um.user_id AND u.firebase_uid = $1
		WHERE c.id = $2 AND c.is_published = true
		  AND ($3::uuid IS NULL OR EXISTS (
		        SELECT 1 FROM lessons l JOIN subjects s ON s.id = l.subject_id
		        WHERE l.id = $3::uuid AND s.course_id = c.id))
		LIMIT 1`, user.UID, courseID, lessonArg).Scan(&userID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "check access")
		return
	}
	ok = true
	return
}

func decodeStudyStateBody(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, studyStateMaxBody)
	if err := json.NewDecoder(r.Body).Decode(v); err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			writeError(w, http.StatusBadRequest, "body too large")
			return false
		}
		writeError(w, http.StatusBadRequest, "invalid body")
		return false
	}
	return true
}

func studyStateGetHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, courseID, _, ok := studyStateAccess(w, r, pool, false)
		if !ok {
			return
		}
		rows, err := pool.Query(r.Context(), `
			SELECT ur.lesson_id, ur.section, ur.total, ur.read, ur.updated_at
			FROM user_lesson_reading ur
			JOIN lessons l ON l.id = ur.lesson_id
			JOIN subjects s ON s.id = l.subject_id
			WHERE ur.user_id = $1 AND s.course_id = $2`, userID, courseID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list reading state")
			return
		}
		defer rows.Close()
		reading := map[string]studyReadingOut{}
		for rows.Next() {
			var lessonID uuid.UUID
			var item studyReadingOut
			var read []int32
			var updated time.Time
			if err := rows.Scan(&lessonID, &item.Section, &item.Total, &read, &updated); err != nil {
				writeError(w, http.StatusInternalServerError, "decode reading state")
				return
			}
			item.Read = make([]int, len(read))
			for i, v := range read {
				item.Read[i] = int(v)
			}
			item.UpdatedAt = updated.UTC().Format(time.RFC3339)
			reading[lessonID.String()] = item
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate reading state")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"reading": reading})
	}
}

func studyHighlightsGetHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, _, lessonID, ok := studyStateAccess(w, r, pool, true)
		if !ok {
			return
		}
		rows, err := pool.Query(r.Context(), `
			SELECT section, items FROM user_lesson_highlights
			WHERE user_id = $1 AND lesson_id = $2`, userID, lessonID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list highlights")
			return
		}
		defer rows.Close()
		sections := map[string]json.RawMessage{}
		for rows.Next() {
			var section int
			var items []byte
			if err := rows.Scan(&section, &items); err != nil {
				writeError(w, http.StatusInternalServerError, "decode highlights")
				return
			}
			sections[strconv.Itoa(section)] = json.RawMessage(items)
		}
		if err := rows.Err(); err != nil {
			writeError(w, http.StatusInternalServerError, "iterate highlights")
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"sections": sections})
	}
}

func studyReadingPutHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, _, lessonID, ok := studyStateAccess(w, r, pool, true)
		if !ok {
			return
		}
		var in studyReadingInput
		if !decodeStudyStateBody(w, r, &in) {
			return
		}
		if in.Section < 0 || in.Section > studyStateMaxSection {
			writeError(w, http.StatusBadRequest, "section must be between 0 and 9999")
			return
		}
		if in.Total < 1 || in.Total > studyStateMaxTotal {
			writeError(w, http.StatusBadRequest, "total must be between 1 and 10000")
			return
		}
		if in.Section > in.Total-1 {
			writeError(w, http.StatusBadRequest, "section must be less than total")
			return
		}
		if len(in.Read) > in.Total {
			writeError(w, http.StatusBadRequest, "read has more items than total")
			return
		}
		seen := make(map[int]struct{}, len(in.Read))
		read := make([]int32, 0, len(in.Read))
		for _, v := range in.Read {
			if v < 0 || v > in.Total-1 {
				writeError(w, http.StatusBadRequest, "read values must be between 0 and total-1")
				return
			}
			if _, dup := seen[v]; dup {
				writeError(w, http.StatusBadRequest, "read must not contain duplicates")
				return
			}
			seen[v] = struct{}{}
			read = append(read, int32(v))
		}
		if _, err := pool.Exec(r.Context(), `
			INSERT INTO user_lesson_reading (user_id, lesson_id, section, total, read, updated_at)
			VALUES ($1, $2, $3, $4, $5, now())
			ON CONFLICT (user_id, lesson_id) DO UPDATE
			SET section = EXCLUDED.section, total = EXCLUDED.total, read = EXCLUDED.read, updated_at = now()`,
			userID, lessonID, in.Section, in.Total, read); err != nil {
			writeError(w, http.StatusInternalServerError, "save reading state")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	}
}

func validateHighlightItem(it studyHighlightItem) string {
	if n := utf8.RuneCountInString(it.ID); n < 1 || n > studyStateMaxIDLen {
		return "item id must have 1 to 64 characters"
	}
	switch it.Color {
	case "yellow", "green", "pink":
	default:
		return "item color must be yellow, green or pink"
	}
	if n := utf8.RuneCountInString(it.Quote); n < 1 || n > studyStateMaxQuoteLen {
		return "item quote must have 1 to 1500 characters"
	}
	if utf8.RuneCountInString(it.Prefix) > studyStateMaxContext {
		return "item prefix must have at most 64 characters"
	}
	if utf8.RuneCountInString(it.Suffix) > studyStateMaxContext {
		return "item suffix must have at most 64 characters"
	}
	if it.Start < 0 {
		return "item start must be >= 0"
	}
	return ""
}

func studyHighlightsPutHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, _, lessonID, ok := studyStateAccess(w, r, pool, true)
		if !ok {
			return
		}
		section, err := strconv.Atoi(chi.URLParam(r, "section"))
		if err != nil || section < 0 || section > studyStateMaxSection {
			writeError(w, http.StatusBadRequest, "section must be between 0 and 9999")
			return
		}
		var in studyHighlightsInput
		if !decodeStudyStateBody(w, r, &in) {
			return
		}
		if in.Items == nil {
			writeError(w, http.StatusBadRequest, "items is required")
			return
		}
		items := *in.Items
		if len(items) > studyStateMaxItems {
			writeError(w, http.StatusBadRequest, "too many items (max 400)")
			return
		}
		for _, it := range items {
			if msg := validateHighlightItem(it); msg != "" {
				writeError(w, http.StatusBadRequest, msg)
				return
			}
		}
		if len(items) == 0 {
			if _, err := pool.Exec(r.Context(), `
				DELETE FROM user_lesson_highlights
				WHERE user_id = $1 AND lesson_id = $2 AND section = $3`, userID, lessonID, section); err != nil {
				writeError(w, http.StatusInternalServerError, "clear highlights")
				return
			}
			writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
			return
		}
		// Grava só os campos validados (descarta qualquer campo extra do cliente).
		payload, err := json.Marshal(items)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "encode highlights")
			return
		}
		if _, err := pool.Exec(r.Context(), `
			INSERT INTO user_lesson_highlights (user_id, lesson_id, section, items, updated_at)
			VALUES ($1, $2, $3, $4::jsonb, now())
			ON CONFLICT (user_id, lesson_id, section) DO UPDATE
			SET items = EXCLUDED.items, updated_at = now()`,
			userID, lessonID, section, payload); err != nil {
			writeError(w, http.StatusInternalServerError, "save highlights")
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	}
}
