package httpserver

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

func studyStateRouter(pool *pgxpool.Pool) http.Handler {
	r := chi.NewRouter()
	registerStudyStateRoutes(r, pool)
	return r
}

// seedStudyStateUser cria um aluno; se moduleID for não nulo, concede o módulo.
func seedStudyStateUser(t *testing.T, pool *pgxpool.Pool, moduleID *uuid.UUID) (uid string, id uuid.UUID) {
	t.Helper()
	ctx := context.Background()
	suffix := uuid.NewString()
	uid = "ss-uid-" + suffix
	if err := pool.QueryRow(ctx, `INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		uid, "ss-"+suffix+"@example.com").Scan(&id); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, id) })
	if moduleID != nil {
		if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, id, *moduleID); err != nil {
			t.Fatalf("grant module: %v", err)
		}
	}
	return uid, id
}

func studyStateModuleOf(t *testing.T, pool *pgxpool.Pool, courseID uuid.UUID) uuid.UUID {
	t.Helper()
	var m uuid.UUID
	if err := pool.QueryRow(context.Background(), `SELECT module_id FROM courses WHERE id = $1`, courseID).Scan(&m); err != nil {
		t.Fatalf("module of course: %v", err)
	}
	return m
}

// seedStudyStateOtherCourse cria outro curso publicado, no mesmo módulo, com uma aula.
func seedStudyStateOtherCourse(t *testing.T, pool *pgxpool.Pool, moduleID uuid.UUID) (courseID, lessonID uuid.UUID) {
	t.Helper()
	ctx := context.Background()
	suffix := uuid.NewString()
	if err := pool.QueryRow(ctx, `INSERT INTO courses (title, slug, is_published, module_id) VALUES ($1, $2, true, $3) RETURNING id`,
		"Outro curso estado", "ss-course-"+suffix, moduleID).Scan(&courseID); err != nil {
		t.Fatalf("seed course: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE id = $1`, courseID) })
	var subjectID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO subjects (course_id, title, position) VALUES ($1, 'D', 1) RETURNING id`, courseID).Scan(&subjectID); err != nil {
		t.Fatalf("seed subject: %v", err)
	}
	if err := pool.QueryRow(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, 'A', 'x', 1) RETURNING id`, subjectID).Scan(&lessonID); err != nil {
		t.Fatalf("seed lesson: %v", err)
	}
	return courseID, lessonID
}

func ssItem(id, color, quote string, start int) map[string]any {
	return map[string]any{"id": id, "color": color, "quote": quote, "prefix": "pre", "suffix": "suf", "start": start}
}

func ssPaths(courseID, lessonID uuid.UUID) (state, highlights, reading string) {
	base := "/" + courseID.String()
	return base + "/study-state",
		base + "/lessons/" + lessonID.String() + "/highlights",
		base + "/lessons/" + lessonID.String() + "/reading"
}

func ssRaw(h http.Handler, uid, method, path string, body []byte) (int, string) {
	req := httptest.NewRequest(method, path, bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	if uid != "" {
		req = req.WithContext(auth.WithUser(req.Context(), auth.User{UID: uid, Email: uid + "@example.com"}))
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec.Code, rec.Body.String()
}

func TestStudyStateReadingRoundTrip(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	h := studyStateRouter(pool)
	statePath, _, readingPath := ssPaths(fx.courseID, fx.lessonID)

	code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, statePath, nil)
	if code != http.StatusOK {
		t.Fatalf("get empty: %d %v", code, out)
	}
	if r, ok := out["reading"].(map[string]any); !ok || len(r) != 0 {
		t.Fatalf("esperava reading {}, veio %v", out)
	}

	code, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, map[string]any{"section": 3, "total": 26, "read": []int{0, 1, 2}})
	if code != http.StatusOK || out["ok"] != true {
		t.Fatalf("put reading: %d %v", code, out)
	}
	code, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, statePath, nil)
	if code != http.StatusOK {
		t.Fatalf("get: %d", code)
	}
	entry := out["reading"].(map[string]any)[fx.lessonID.String()].(map[string]any)
	if entry["section"] != float64(3) || entry["total"] != float64(26) {
		t.Fatalf("entrada errada: %v", entry)
	}
	if read := entry["read"].([]any); len(read) != 3 || read[2] != float64(2) {
		t.Fatalf("read errado: %v", entry["read"])
	}
	if s, _ := entry["updated_at"].(string); !strings.Contains(s, "T") {
		t.Fatalf("updated_at não é RFC3339: %v", entry["updated_at"])
	}

	// upsert sobrescreve
	code, _ = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, map[string]any{"section": 5, "total": 30, "read": []int{}})
	if code != http.StatusOK {
		t.Fatalf("put 2: %d", code)
	}
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, statePath, nil)
	entry = out["reading"].(map[string]any)[fx.lessonID.String()].(map[string]any)
	if entry["section"] != float64(5) || entry["total"] != float64(30) || len(entry["read"].([]any)) != 0 {
		t.Fatalf("upsert não sobrescreveu: %v", entry)
	}
	var rows int
	pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM user_lesson_reading WHERE user_id = $1`, fx.userID).Scan(&rows)
	if rows != 1 {
		t.Fatalf("esperava 1 linha, há %d", rows)
	}
	// nunca marca a aula como concluída
	pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM user_lesson_progress WHERE user_id = $1`, fx.userID).Scan(&rows)
	if rows != 0 {
		t.Fatalf("PUT reading não pode concluir a aula")
	}
}

func TestStudyStateHighlightsRoundTrip(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	h := studyStateRouter(pool)
	_, hlPath, _ := ssPaths(fx.courseID, fx.lessonID)

	code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil)
	if code != http.StatusOK {
		t.Fatalf("get empty: %d", code)
	}
	if s, ok := out["sections"].(map[string]any); !ok || len(s) != 0 {
		t.Fatalf("esperava sections {}, veio %v", out)
	}

	body := map[string]any{"items": []any{ssItem("a", "yellow", "texto um", 10), ssItem("b", "pink", "áéí ção", 40)}}
	if code, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/3", body); code != http.StatusOK || out["ok"] != true {
		t.Fatalf("put 3: %d %v", code, out)
	}
	if code, _ = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/0", map[string]any{"items": []any{ssItem("c", "green", "outro", 0)}}); code != http.StatusOK {
		t.Fatalf("put 0: %d", code)
	}
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil)
	sections := out["sections"].(map[string]any)
	if len(sections) != 2 {
		t.Fatalf("esperava 2 seções, veio %v", sections)
	}
	s3 := sections["3"].([]any)
	if len(s3) != 2 {
		t.Fatalf("seção 3: %v", s3)
	}
	first := s3[0].(map[string]any)
	if first["id"] != "a" || first["color"] != "yellow" || first["quote"] != "texto um" || first["prefix"] != "pre" || first["suffix"] != "suf" || first["start"] != float64(10) {
		t.Fatalf("item errado: %v", first)
	}
	if s3[1].(map[string]any)["quote"] != "áéí ção" {
		t.Fatalf("unicode não preservado: %v", s3[1])
	}

	// upsert sobrescreve só a seção
	if code, _ = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/3", map[string]any{"items": []any{ssItem("z", "green", "novo", 1)}}); code != http.StatusOK {
		t.Fatalf("overwrite: %d", code)
	}
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil)
	sections = out["sections"].(map[string]any)
	if got := sections["3"].([]any); len(got) != 1 || got[0].(map[string]any)["id"] != "z" {
		t.Fatalf("seção 3 não foi sobrescrita: %v", got)
	}
	if len(sections["0"].([]any)) != 1 {
		t.Fatalf("seção 0 não deveria mudar: %v", sections["0"])
	}

	// lista vazia apaga a linha
	if code, _ = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/3", map[string]any{"items": []any{}}); code != http.StatusOK {
		t.Fatalf("clear: %d", code)
	}
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil)
	sections = out["sections"].(map[string]any)
	if _, has := sections["3"]; has || len(sections) != 1 {
		t.Fatalf("seção 3 deveria ter sumido: %v", sections)
	}
	var rows int
	pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM user_lesson_highlights WHERE user_id = $1 AND section = 3`, fx.userID).Scan(&rows)
	if rows != 0 {
		t.Fatalf("linha da seção 3 deveria ter sido apagada")
	}
	// apagar o que não existe também é 200
	if code, _ = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/77", map[string]any{"items": []any{}}); code != http.StatusOK {
		t.Fatalf("clear inexistente: %d", code)
	}
}

func TestStudyStateIsolationBetweenStudents(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	module := studyStateModuleOf(t, pool, fx.courseID)
	otherUID, _ := seedStudyStateUser(t, pool, &module)
	h := studyStateRouter(pool)
	statePath, hlPath, readingPath := ssPaths(fx.courseID, fx.lessonID)

	doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, map[string]any{"section": 1, "total": 4, "read": []int{0}})
	doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/1", map[string]any{"items": []any{ssItem("a", "yellow", "meu", 0)}})

	_, out := doAuthedJSONAs(t, h, otherUID, http.MethodGet, statePath, nil)
	if len(out["reading"].(map[string]any)) != 0 {
		t.Fatalf("outro aluno viu leitura alheia: %v", out)
	}
	_, out = doAuthedJSONAs(t, h, otherUID, http.MethodGet, hlPath, nil)
	if len(out["sections"].(map[string]any)) != 0 {
		t.Fatalf("outro aluno viu marcações alheias: %v", out)
	}

	// o outro aluno grava o dele sem afetar o primeiro
	doAuthedJSONAs(t, h, otherUID, http.MethodPut, readingPath, map[string]any{"section": 2, "total": 9, "read": []int{}})
	doAuthedJSONAs(t, h, otherUID, http.MethodPut, hlPath+"/1", map[string]any{"items": []any{ssItem("b", "pink", "dele", 0)}})
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, statePath, nil)
	if e := out["reading"].(map[string]any)[fx.lessonID.String()].(map[string]any); e["section"] != float64(1) || e["total"] != float64(4) {
		t.Fatalf("leitura do primeiro mudou: %v", e)
	}
	_, out = doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil)
	if got := out["sections"].(map[string]any)["1"].([]any); got[0].(map[string]any)["quote"] != "meu" {
		t.Fatalf("marcação do primeiro mudou: %v", got)
	}
}

func TestStudyStateNoAccessIsNotFound(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	outsiderUID, _ := seedStudyStateUser(t, pool, nil)
	h := studyStateRouter(pool)
	statePath, hlPath, readingPath := ssPaths(fx.courseID, fx.lessonID)

	cases := []struct {
		method, path string
		body         any
	}{
		{http.MethodGet, statePath, nil},
		{http.MethodGet, hlPath, nil},
		{http.MethodPut, readingPath, map[string]any{"section": 0, "total": 1, "read": []int{}}},
		{http.MethodPut, hlPath + "/0", map[string]any{"items": []any{ssItem("a", "yellow", "q", 0)}}},
	}
	for _, c := range cases {
		code, out := doAuthedJSONAs(t, h, outsiderUID, c.method, c.path, c.body)
		if code != http.StatusNotFound {
			t.Fatalf("%s %s sem acesso: want 404, got %d %v", c.method, c.path, code, out)
		}
		if len(out) != 1 || out["error"] == nil {
			t.Fatalf("resposta 404 vazou algo: %v", out)
		}
	}
	// nada foi gravado
	var n int
	pool.QueryRow(context.Background(), `SELECT (SELECT COUNT(*) FROM user_lesson_reading WHERE lesson_id = $1) + (SELECT COUNT(*) FROM user_lesson_highlights WHERE lesson_id = $1)`, fx.lessonID).Scan(&n)
	if n != 0 {
		t.Fatalf("sem acesso não pode gravar (%d linhas)", n)
	}

	// usuário desconhecido (sem linha em users) também é 404
	if code, _ := doAuthedJSONAs(t, h, "ss-unknown-"+uuid.NewString(), http.MethodGet, statePath, nil); code != http.StatusNotFound {
		t.Fatalf("usuário desconhecido: want 404, got %d", code)
	}
	// curso não publicado → 404 para quem tem o módulo
	pool.Exec(context.Background(), `UPDATE courses SET is_published = false WHERE id = $1`, fx.courseID)
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, statePath, nil); code != http.StatusNotFound {
		t.Fatalf("curso não publicado: want 404, got %d", code)
	}
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, map[string]any{"section": 0, "total": 1, "read": []int{}}); code != http.StatusNotFound {
		t.Fatalf("PUT em curso não publicado: want 404, got %d", code)
	}
	pool.Exec(context.Background(), `UPDATE courses SET is_published = true WHERE id = $1`, fx.courseID)
	// módulo inativo → 404
	module := studyStateModuleOf(t, pool, fx.courseID)
	pool.Exec(context.Background(), `UPDATE modules SET is_active = false WHERE id = $1`, module)
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil); code != http.StatusNotFound {
		t.Fatalf("módulo inativo: want 404, got %d", code)
	}
}

func TestStudyStateLessonFromOtherCourseIsNotFound(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	module := studyStateModuleOf(t, pool, fx.courseID)
	otherCourse, otherLesson := seedStudyStateOtherCourse(t, pool, module)
	h := studyStateRouter(pool)

	// curso do fixture + aula do outro curso
	_, hlPath, readingPath := ssPaths(fx.courseID, otherLesson)
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath, nil); code != http.StatusNotFound {
		t.Fatalf("GET highlights aula de outro curso: %d", code)
	}
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, map[string]any{"section": 0, "total": 1, "read": []int{}}); code != http.StatusNotFound {
		t.Fatalf("PUT reading aula de outro curso: %d", code)
	}
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/0", map[string]any{"items": []any{ssItem("a", "yellow", "q", 0)}}); code != http.StatusNotFound {
		t.Fatalf("PUT highlights aula de outro curso: %d", code)
	}
	// aula inexistente
	_, hlPath2, _ := ssPaths(fx.courseID, uuid.New())
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, hlPath2, nil); code != http.StatusNotFound {
		t.Fatalf("aula inexistente: %d", code)
	}
	// o estado do curso só lista aulas do próprio curso
	_, _, rp := ssPaths(fx.courseID, fx.lessonID)
	doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, rp, map[string]any{"section": 0, "total": 2, "read": []int{}})
	sp, _, _ := ssPaths(otherCourse, otherLesson)
	_, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, sp, nil)
	if len(out["reading"].(map[string]any)) != 0 {
		t.Fatalf("estado de outro curso vazou: %v", out)
	}
	// ids inválidos → 400
	if code, _ := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodGet, "/not-a-uuid/study-state", nil); code != http.StatusBadRequest {
		t.Fatalf("course id inválido: %d", code)
	}
}

func TestStudyStateUnauthenticated(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	h := studyStateRouter(pool)
	statePath, hlPath, readingPath := ssPaths(fx.courseID, fx.lessonID)
	for _, c := range []struct{ method, path string }{
		{http.MethodGet, statePath}, {http.MethodGet, hlPath}, {http.MethodPut, readingPath}, {http.MethodPut, hlPath + "/0"},
	} {
		if code, _ := ssRaw(h, "", c.method, c.path, []byte(`{}`)); code != http.StatusUnauthorized {
			t.Fatalf("%s %s sem auth: want 401, got %d", c.method, c.path, code)
		}
	}
}

func TestStudyStateValidation(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	h := studyStateRouter(pool)
	_, hlPath, readingPath := ssPaths(fx.courseID, fx.lessonID)

	manyItems := func(n int) []any {
		items := make([]any, n)
		for i := range items {
			items[i] = ssItem(fmt.Sprintf("id%d", i), "yellow", "q", i)
		}
		return items
	}
	reading := func(section, total int, read []int) map[string]any {
		return map[string]any{"section": section, "total": total, "read": read}
	}
	item := func(mod func(map[string]any)) map[string]any {
		it := ssItem("a", "yellow", "q", 0)
		mod(it)
		return map[string]any{"items": []any{it}}
	}

	bad := []struct {
		name, path string
		body       any
	}{
		{"section negativa", readingPath, reading(-1, 5, []int{})},
		{"section > total-1", readingPath, reading(5, 5, []int{})},
		{"section > 9999", readingPath, reading(10000, 10000, []int{})},
		{"total zero", readingPath, reading(0, 0, []int{})},
		{"total > 10000", readingPath, reading(0, 10001, []int{})},
		{"read repetido", readingPath, reading(0, 5, []int{1, 1})},
		{"read fora do intervalo", readingPath, reading(0, 5, []int{5})},
		{"read negativo", readingPath, reading(0, 5, []int{-1})},
		{"read maior que total", readingPath, reading(0, 2, []int{0, 1, 0})},
		{"corpo inválido", readingPath, "texto"},
		{"color inválida", hlPath + "/0", item(func(m map[string]any) { m["color"] = "blue" })},
		{"color vazia", hlPath + "/0", item(func(m map[string]any) { m["color"] = "" })},
		{"quote vazia", hlPath + "/0", item(func(m map[string]any) { m["quote"] = "" })},
		{"quote longa", hlPath + "/0", item(func(m map[string]any) { m["quote"] = strings.Repeat("a", 1501) })},
		{"id vazio", hlPath + "/0", item(func(m map[string]any) { m["id"] = "" })},
		{"id longo", hlPath + "/0", item(func(m map[string]any) { m["id"] = strings.Repeat("a", 65) })},
		{"prefix longo", hlPath + "/0", item(func(m map[string]any) { m["prefix"] = strings.Repeat("a", 65) })},
		{"suffix longo", hlPath + "/0", item(func(m map[string]any) { m["suffix"] = strings.Repeat("a", 65) })},
		{"start negativo", hlPath + "/0", item(func(m map[string]any) { m["start"] = -1 })},
		{"mais de 400 itens", hlPath + "/0", map[string]any{"items": manyItems(401)}},
		{"sem items", hlPath + "/0", map[string]any{}},
		{"section de URL negativa", hlPath + "/-1", map[string]any{"items": []any{}}},
		{"section de URL > 9999", hlPath + "/10000", map[string]any{"items": []any{}}},
		{"section de URL não numérica", hlPath + "/abc", map[string]any{"items": []any{}}},
	}
	for _, c := range bad {
		code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, c.path, c.body)
		if code != http.StatusBadRequest || out["error"] == nil {
			t.Errorf("%s: want 400 com error, got %d %v", c.name, code, out)
		}
	}

	// limites aceitos
	if code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/9999", map[string]any{"items": manyItems(400)}); code != http.StatusOK {
		t.Errorf("400 itens deveria passar: %d %v", code, out)
	}
	okQuote := item(func(m map[string]any) {
		m["quote"] = strings.Repeat("ã", 1500)
		m["id"] = strings.Repeat("i", 64)
		m["prefix"] = strings.Repeat("p", 64)
	})
	if code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, hlPath+"/1", okQuote); code != http.StatusOK {
		t.Errorf("limites de tamanho deveriam passar: %d %v", code, out)
	}
	if code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, reading(9, 10, []int{0, 1, 2, 3, 4, 5, 6, 7, 8, 9})); code != http.StatusOK {
		t.Errorf("read com total itens deveria passar: %d %v", code, out)
	}
	if code, out := doAuthedJSONAs(t, h, fx.firebaseUID, http.MethodPut, readingPath, reading(0, 1, nil)); code != http.StatusOK {
		t.Errorf("read nulo deveria virar vazio: %d %v", code, out)
	}

	// body > 256 KB
	huge := []byte(`{"items":[{"id":"a","color":"yellow","quote":"` + strings.Repeat("a", 300<<10) + `","prefix":"","suffix":"","start":0}]}`)
	code, body := ssRaw(h, fx.firebaseUID, http.MethodPut, hlPath+"/2", huge)
	if code != http.StatusBadRequest || !strings.Contains(body, "error") {
		t.Errorf("body grande: want 400, got %d %.80s", code, body)
	}
	hugeReading, _ := json.Marshal(map[string]any{"section": 0, "total": 1, "read": []int{}, "junk": strings.Repeat("a", 300<<10)})
	if code, _ := ssRaw(h, fx.firebaseUID, http.MethodPut, readingPath, hugeReading); code != http.StatusBadRequest {
		t.Errorf("body grande em reading: want 400, got %d", code)
	}
	// nada inválido foi gravado na seção 0 e 2
	var n int
	pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM user_lesson_highlights WHERE user_id = $1 AND section IN (0, 2)`, fx.userID).Scan(&n)
	if n != 0 {
		t.Errorf("requisições inválidas gravaram %d linhas", n)
	}
}

func TestStudyStateCascadeOnUserDelete(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	module := studyStateModuleOf(t, pool, fx.courseID)
	uid, userID := seedStudyStateUser(t, pool, &module)
	h := studyStateRouter(pool)
	_, hlPath, readingPath := ssPaths(fx.courseID, fx.lessonID)

	doAuthedJSONAs(t, h, uid, http.MethodPut, readingPath, map[string]any{"section": 0, "total": 2, "read": []int{0}})
	doAuthedJSONAs(t, h, uid, http.MethodPut, hlPath+"/0", map[string]any{"items": []any{ssItem("a", "yellow", "q", 0)}})
	count := func() int {
		var n int
		pool.QueryRow(context.Background(), `SELECT (SELECT COUNT(*) FROM user_lesson_reading WHERE user_id = $1) + (SELECT COUNT(*) FROM user_lesson_highlights WHERE user_id = $1)`, userID).Scan(&n)
		return n
	}
	if n := count(); n != 2 {
		t.Fatalf("esperava 2 linhas antes de apagar, há %d", n)
	}
	if _, err := pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID); err != nil {
		t.Fatalf("delete user: %v", err)
	}
	if n := count(); n != 0 {
		t.Fatalf("estado deveria sumir com o aluno, restaram %d", n)
	}
}
