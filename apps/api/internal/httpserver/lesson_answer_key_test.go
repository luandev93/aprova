package httpserver

import (
	"context"
	"net/http"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
)

func TestLessonAnswerKey(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	r := chi.NewRouter()
	registerLessonAnswerKeyRoute(r, pool)
	path := "/" + fx.courseID.String() + "/lessons/" + fx.lessonID.String() + "/answer-key"

	if _, err := pool.Exec(ctx, `UPDATE questions SET external_key = $2 WHERE id = $1`, fx.questionID, "ak:test:1"); err != nil {
		t.Fatalf("seed key: %v", err)
	}
	// 2ª questão em OUTRA aula do mesmo curso, e 3ª inativa na mesma aula.
	var lesson2, q2, q3 string
	if err := pool.QueryRow(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1,'Aula 2','x',2) RETURNING id`, fx.subjectID).Scan(&lesson2); err != nil {
		t.Fatalf("lesson2: %v", err)
	}
	if err := pool.QueryRow(ctx, `INSERT INTO questions (subject_id, statement, explanation, external_key) VALUES ($1,'Outra aula?','Comentário da outra aula.','ak:test:2') RETURNING id`, fx.subjectID).Scan(&q2); err != nil {
		t.Fatalf("q2: %v", err)
	}
	if err := pool.QueryRow(ctx, `INSERT INTO questions (subject_id, statement, explanation, external_key, is_active) VALUES ($1,'Inativa?','Comentário da inativa.','ak:test:3', false) RETURNING id`, fx.subjectID).Scan(&q3); err != nil {
		t.Fatalf("q3: %v", err)
	}
	for _, q := range []string{q2, q3} {
		if _, err := pool.Exec(ctx, `INSERT INTO question_options (question_id, body, position, is_correct) VALUES ($1,'A',1,false),($1,'B',2,true)`, q); err != nil {
			t.Fatalf("options: %v", err)
		}
	}
	if _, err := pool.Exec(ctx, `INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1,$2,1)`, lesson2, q2); err != nil {
		t.Fatalf("link q2: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1,$2,2)`, fx.lessonID, q3); err != nil {
		t.Fatalf("link q3: %v", err)
	}
	before := func() int {
		var n int
		pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id = $1`, fx.userID).Scan(&n)
		return n
	}
	attemptsBefore := before()

	code, out := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodPost, path, map[string]any{"keys": []string{"ak:test:1", "ak:test:2", "ak:test:3", "ak:desconhecida", "ak:test:1"}})
	if code != http.StatusOK {
		t.Fatalf("status %d: %v", code, out)
	}
	items := out["items"].([]any)
	if len(items) != 1 {
		t.Fatalf("esperava só a questão ativa desta aula, vieram %d: %v", len(items), items)
	}
	item := items[0].(map[string]any)
	if item["key"] != "ak:test:1" || item["correct_option_position"] != 1.0 || item["explanation"] != "Porque sim." {
		t.Fatalf("item errado: %v", item)
	}
	if before() != attemptsBefore {
		t.Fatalf("o gabarito não pode registrar tentativa")
	}

	for name, tc := range map[string]struct {
		body any
		want int
	}{
		"sem chaves":        {map[string]any{"keys": []string{}}, http.StatusBadRequest},
		"corpo inválido":    {"não é objeto", http.StatusBadRequest},
		"chave vazia":       {map[string]any{"keys": []string{""}}, http.StatusBadRequest},
		"chave longa demais": {map[string]any{"keys": []string{strings.Repeat("k", 161)}}, http.StatusBadRequest},
		"chaves demais":     {map[string]any{"keys": make([]string, 601)}, http.StatusBadRequest},
	} {
		code, _ := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodPost, path, tc.body)
		if code != tc.want {
			t.Fatalf("%s: esperava %d, veio %d", name, tc.want, code)
		}
	}

	// Sem acesso ao módulo e aula de outro curso: 404.
	other, _ := seedStudyStateUser(t, pool, nil)
	if code, _ := doAuthedJSONAs(t, r, other, http.MethodPost, path, map[string]any{"keys": []string{"ak:test:1"}}); code != http.StatusNotFound {
		t.Fatalf("sem acesso: esperava 404, veio %d", code)
	}
	mod := studyStateModuleOf(t, pool, fx.courseID)
	_, otherLesson := seedStudyStateOtherCourse(t, pool, mod)
	if code, _ := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodPost, "/"+fx.courseID.String()+"/lessons/"+otherLesson.String()+"/answer-key", map[string]any{"keys": []string{"ak:test:1"}}); code != http.StatusNotFound {
		t.Fatalf("aula de outro curso: esperava 404, veio %d", code)
	}
}
