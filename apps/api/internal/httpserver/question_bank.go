package httpserver

import (
	"context"
	"errors"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

// Banco de questões: lista paginada e filtrável de todas as questões ativas de
// um curso, para o aluno resolver fora da aula. Regras iguais às da aula
// (course_study.go / course_study_lazy.go): acesso pelo módulo ativo do curso
// publicado, só questões ativas ligadas a aulas do curso, e o gabarito e a
// explicação só saem para quem já respondeu aquela questão.

const (
	questionBankDefaultLimit = 20
	questionBankMaxLimit     = 50
	questionBankMaxSearch    = 100
	questionBankMaxBoard     = 100
	questionBankMaxBoards    = 60
)

type questionBankItem struct {
	ID        uuid.UUID             `json:"id"`
	Key       string                `json:"key,omitempty"`
	Statement string                `json:"statement"`
	Options   []studyQuestionOption `json:"options"`
	Source    *studyQuestionSource  `json:"source"`
	Answer    *studyAnswerResponse  `json:"answer"`
	Subject   questionBankSubject   `json:"subject"`
	Lesson    questionBankLesson    `json:"lesson"`
}

type questionBankSubject struct {
	ID    uuid.UUID `json:"id"`
	Title string    `json:"title"`
}

type questionBankLesson struct {
	ID       uuid.UUID `json:"id"`
	Title    string    `json:"title"`
	Position int32     `json:"position"`
}

type questionBankBoardFacet struct {
	Name  string `json:"name"`
	Count int    `json:"count"`
}

type questionBankYearFacet struct {
	Year  int32 `json:"year"`
	Count int   `json:"count"`
}

type questionBankFacets struct {
	Boards []questionBankBoardFacet `json:"boards"`
	Years  []questionBankYearFacet  `json:"years"`
}

type questionBankResponse struct {
	Total  int                `json:"total"`
	Items  []questionBankItem `json:"items"`
	Facets questionBankFacets `json:"facets"`
}

// questionBankFilter são os parâmetros já validados da consulta.
type questionBankFilter struct {
	subject *uuid.UUID
	lesson  *uuid.UUID
	board   string
	year    *int32
	status  string
	search  string
	limit   int
	offset  int
}

// questionBankAnsweredIDs: ids de questões com tentativa válida do aluno ($2).
// Mesma regra da aula: tentativa anterior a uma troca de gabarito não conta.
const questionBankAnsweredIDs = `SELECT a.question_id FROM user_question_attempts a
			JOIN questions qk ON qk.id = a.question_id
			WHERE a.user_id = $2 AND (qk.answer_key_changed_at IS NULL OR a.answered_at > qk.answer_key_changed_at)`

func registerQuestionBankRoutes(r chi.Router, pool *pgxpool.Pool) {
	r.Get("/{courseID}/question-bank", questionBankHandler(pool))
}

// escapeLikePattern escapa \ % _ para uso em ILIKE ... ESCAPE '\'.
func escapeLikePattern(s string) string {
	return strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(s)
}

func parseQuestionBankFilter(r *http.Request) (questionBankFilter, string) {
	q := r.URL.Query()
	f := questionBankFilter{status: "all", limit: questionBankDefaultLimit}

	parseUUID := func(name string) (*uuid.UUID, string) {
		raw := strings.TrimSpace(q.Get(name))
		if raw == "" {
			return nil, ""
		}
		id, err := uuid.Parse(raw)
		if err != nil {
			return nil, "invalid " + name
		}
		return &id, ""
	}
	var msg string
	if f.subject, msg = parseUUID("subject"); msg != "" {
		return f, msg
	}
	if f.lesson, msg = parseUUID("lesson"); msg != "" {
		return f, msg
	}

	f.board = strings.TrimSpace(q.Get("board"))
	if len([]rune(f.board)) > questionBankMaxBoard {
		return f, "board too long"
	}

	if raw := strings.TrimSpace(q.Get("year")); raw != "" {
		y, err := strconv.ParseInt(raw, 10, 32)
		if err != nil || y < 0 {
			return f, "invalid year"
		}
		year := int32(y)
		f.year = &year
	}

	if raw := strings.TrimSpace(q.Get("status")); raw != "" {
		switch raw {
		case "all", "unanswered", "answered", "correct", "wrong":
			f.status = raw
		default:
			return f, "invalid status"
		}
	}

	f.search = strings.TrimSpace(q.Get("q"))
	if len([]rune(f.search)) > questionBankMaxSearch {
		return f, "q too long (max 100 characters)"
	}

	if raw := strings.TrimSpace(q.Get("limit")); raw != "" {
		n, err := strconv.Atoi(raw)
		if err != nil || n < 1 || n > questionBankMaxLimit {
			return f, "limit must be between 1 and 50"
		}
		f.limit = n
	}
	if raw := strings.TrimSpace(q.Get("offset")); raw != "" {
		n, err := strconv.Atoi(raw)
		if err != nil || n < 0 {
			return f, "offset must be a non-negative integer"
		}
		f.offset = n
	}
	return f, ""
}

// questionBankAccess devolve o id interno do aluno se ele tem acesso (módulo
// ativo do curso publicado) — mesma consulta de GET /{courseID}.
func questionBankAccess(ctx context.Context, pool *pgxpool.Pool, uid string, courseID uuid.UUID) (uuid.UUID, error) {
	var userID uuid.UUID
	err := pool.QueryRow(ctx, `
		SELECT u.id FROM courses c
		JOIN modules m ON m.id = c.module_id AND m.is_active = true
		JOIN user_modules um ON um.module_id = m.id
		JOIN users u ON u.id = um.user_id AND u.firebase_uid = $2
		WHERE c.id = $1 AND c.is_published = true
		LIMIT 1`, courseID, uid).Scan(&userID)
	return userID, err
}

// questionBankBase monta FROM/WHERE compartilhados por COUNT e página.
// $1 = curso, $2 = aluno; demais parâmetros são acrescentados em args.
func questionBankBase(f questionBankFilter, courseID, userID uuid.UUID) (from, where string, args []any) {
	args = []any{courseID, userID}
	add := func(v any) string {
		args = append(args, v)
		return "$" + strconv.Itoa(len(args))
	}
	// lesson_questions.question_id é UNIQUE: cada questão liga a uma única aula,
	// então não há duplicatas entre aulas do curso.
	from = `
		FROM lesson_questions lq
		JOIN lessons l ON l.id = lq.lesson_id
		JOIN subjects s ON s.id = l.subject_id AND s.course_id = $1
		JOIN questions q ON q.id = lq.question_id AND q.is_active = true AND $2::uuid IS NOT NULL`
	// A fonte só entra na consulta de contagem/ordenação quando algum filtro a
	// usa; os dados de exibição vêm na consulta externa, só para a página.
	if f.board != "" || f.year != nil {
		from += `
		JOIN question_sources qsrc ON qsrc.id = q.source_id`
	}
	conds := []string{}
	if f.subject != nil {
		conds = append(conds, "s.id = "+add(*f.subject))
	}
	if f.lesson != nil {
		conds = append(conds, "l.id = "+add(*f.lesson))
	}
	if f.board != "" {
		conds = append(conds, "lower(btrim(qsrc.board)) = lower("+add(f.board)+")")
	}
	if f.year != nil {
		conds = append(conds, "qsrc.exam_year = "+add(*f.year))
	}
	if f.search != "" {
		conds = append(conds, `q.statement ILIKE `+add("%"+escapeLikePattern(f.search)+"%")+` ESCAPE '\'`)
	}
	switch f.status {
	case "unanswered":
		// Subconsulta não correlacionada → "hashed SubPlan": o conjunto de
		// questões do aluno é montado uma vez e cada questão só consulta o hash.
		// (Um NOT EXISTS correlacionado deixava o planner escolher um nested
		// loop com ~10 milhões de comparações para alunos recém-criados, cujas
		// estatísticas ainda não existem.)
		conds = append(conds, "q.id NOT IN ("+questionBankAnsweredIDs+")")
	case "answered":
		conds = append(conds, "q.id IN ("+questionBankAnsweredIDs+")")
	case "correct", "wrong":
		want := f.status == "correct"
		// Última tentativa válida por questão, só do aluno (conjunto pequeno,
		// que conduz o join em vez de uma sondagem por questão do curso). A
		// regra de validade é a da aula: tentativas anteriores a uma troca de
		// gabarito não contam.
		from += `
		JOIN (
			SELECT DISTINCT ON (a.question_id) a.question_id, a.is_correct
			FROM user_question_attempts a
			JOIN questions qk ON qk.id = a.question_id
			WHERE a.user_id = $2 AND (qk.answer_key_changed_at IS NULL OR a.answered_at > qk.answer_key_changed_at)
			ORDER BY a.question_id, a.answered_at DESC
		) flt ON flt.question_id = q.id`
		conds = append(conds, "flt.is_correct = "+add(want))
	}
	if len(conds) > 0 {
		where = "\n\t\tWHERE " + strings.Join(conds, "\n\t\t  AND ")
	}
	return from, where, args
}

func questionBankHandler(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "private, no-store")
		courseID, err := uuid.Parse(chi.URLParam(r, "courseID"))
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid course id")
			return
		}
		user, ok := auth.UserFromContext(r.Context())
		if !ok {
			writeError(w, http.StatusUnauthorized, "unauthenticated")
			return
		}
		f, msg := parseQuestionBankFilter(r)
		if msg != "" {
			writeError(w, http.StatusBadRequest, msg)
			return
		}
		ctx := r.Context()
		userID, err := questionBankAccess(ctx, pool, user.UID, courseID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(w, http.StatusNotFound, "course not found")
				return
			}
			writeError(w, http.StatusInternalServerError, "check course access")
			return
		}

		out := questionBankResponse{Items: []questionBankItem{}, Facets: questionBankFacets{Boards: []questionBankBoardFacet{}, Years: []questionBankYearFacet{}}}
		from, where, args := questionBankBase(f, courseID, userID)

		// As facetas são do curso inteiro (iguais para todos os alunos): vêm do
		// cache em memória quando frescas; senão rodam em paralelo com a página.
		facetsDone := make(chan error, 1)
		if cached, ok := questionBankFacetsCache.get(courseID); ok {
			out.Facets = cached
			facetsDone <- nil
		} else {
			go func() {
				fc, err := questionBankFacetsFor(ctx, pool, courseID)
				if err == nil {
					out.Facets = fc
					questionBankFacetsCache.put(courseID, fc)
				}
				facetsDone <- err
			}()
		}

		items, total, err := questionBankPage(ctx, pool, f, from, where, args)
		if err == nil && len(items) == 0 && f.offset > 0 {
			// Página além do fim: o total não veio junto das linhas.
			err = pool.QueryRow(ctx, "SELECT COUNT(*)"+from+where, args...).Scan(&total)
		}
		facetsErr := <-facetsDone
		if err != nil {
			writeError(w, http.StatusInternalServerError, "list questions")
			return
		}
		if facetsErr != nil {
			writeError(w, http.StatusInternalServerError, "list facets")
			return
		}
		out.Items, out.Total = items, total
		writeJSON(w, http.StatusOK, out)
	}
}

// questionBankPage busca a página (sem alternativas) e depois as alternativas
// só dos ids da página. Gabarito/explicação são resolvidos apenas para as
// questões da página e só quando há tentativa válida do aluno.
func questionBankPage(ctx context.Context, pool *pgxpool.Pool, f questionBankFilter, from, where string, args []any) ([]questionBankItem, int, error) {
	limitP := "$" + strconv.Itoa(len(args)+1)
	offsetP := "$" + strconv.Itoa(len(args)+2)
	pageArgs := append(append([]any{}, args...), f.limit, f.offset)
	query := `
		WITH page AS (
			SELECT q.id, s.id AS subject_id, s.position AS subject_position,
			       l.id AS lesson_id, l.position AS lesson_position, lq.position AS lq_position,
			       COUNT(*) OVER () AS total` + from + where + `
			ORDER BY s.position, s.id, l.position, l.id, lq.position, q.id
			LIMIT ` + limitP + ` OFFSET ` + offsetP + `
		)
		SELECT p.total, qx.id, qx.external_key, qx.statement,
		       qsrc.source_type, qsrc.board, qsrc.organization, qsrc.exam_year, qsrc.question_ref,
		       sx.id, sx.title, lx.id, lx.title, lx.position,
		       att.selected_position, att.is_correct,
		       CASE WHEN att.selected_position IS NOT NULL THEN
		            (SELECT o.position FROM question_options o WHERE o.question_id = qx.id AND o.is_correct = true ORDER BY o.position LIMIT 1)
		       END,
		       CASE WHEN att.selected_position IS NOT NULL THEN qx.explanation END
		FROM page p
		JOIN questions qx ON qx.id = p.id
		JOIN subjects sx ON sx.id = p.subject_id
		JOIN lessons lx ON lx.id = p.lesson_id
		LEFT JOIN question_sources qsrc ON qsrc.id = qx.source_id
		LEFT JOIN LATERAL (
			SELECT a.selected_position, a.is_correct FROM user_question_attempts a
			WHERE a.user_id = $2 AND a.question_id = qx.id
			  AND (qx.answer_key_changed_at IS NULL OR a.answered_at > qx.answer_key_changed_at)
			ORDER BY a.answered_at DESC LIMIT 1
		) att ON true
		ORDER BY p.subject_position, p.subject_id, p.lesson_position, p.lesson_id, p.lq_position, p.id`
	rows, err := pool.Query(ctx, query, pageArgs...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	items := []questionBankItem{}
	total := 0
	index := map[uuid.UUID]int{}
	ids := []uuid.UUID{}
	for rows.Next() {
		var it questionBankItem
		var key, sourceType, board, org, ref *string
		var year, selected, correctPos *int32
		var isCorrect *bool
		var explanation *string
		if err := rows.Scan(&total, &it.ID, &key, &it.Statement,
			&sourceType, &board, &org, &year, &ref,
			&it.Subject.ID, &it.Subject.Title, &it.Lesson.ID, &it.Lesson.Title, &it.Lesson.Position,
			&selected, &isCorrect, &correctPos, &explanation); err != nil {
			return nil, 0, err
		}
		if key != nil {
			it.Key = *key
		}
		if sourceType != nil {
			it.Source = &studyQuestionSource{Type: *sourceType, Board: board, Organization: org, Year: year, Ref: ref}
		}
		if selected != nil && correctPos != nil {
			ans := &studyAnswerResponse{Correct: isCorrect != nil && *isCorrect, SelectedPosition: *selected, CorrectOptionPosition: *correctPos}
			if explanation != nil {
				ans.Explanation = *explanation
			}
			it.Answer = ans
		}
		it.Options = []studyQuestionOption{}
		index[it.ID] = len(items)
		ids = append(ids, it.ID)
		items = append(items, it)
	}
	if err := rows.Err(); err != nil {
		return nil, 0, err
	}
	rows.Close()
	if len(ids) == 0 {
		return items, total, nil
	}

	optRows, err := pool.Query(ctx, `
		SELECT question_id, id, body, position FROM question_options
		WHERE question_id = ANY($1) ORDER BY question_id, position, id`, ids)
	if err != nil {
		return nil, 0, err
	}
	defer optRows.Close()
	for optRows.Next() {
		var qid uuid.UUID
		var opt studyQuestionOption
		if err := optRows.Scan(&qid, &opt.ID, &opt.Body, &opt.Position); err != nil {
			return nil, 0, err
		}
		if i, ok := index[qid]; ok {
			items[i].Options = append(items[i].Options, opt)
		}
	}
	return items, total, optRows.Err()
}

// questionBankFacetsTTL: validade das facetas em memória (0 desliga o cache).
// Elas dependem só do conteúdo do curso, que muda apenas em importações.
var questionBankFacetsTTL = 5 * time.Minute

type questionBankFacetsEntry struct {
	facets  questionBankFacets
	expires time.Time
}

type questionBankFacetsStore struct {
	mu sync.Mutex
	m  map[uuid.UUID]questionBankFacetsEntry
}

var questionBankFacetsCache = &questionBankFacetsStore{m: map[uuid.UUID]questionBankFacetsEntry{}}

func (c *questionBankFacetsStore) get(id uuid.UUID) (questionBankFacets, bool) {
	if questionBankFacetsTTL <= 0 {
		return questionBankFacets{}, false
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	e, ok := c.m[id]
	if !ok || time.Now().After(e.expires) {
		return questionBankFacets{}, false
	}
	return e.facets, true
}

func (c *questionBankFacetsStore) put(id uuid.UUID, f questionBankFacets) {
	if questionBankFacetsTTL <= 0 {
		return
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.m[id] = questionBankFacetsEntry{facets: f, expires: time.Now().Add(questionBankFacetsTTL)}
}

// questionBankFacetsFor conta bancas e anos do curso inteiro (independente dos
// demais filtros), numa única passada. Bancas agrupam sem diferenciar
// maiúsculas; vazios/nulos ficam de fora.
func questionBankFacetsFor(ctx context.Context, pool *pgxpool.Pool, courseID uuid.UUID) (questionBankFacets, error) {
	out := questionBankFacets{Boards: []questionBankBoardFacet{}, Years: []questionBankYearFacet{}}
	rows, err := pool.Query(ctx, `
		SELECT MIN(btrim(qsrc.board)), lower(btrim(qsrc.board)), qsrc.exam_year, COUNT(*)::int
		FROM lesson_questions lq
		JOIN lessons l ON l.id = lq.lesson_id
		JOIN subjects s ON s.id = l.subject_id AND s.course_id = $1
		JOIN questions q ON q.id = lq.question_id AND q.is_active = true
		JOIN question_sources qsrc ON qsrc.id = q.source_id
		GROUP BY GROUPING SETS ((lower(btrim(qsrc.board))), (qsrc.exam_year))`, courseID)
	if err != nil {
		return out, err
	}
	defer rows.Close()
	for rows.Next() {
		var name, lowered *string
		var year *int32
		var n int
		if err := rows.Scan(&name, &lowered, &year, &n); err != nil {
			return out, err
		}
		switch {
		case lowered != nil && name != nil && *lowered != "":
			out.Boards = append(out.Boards, questionBankBoardFacet{Name: *name, Count: n})
		case year != nil:
			out.Years = append(out.Years, questionBankYearFacet{Year: *year, Count: n})
		}
	}
	if err := rows.Err(); err != nil {
		return out, err
	}
	sort.Slice(out.Boards, func(i, j int) bool {
		if out.Boards[i].Count != out.Boards[j].Count {
			return out.Boards[i].Count > out.Boards[j].Count
		}
		return out.Boards[i].Name < out.Boards[j].Name
	})
	if len(out.Boards) > questionBankMaxBoards {
		out.Boards = out.Boards[:questionBankMaxBoards]
	}
	sort.Slice(out.Years, func(i, j int) bool { return out.Years[i].Year > out.Years[j].Year })
	return out, nil
}
