package httpserver

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/auth"
	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// mockExamFixture is a published course with 4 subjects (weighted 20/20/30/30,
// matching the ACS edital table) each carrying 5 questions, granted to a
// fresh test user via a fresh module.
type mockExamFixture struct {
	firebaseUID string
	userID      uuid.UUID
	courseID    uuid.UUID
	subjects    []mockExamFixtureSubject
}

type mockExamFixtureSubject struct {
	id         uuid.UUID
	weight     float64
	questionID []uuid.UUID // 5 questions, correct option always position 1
}

func seedMockExamFixture(t *testing.T, pool *pgxpool.Pool, admin http.Handler) mockExamFixture {
	t.Helper()
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("mock-exam-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("mock-exam-%d@example.com", pid),
	).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	var moduleID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO modules (name, slug) VALUES ($1, $2) RETURNING id`,
		"Módulo teste simulado", fmt.Sprintf("mock-exam-module-%d", pid),
	).Scan(&moduleID); err != nil {
		t.Fatalf("seed module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, moduleID) })

	if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, userID, moduleID); err != nil {
		t.Fatalf("grant module: %v", err)
	}

	code, course := doJSON(t, admin, http.MethodPost, "/courses", map[string]any{
		"title":        "Curso simulado",
		"slug":         fmt.Sprintf("mock-exam-course-%d", pid),
		"description":  "",
		"is_published": false,
	})
	if code != http.StatusCreated {
		t.Fatalf("create course: want 201, got %d (%v)", code, course)
	}
	courseID, err := uuid.Parse(course["id"].(string))
	if err != nil {
		t.Fatalf("parse course id: %v", err)
	}
	t.Cleanup(func() { doJSON(t, admin, http.MethodDelete, "/courses/"+courseID.String(), nil) })

	if _, err := pool.Exec(ctx,
		`UPDATE courses SET module_id = $1, is_published = true WHERE id = $2`, moduleID, courseID,
	); err != nil {
		t.Fatalf("publish course: %v", err)
	}

	weights := []float64{20, 20, 30, 30}
	fixture := mockExamFixture{firebaseUID: firebaseUID, userID: userID, courseID: courseID}

	for i, weight := range weights {
		code, subject := doJSON(t, admin, http.MethodPost, "/courses/"+courseID.String()+"/subjects", map[string]any{
			"title":    fmt.Sprintf("Disciplina %d", i+1),
			"position": i + 1,
		})
		if code != http.StatusCreated {
			t.Fatalf("create subject: want 201, got %d (%v)", code, subject)
		}
		subjectID, err := uuid.Parse(subject["id"].(string))
		if err != nil {
			t.Fatalf("parse subject id: %v", err)
		}

		code, weightResp := doJSON(t, admin, http.MethodPut, "/courses/"+courseID.String()+"/subjects/"+subjectID.String()+"/exam-weight",
			map[string]any{"percent": weight})
		if code != http.StatusOK {
			t.Fatalf("set exam weight: want 200, got %d (%v)", code, weightResp)
		}

		fs := mockExamFixtureSubject{id: subjectID, weight: weight}
		for q := 0; q < 5; q++ {
			code, question := doJSON(t, admin, http.MethodPost,
				"/courses/"+courseID.String()+"/subjects/"+subjectID.String()+"/questions",
				map[string]any{
					"statement":   fmt.Sprintf("Questão %d da disciplina %d?", q+1, i+1),
					"explanation": "Explicação.",
					"options": []map[string]any{
						{"body": "Correta", "is_correct": true, "position": 1},
						{"body": "Errada", "is_correct": false, "position": 2},
					},
				})
			if code != http.StatusCreated {
				t.Fatalf("create question: want 201, got %d (%v)", code, question)
			}
			questionID, err := uuid.Parse(question["id"].(string))
			if err != nil {
				t.Fatalf("parse question id: %v", err)
			}
			fs.questionID = append(fs.questionID, questionID)
		}
		fixture.subjects = append(fixture.subjects, fs)
	}

	return fixture
}

// doAuthedJSON is doJSON's counterpart for handlers that read the caller
// from context via auth.UserFromContext — it attaches the fixture's user
// the same way auth.Verifier.Middleware would after a real token check.
func doAuthedJSON(t *testing.T, h http.Handler, fx mockExamFixture, method, path string, body any) (int, map[string]any) {
	t.Helper()

	var reqBody *bytes.Buffer
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("marshal request body: %v", err)
		}
		reqBody = bytes.NewBuffer(b)
	} else {
		reqBody = bytes.NewBuffer(nil)
	}

	req := httptest.NewRequest(method, path, reqBody)
	req.Header.Set("Content-Type", "application/json")
	ctx := auth.WithUser(req.Context(), auth.User{UID: fx.firebaseUID, Email: fx.firebaseUID + "@example.com"})
	req = req.WithContext(ctx)

	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Body.Len() == 0 {
		return rec.Code, nil
	}
	var out map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatalf("decode response body %q: %v", rec.Body.String(), err)
	}
	return rec.Code, out
}

func TestDistributeQuestionCounts(t *testing.T) {
	a, b, c, d := uuid.New(), uuid.New(), uuid.New(), uuid.New()
	pa, pb, pc, pd := 20.0, 20.0, 30.0, 30.0
	subjects := []subjectWeight{
		{SubjectID: a, Percent: &pa},
		{SubjectID: b, Percent: &pb},
		{SubjectID: c, Percent: &pc},
		{SubjectID: d, Percent: &pd},
	}

	got := distributeQuestionCounts(subjects, 10)
	want := map[uuid.UUID]int{a: 2, b: 2, c: 3, d: 3}
	for id, w := range want {
		if got[id] != w {
			t.Fatalf("subject %s: want %d, got %d (full: %v)", id, w, got[id], got)
		}
	}
	sum := 0
	for _, n := range got {
		sum += n
	}
	if sum != 10 {
		t.Fatalf("want counts summing to 10, got %d (%v)", sum, got)
	}

	// Subjects without a weight share whatever percentage is left over.
	unweighted := []subjectWeight{{SubjectID: a, Percent: nil}, {SubjectID: b, Percent: nil}}
	got = distributeQuestionCounts(unweighted, 10)
	if got[a]+got[b] != 10 {
		t.Fatalf("unweighted subjects should still sum to quantity, got %v", got)
	}
}

func TestMockExamCompleteRespectsWeight(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id": fx.courseID.String(),
		"mode":      "complete",
		"quantity":  10,
	})
	if code != http.StatusCreated {
		t.Fatalf("create mock exam: want 201, got %d (%v)", code, out)
	}
	if int(out["question_count"].(float64)) != 10 {
		t.Fatalf("want 10 questions, got %v", out["question_count"])
	}

	questions, _ := out["questions"].([]any)
	if len(questions) != 10 {
		t.Fatalf("want 10 questions in payload, got %d", len(questions))
	}
	counts := map[string]int{}
	for _, q := range questions {
		qm := q.(map[string]any)
		options, _ := qm["options"].([]any)
		for _, o := range options {
			om := o.(map[string]any)
			if _, has := om["is_correct"]; has {
				t.Fatalf("mock exam option must not leak is_correct: %v", om)
			}
		}
		counts[qm["subject_id"].(string)]++
	}
	want := map[int]int{0: 2, 1: 2, 2: 3, 3: 3}
	for i, s := range fx.subjects {
		if counts[s.id.String()] != want[i] {
			t.Fatalf("subject %d (weight %.0f%%): want %d questions, got %d", i, s.weight, want[i], counts[s.id.String()])
		}
	}
}

// TestMockExamCompleteExcludesComplementaryTopics guards the ACS Português
// fix: a question whose only curriculum_topics link is COMPLEMENTAR (content
// reused outside the edital's expressed núcleo, e.g. regência nominal for
// the ACS course) must never fill a subject's official quota in the
// weighted "complete" simulado, while still being selectable in subject
// practice mode. See selectRandomQuestionIDs's officialOnly parameter.
func TestMockExamCompleteExcludesComplementaryTopics(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)
	ctx := context.Background()

	fx := seedMockExamFixture(t, pool, admin)
	subject := fx.subjects[0] // 5 questions

	var officialTopicID, complementaryTopicID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO curriculum_topics (subject_id, title, position, priority) VALUES ($1, 'Oficial', 1, 'OFICIAL') RETURNING id`,
		subject.id,
	).Scan(&officialTopicID); err != nil {
		t.Fatalf("seed official topic: %v", err)
	}
	if err := pool.QueryRow(ctx,
		`INSERT INTO curriculum_topics (subject_id, title, position, priority) VALUES ($1, 'Complementar', 2, 'COMPLEMENTAR') RETURNING id`,
		subject.id,
	).Scan(&complementaryTopicID); err != nil {
		t.Fatalf("seed complementary topic: %v", err)
	}

	// Question 0 is tagged official; questions 1-4 are tagged complementar
	// only, so officialOnly=true must leave exactly one eligible question.
	if _, err := pool.Exec(ctx, `INSERT INTO question_topics (question_id, topic_id) VALUES ($1, $2)`, subject.questionID[0], officialTopicID); err != nil {
		t.Fatalf("link official question: %v", err)
	}
	for _, questionID := range subject.questionID[1:] {
		if _, err := pool.Exec(ctx, `INSERT INTO question_topics (question_id, topic_id) VALUES ($1, $2)`, questionID, complementaryTopicID); err != nil {
			t.Fatalf("link complementary question: %v", err)
		}
	}

	officialIDs, err := selectRandomQuestionIDs(ctx, pool, subject.id, nil, 5, fx.userID, false, true)
	if err != nil {
		t.Fatalf("select official only: %v", err)
	}
	if len(officialIDs) != 1 || officialIDs[0] != subject.questionID[0] {
		t.Fatalf("officialOnly=true: want only the official-tagged question, got %v", officialIDs)
	}

	allIDs, err := selectRandomQuestionIDs(ctx, pool, subject.id, nil, 5, fx.userID, false, false)
	if err != nil {
		t.Fatalf("select without filter: %v", err)
	}
	if len(allIDs) != 5 {
		t.Fatalf("officialOnly=false: want all 5 questions selectable, got %d", len(allIDs))
	}

	// The weighted "complete" simulado must reflect the same restriction
	// end-to-end through the HTTP handler, not just at the SQL helper.
	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id": fx.courseID.String(),
		"mode":      "complete",
		"quantity":  40, // large enough to hit every subject's full quota
	})
	if code != http.StatusCreated {
		t.Fatalf("create mock exam: want 201, got %d (%v)", code, out)
	}
	questions, _ := out["questions"].([]any)
	got := 0
	for _, q := range questions {
		qm := q.(map[string]any)
		if qm["subject_id"].(string) == subject.id.String() {
			got++
		}
	}
	if got != 1 {
		t.Fatalf("weighted simulado: want exactly the 1 official-tagged question from subject 0, got %d", got)
	}
}

func TestMockExamSubjectMode(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)
	targetSubject := fx.subjects[1]

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":  fx.courseID.String(),
		"mode":       "subject",
		"subject_id": targetSubject.id.String(),
		"quantity":   3,
	})
	if code != http.StatusCreated {
		t.Fatalf("create subject mock exam: want 201, got %d (%v)", code, out)
	}
	questions, _ := out["questions"].([]any)
	if len(questions) != 3 {
		t.Fatalf("want 3 questions, got %d", len(questions))
	}
	for _, q := range questions {
		qm := q.(map[string]any)
		if qm["subject_id"].(string) != targetSubject.id.String() {
			t.Fatalf("subject mode leaked another subject's question: %v", qm)
		}
	}
}

func TestMockExamAnswerAndSubmit(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":  fx.courseID.String(),
		"mode":       "subject",
		"subject_id": fx.subjects[0].id.String(),
		"quantity":   2,
	})
	if code != http.StatusCreated {
		t.Fatalf("create mock exam: want 201, got %d (%v)", code, out)
	}
	examID := out["id"].(string)
	questions, _ := out["questions"].([]any)
	if len(questions) != 2 {
		t.Fatalf("want 2 questions, got %d", len(questions))
	}
	q1 := questions[0].(map[string]any)["id"].(string)
	q2 := questions[1].(map[string]any)["id"].(string)

	// Answer the first correctly (position 1 is always correct in the
	// fixture) and the second wrong (position 2).
	code, answer := doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/questions/"+q1+"/answer",
		map[string]any{"option_position": 1})
	if code != http.StatusOK || answer["correct"] != true {
		t.Fatalf("answer q1 correct: want 200/correct=true, got %d (%v)", code, answer)
	}
	code, answer = doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/questions/"+q2+"/answer",
		map[string]any{"option_position": 2})
	if code != http.StatusOK || answer["correct"] != false {
		t.Fatalf("answer q2 wrong: want 200/correct=false, got %d (%v)", code, answer)
	}

	code, list := doAuthedJSONList(t, exams, fx, http.MethodGet, "/")
	if code != http.StatusOK || len(list) != 1 {
		t.Fatalf("list unfinished immediate exam: want 200/1 item, got %d (%v)", code, list)
	}
	if list[0]["feedback_mode"] != "immediate" || list[0]["correct_count"] != 1.0 {
		t.Fatalf("unfinished immediate exam must show its confirmed correct answer count, got %v", list[0])
	}

	code, result := doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/submit", nil)
	if code != http.StatusOK {
		t.Fatalf("submit: want 200, got %d (%v)", code, result)
	}
	if int(result["total"].(float64)) != 2 || int(result["correct"].(float64)) != 1 || int(result["wrong"].(float64)) != 1 {
		t.Fatalf("want total=2 correct=1 wrong=1, got %v", result)
	}

	// Answering after submission must be rejected.
	code, _ = doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/questions/"+q1+"/answer",
		map[string]any{"option_position": 1})
	if code != http.StatusConflict {
		t.Fatalf("answer after submit: want 409, got %d", code)
	}

	// GET after submission must include the same result.
	code, out = doAuthedJSON(t, exams, fx, http.MethodGet, "/"+examID, nil)
	if code != http.StatusOK {
		t.Fatalf("get submitted exam: want 200, got %d (%v)", code, out)
	}
	if out["result"] == nil {
		t.Fatalf("want result populated after submit, got %v", out)
	}
}

func TestMockExamTraditionalDefersFeedbackUntilSubmission(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":     fx.courseID.String(),
		"mode":          "subject",
		"feedback_mode": "traditional",
		"subject_id":    fx.subjects[0].id.String(),
		"quantity":      1,
	})
	if code != http.StatusCreated {
		t.Fatalf("create traditional mock exam: want 201, got %d (%v)", code, out)
	}
	if out["feedback_mode"] != "traditional" {
		t.Fatalf("want feedback_mode=traditional, got %v", out["feedback_mode"])
	}

	examID := out["id"].(string)
	questions, _ := out["questions"].([]any)
	questionID := questions[0].(map[string]any)["id"].(string)

	code, answer := doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/questions/"+questionID+"/answer",
		map[string]any{"option_position": 1})
	if code != http.StatusOK {
		t.Fatalf("answer traditional exam: want 200, got %d (%v)", code, answer)
	}
	if answer["deferred"] != true || answer["selected_position"] != 1.0 {
		t.Fatalf("traditional answer should only acknowledge the selected option, got %v", answer)
	}
	for _, key := range []string{"correct", "correct_option_position", "explanation"} {
		if _, exists := answer[key]; exists {
			t.Fatalf("traditional answer leaked %s before submission: %v", key, answer)
		}
	}

	code, unfinished := doAuthedJSON(t, exams, fx, http.MethodGet, "/"+examID, nil)
	if code != http.StatusOK {
		t.Fatalf("get unfinished traditional exam: want 200, got %d (%v)", code, unfinished)
	}
	answers, _ := unfinished["answers"].([]any)
	if len(answers) != 1 {
		t.Fatalf("want one saved traditional answer, got %d (%v)", len(answers), unfinished)
	}
	saved := answers[0].(map[string]any)
	if saved["selected_position"] != 1.0 {
		t.Fatalf("want selected_position=1, got %v", saved)
	}
	for _, key := range []string{"correct", "correct_option_position", "explanation"} {
		if _, exists := saved[key]; exists {
			t.Fatalf("unfinished traditional exam leaked %s: %v", key, saved)
		}
	}
	code, list := doAuthedJSONList(t, exams, fx, http.MethodGet, "/")
	if code != http.StatusOK || len(list) != 1 {
		t.Fatalf("list unfinished traditional exam: want 200/1 item, got %d (%v)", code, list)
	}
	if list[0]["feedback_mode"] != "traditional" || list[0]["correct_count"] != 0.0 {
		t.Fatalf("unfinished traditional exam must hide score, got %v", list[0])
	}

	code, result := doAuthedJSON(t, exams, fx, http.MethodPost, "/"+examID+"/submit", nil)
	if code != http.StatusOK {
		t.Fatalf("submit traditional exam: want 200, got %d (%v)", code, result)
	}
	if result["correct"] != 1.0 {
		t.Fatalf("position 1 should be correct after submission, got %v", result)
	}

	code, submitted := doAuthedJSON(t, exams, fx, http.MethodGet, "/"+examID, nil)
	if code != http.StatusOK {
		t.Fatalf("get submitted traditional exam: want 200, got %d (%v)", code, submitted)
	}
	answers, _ = submitted["answers"].([]any)
	revealed := answers[0].(map[string]any)
	if revealed["correct"] != true || revealed["correct_option_position"] != 1.0 || revealed["explanation"] != "Explicação." {
		t.Fatalf("submitted traditional exam should reveal grading data, got %v", revealed)
	}
}

func TestMockExamRejectsInvalidFeedbackMode(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)
	fx := seedMockExamFixture(t, pool, admin)

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":     fx.courseID.String(),
		"mode":          "complete",
		"feedback_mode": "surpresa",
		"quantity":      5,
	})
	if code != http.StatusBadRequest {
		t.Fatalf("invalid feedback mode: want 400, got %d (%v)", code, out)
	}
}

func TestMockExamWrongMode(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)
	wrongSubject := fx.subjects[2]
	wrongQuestionID := wrongSubject.questionID[0]

	if _, err := pool.Exec(context.Background(),
		`INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 2, false)`,
		fx.userID, wrongQuestionID,
	); err != nil {
		t.Fatalf("seed wrong attempt: %v", err)
	}

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id": fx.courseID.String(),
		"mode":      "wrong",
		"quantity":  10,
	})
	if code != http.StatusCreated {
		t.Fatalf("create wrong-review exam: want 201, got %d (%v)", code, out)
	}
	questions, _ := out["questions"].([]any)
	if len(questions) != 1 {
		t.Fatalf("want exactly 1 previously-wrong question, got %d (%v)", len(questions), questions)
	}
	if questions[0].(map[string]any)["id"].(string) != wrongQuestionID.String() {
		t.Fatalf("wrong-review returned an unexpected question: %v", questions[0])
	}
}

func TestMockExamRejectsUnentitledCourse(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	// A published course whose module exists but was never granted to this
	// test user (courses_published_requires_module means it needs some
	// module to be published at all — just not one this user has).
	pid := os.Getpid()
	var otherModuleID uuid.UUID
	if err := pool.QueryRow(context.Background(),
		`INSERT INTO modules (name, slug) VALUES ($1, $2) RETURNING id`,
		"Módulo sem acesso", fmt.Sprintf("no-access-module-%d", pid),
	).Scan(&otherModuleID); err != nil {
		t.Fatalf("seed other module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, otherModuleID) })

	code, course := doJSON(t, admin, http.MethodPost, "/courses", map[string]any{
		"title":        "Curso sem acesso",
		"slug":         fmt.Sprintf("no-access-course-%d", pid),
		"description":  "",
		"is_published": false,
	})
	if code != http.StatusCreated {
		t.Fatalf("create course: want 201, got %d (%v)", code, course)
	}
	courseID := course["id"].(string)
	t.Cleanup(func() { doJSON(t, admin, http.MethodDelete, "/courses/"+courseID, nil) })

	if _, err := pool.Exec(context.Background(),
		`UPDATE courses SET module_id = $1, is_published = true WHERE id = $2`, otherModuleID, courseID,
	); err != nil {
		t.Fatalf("publish other course: %v", err)
	}

	fx := seedMockExamFixture(t, pool, admin) // grants access to fx.courseID, not this one

	code, out := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id": courseID,
		"mode":      "complete",
		"quantity":  5,
	})
	if code != http.StatusNotFound {
		t.Fatalf("unentitled course: want 404, got %d (%v)", code, out)
	}
}

func doAuthedJSONList(t *testing.T, h http.Handler, fx mockExamFixture, method, path string) (int, []map[string]any) {
	t.Helper()

	req := httptest.NewRequest(method, path, nil)
	ctx := auth.WithUser(req.Context(), auth.User{UID: fx.firebaseUID, Email: fx.firebaseUID + "@example.com"})
	req = req.WithContext(ctx)

	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Body.Len() == 0 {
		return rec.Code, nil
	}
	var out []map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatalf("decode response body as list %q: %v", rec.Body.String(), err)
	}
	return rec.Code, out
}

// A student who closes the tab mid-simulado must be able to find it again:
// the list endpoint has to surface both an unfinished exam (so /simulados
// can offer "continuar") and a submitted one with its score, most recent
// first.
func TestListMockExams(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)
	exams := mockExamsRouter(pool)

	fx := seedMockExamFixture(t, pool, admin)

	// Unfinished exam: created, one question answered, never submitted.
	code, unfinished := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":  fx.courseID.String(),
		"mode":       "subject",
		"subject_id": fx.subjects[0].id.String(),
		"quantity":   2,
	})
	if code != http.StatusCreated {
		t.Fatalf("create unfinished exam: want 201, got %d (%v)", code, unfinished)
	}
	unfinishedID := unfinished["id"].(string)
	questions, _ := unfinished["questions"].([]any)
	firstQuestionID := questions[0].(map[string]any)["id"].(string)
	code, _ = doAuthedJSON(t, exams, fx, http.MethodPost, "/"+unfinishedID+"/questions/"+firstQuestionID+"/answer",
		map[string]any{"option_position": 1})
	if code != http.StatusOK {
		t.Fatalf("answer unfinished exam question: want 200, got %d", code)
	}

	// Submitted exam, created after the first so it sorts first (most recent).
	code, submitted := doAuthedJSON(t, exams, fx, http.MethodPost, "/", map[string]any{
		"course_id":  fx.courseID.String(),
		"mode":       "subject",
		"subject_id": fx.subjects[0].id.String(),
		"quantity":   2,
	})
	if code != http.StatusCreated {
		t.Fatalf("create submitted exam: want 201, got %d (%v)", code, submitted)
	}
	submittedID := submitted["id"].(string)
	questions, _ = submitted["questions"].([]any)
	for _, q := range questions {
		qID := q.(map[string]any)["id"].(string)
		code, _ = doAuthedJSON(t, exams, fx, http.MethodPost, "/"+submittedID+"/questions/"+qID+"/answer",
			map[string]any{"option_position": 1})
		if code != http.StatusOK {
			t.Fatalf("answer submitted exam question: want 200, got %d", code)
		}
	}
	code, _ = doAuthedJSON(t, exams, fx, http.MethodPost, "/"+submittedID+"/submit", nil)
	if code != http.StatusOK {
		t.Fatalf("submit exam: want 200, got %d", code)
	}

	code, list := doAuthedJSONList(t, exams, fx, http.MethodGet, "/")
	if code != http.StatusOK {
		t.Fatalf("list mock exams: want 200, got %d", code)
	}
	if len(list) != 2 {
		t.Fatalf("want 2 exams in list, got %d (%v)", len(list), list)
	}

	// Most recent (submitted) first.
	if list[0]["id"].(string) != submittedID {
		t.Fatalf("want most recent exam (submitted) first, got %v", list[0])
	}
	if list[0]["submitted_at"] == nil {
		t.Fatalf("want submitted_at set on the submitted exam, got %v", list[0])
	}
	if int(list[0]["answered_count"].(float64)) != 2 || int(list[0]["correct_count"].(float64)) != 2 {
		t.Fatalf("want answered_count=2 correct_count=2 on the submitted exam, got %v", list[0])
	}

	if list[1]["id"].(string) != unfinishedID {
		t.Fatalf("want unfinished exam second, got %v", list[1])
	}
	if list[1]["submitted_at"] != nil {
		t.Fatalf("want submitted_at nil on the unfinished exam, got %v", list[1])
	}
	if int(list[1]["answered_count"].(float64)) != 1 {
		t.Fatalf("want answered_count=1 on the unfinished exam (1 of 2 questions answered), got %v", list[1])
	}
	if int(list[1]["question_count"].(float64)) != 2 {
		t.Fatalf("want question_count=2 on the unfinished exam, got %v", list[1])
	}
}
