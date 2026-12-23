package httpserver

import (
	"context"
	"net/http"
	"testing"

	"github.com/go-chi/chi/v5"
)

func withLazyThreshold(t *testing.T, value int) {
	t.Helper()
	old := lazyCourseQuestionThreshold
	lazyCourseQuestionThreshold = value
	t.Cleanup(func() { lazyCourseQuestionThreshold = old })
}

// Curso comum (abaixo do limite): resposta igual à de sempre, sem marca "lazy".
func TestCourseStudyNormalCourseIsNotLazy(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	code, out := doAuthedJSONAs(t, courseStudyRouter(pool), fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get course: %d", code)
	}
	if _, has := out["lazy"]; has {
		t.Fatalf("curso comum não deveria ser lazy: %v", out["lazy"])
	}
	lessons := out["subjects"].([]any)[0].(map[string]any)["lessons"].([]any)
	if q := lessons[0].(map[string]any)["questions"].([]any); len(q) != 1 {
		t.Fatalf("curso comum deveria trazer as questões, veio %d", len(q))
	}
}

// Curso grande: só o índice (aulas, contagens e conclusão), sem teoria nem questões.
func TestCourseStudyLazyOutline(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO user_lesson_progress (user_id, lesson_id) VALUES ($1, $2)`, fx.userID, fx.lessonID); err != nil {
		t.Fatalf("seed progress: %v", err)
	}
	withLazyThreshold(t, 0)
	code, out := doAuthedJSONAs(t, courseStudyRouter(pool), fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get course: %d (%v)", code, out)
	}
	if out["lazy"] != true {
		t.Fatalf("esperava lazy=true, veio %v", out["lazy"])
	}
	lesson := out["subjects"].([]any)[0].(map[string]any)["lessons"].([]any)[0].(map[string]any)
	if lesson["id"] != fx.lessonID.String() || lesson["title"] != "Aula teste" {
		t.Fatalf("aula errada no índice: %v", lesson)
	}
	if lesson["content_markdown"] != "" {
		t.Fatalf("o índice não deve trazer a teoria: %q", lesson["content_markdown"])
	}
	if q := lesson["questions"].([]any); len(q) != 0 {
		t.Fatalf("o índice não deve trazer questões, vieram %d", len(q))
	}
	if lesson["question_count"] != 1.0 || lesson["answered_count"] != 1.0 || lesson["completed"] != true {
		t.Fatalf("contagens/conclusão erradas: %v", lesson)
	}
}

// Uma aula isolada: teoria, questões, alternativas e a resposta já dada.
func TestLessonDetailReturnsOneLesson(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}
	r := chi.NewRouter()
	r.Mount("/", courseStudyRouter(pool))
	path := "/" + fx.courseID.String() + "/lessons/" + fx.lessonID.String()
	code, out := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusOK {
		t.Fatalf("get lesson: %d (%v)", code, out)
	}
	if out["content_markdown"] != "conteúdo" || out["id"] != fx.lessonID.String() {
		t.Fatalf("aula errada: %v", out)
	}
	qs := out["questions"].([]any)
	if len(qs) != 1 {
		t.Fatalf("esperava 1 questão, vieram %d", len(qs))
	}
	q := qs[0].(map[string]any)
	if opts := q["options"].([]any); len(opts) != 2 {
		t.Fatalf("esperava 2 alternativas, vieram %d", len(opts))
	}
	// A chave estável vai junto: o site liga o marcador [[questao:<chave>]] da aula a esta questão.
	if _, err := pool.Exec(ctx, `UPDATE questions SET external_key = 'teste:chave:1' WHERE id = $1`, fx.questionID); err != nil {
		t.Fatalf("seed key: %v", err)
	}
	if _, again := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, path, nil); again["questions"].([]any)[0].(map[string]any)["key"] != "teste:chave:1" {
		t.Fatalf("a chave estável não veio na questão: %v", again["questions"])
	}
	answer, _ := q["answer"].(map[string]any)
	if answer == nil || answer["correct"] != true || answer["selected_position"] != 1.0 {
		t.Fatalf("resposta não reidratada: %v", q["answer"])
	}
	if out["question_count"] != 1.0 || out["answered_count"] != 1.0 {
		t.Fatalf("contagens da aula erradas: %v", out)
	}
}

// Sem acesso ao módulo, ou aula de outro curso: 404, sem vazar conteúdo.
func TestLessonDetailRespectsAccess(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	r := chi.NewRouter()
	r.Mount("/", courseStudyRouter(pool))
	path := "/" + fx.courseID.String() + "/lessons/" + fx.lessonID.String()
	if code, _ := doAuthedJSONAs(t, r, "uid-sem-acesso", http.MethodGet, path, nil); code != http.StatusNotFound {
		t.Fatalf("sem acesso ao módulo: esperava 404, veio %d", code)
	}
	bad := "/" + fx.courseID.String() + "/lessons/00000000-0000-0000-0000-000000000000"
	if code, _ := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, bad, nil); code != http.StatusNotFound {
		t.Fatalf("aula inexistente: esperava 404, veio %d", code)
	}
	if code, _ := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String()+"/lessons/nao-e-uuid", nil); code != http.StatusBadRequest {
		t.Fatalf("id inválido: esperava 400, veio %d", code)
	}
}
