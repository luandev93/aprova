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
)

// doAuthedJSONAs is doAuthedJSON without the mockExamFixture dependency, for
// tests that don't need the rest of that fixture.
func doAuthedJSONAs(t *testing.T, h http.Handler, firebaseUID, method, path string, body any) (int, map[string]any) {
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
	ctx := auth.WithUser(req.Context(), auth.User{UID: firebaseUID, Email: firebaseUID + "@example.com"})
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

// TestLessonCompleteToggle covers the PUT/DELETE pair on
// /lessons/{lessonID}/complete: marking a lesson done had no way back in
// the UI (the button just disabled itself), so DELETE was added as the
// undo. This locks both directions of user_lesson_progress together.
func TestLessonCompleteToggle(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("lesson-toggle-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("lesson-toggle-%d@example.com", pid),
	).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	var moduleID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO modules (name, slug) VALUES ($1, $2) RETURNING id`,
		"Módulo teste aula", fmt.Sprintf("lesson-toggle-module-%d", pid),
	).Scan(&moduleID); err != nil {
		t.Fatalf("seed module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, moduleID) })

	if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, userID, moduleID); err != nil {
		t.Fatalf("grant module: %v", err)
	}

	var courseID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO courses (title, slug, is_published, module_id) VALUES ($1, $2, true, $3) RETURNING id`,
		"Curso teste aula", fmt.Sprintf("lesson-toggle-course-%d", pid), moduleID,
	).Scan(&courseID); err != nil {
		t.Fatalf("seed course: %v", err)
	}
	// courses cascades to subjects -> lessons -> user_lesson_progress.
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE id = $1`, courseID) })

	var subjectID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO subjects (course_id, title, position) VALUES ($1, $2, 1) RETURNING id`,
		courseID, "Disciplina teste",
	).Scan(&subjectID); err != nil {
		t.Fatalf("seed subject: %v", err)
	}

	var lessonID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, $2, $3, 1) RETURNING id`,
		subjectID, "Aula teste", "conteúdo",
	).Scan(&lessonID); err != nil {
		t.Fatalf("seed lesson: %v", err)
	}

	router := studentExperienceRouter(pool)
	completePath := fmt.Sprintf("/lessons/%s/complete", lessonID)

	code, out := doAuthedJSONAs(t, router, firebaseUID, http.MethodPut, completePath, nil)
	if code != http.StatusOK || out["completed"] != true {
		t.Fatalf("mark complete: want 200/true, got %d %v", code, out)
	}

	var rows int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2`, userID, lessonID).Scan(&rows); err != nil {
		t.Fatalf("check progress row: %v", err)
	}
	if rows != 1 {
		t.Fatalf("want 1 user_lesson_progress row after PUT, got %d", rows)
	}

	code, out = doAuthedJSONAs(t, router, firebaseUID, http.MethodDelete, completePath, nil)
	if code != http.StatusOK || out["completed"] != false {
		t.Fatalf("undo complete: want 200/false, got %d %v", code, out)
	}

	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_lesson_progress WHERE user_id=$1 AND lesson_id=$2`, userID, lessonID).Scan(&rows); err != nil {
		t.Fatalf("check progress row after DELETE: %v", err)
	}
	if rows != 0 {
		t.Fatalf("want 0 user_lesson_progress rows after DELETE, got %d", rows)
	}
}

// TestResetLessonAnswers guards DELETE /lessons/{lessonID}/answers: it must
// clear only the answered questions belonging to that one lesson, leaving
// attempts on other lessons (and other students' data) untouched — narrower
// than the account-wide DELETE /progress/answers.
func TestResetLessonAnswers(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed prior attempt: %v", err)
	}

	// A second lesson (with its own question+attempt) proves the reset
	// doesn't reach beyond the targeted lesson.
	otherLessonID := seedExtraLessonWithAttempt(t, pool, fx)

	router := studentExperienceRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodDelete, "/lessons/"+fx.lessonID.String()+"/answers", nil)
	if code != http.StatusOK {
		t.Fatalf("reset lesson answers: want 200, got %d (%v)", code, out)
	}
	if out["attempts_deleted"] != 1.0 {
		t.Fatalf("want attempts_deleted: 1, got %v", out["attempts_deleted"])
	}

	var targetCount, otherCount int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id=$1 AND question_id=$2`, fx.userID, fx.questionID).Scan(&targetCount); err != nil {
		t.Fatalf("check target lesson attempts: %v", err)
	}
	if targetCount != 0 {
		t.Fatalf("want 0 attempts left on the reset lesson, got %d", targetCount)
	}
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts uqa JOIN lesson_questions lq ON lq.question_id = uqa.question_id WHERE uqa.user_id=$1 AND lq.lesson_id=$2`, fx.userID, otherLessonID).Scan(&otherCount); err != nil {
		t.Fatalf("check other lesson attempts: %v", err)
	}
	if otherCount != 1 {
		t.Fatalf("want the other lesson's attempt untouched, got %d", otherCount)
	}
}

// seedExtraLessonWithAttempt adds a second lesson+question to fx's subject,
// with its own answered attempt, for tests that need to prove an action
// scoped to one lesson doesn't leak into another.
func seedExtraLessonWithAttempt(t *testing.T, pool *pgxpool.Pool, fx studyFixture) uuid.UUID {
	t.Helper()
	ctx := context.Background()

	var lessonID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, $2, $3, 2) RETURNING id`,
		fx.subjectID, "Outra aula", "conteúdo").Scan(&lessonID); err != nil {
		t.Fatalf("seed extra lesson: %v", err)
	}
	var questionID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO questions (subject_id, statement, explanation) VALUES ($1, $2, $3) RETURNING id`,
		fx.subjectID, "Outra pergunta?", "Porque sim.").Scan(&questionID); err != nil {
		t.Fatalf("seed extra question: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1, $2, 1)`, lessonID, questionID); err != nil {
		t.Fatalf("link extra question to lesson: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO question_options (question_id, body, is_correct, position) VALUES ($1, 'Certa', true, 1), ($1, 'Errada', false, 2)`, questionID); err != nil {
		t.Fatalf("seed extra options: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, questionID); err != nil {
		t.Fatalf("seed extra attempt: %v", err)
	}
	return lessonID
}

// TestStudyTimeHeartbeatAccumulatesAndRejectsOutOfRange covers the study
// time tracker's server side: heartbeats accumulate into today's row, the
// total sums across days, and an implausible single-call value (the client
// only ever flushes up to ~30s at a time) is rejected rather than silently
// accepted.
func TestStudyTimeHeartbeatAccumulatesAndRejectsOutOfRange(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("study-time-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("study-time-%d@example.com", pid)).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	router := studentExperienceRouter(pool)

	code, out := doAuthedJSONAs(t, router, firebaseUID, http.MethodPost, "/study-time/heartbeat", map[string]any{"seconds": 25})
	if code != http.StatusOK || out["ok"] != true {
		t.Fatalf("heartbeat 1: want 200/ok, got %d %v", code, out)
	}
	code, out = doAuthedJSONAs(t, router, firebaseUID, http.MethodPost, "/study-time/heartbeat", map[string]any{"seconds": 30})
	if code != http.StatusOK || out["ok"] != true {
		t.Fatalf("heartbeat 2: want 200/ok, got %d %v", code, out)
	}

	code, out = doAuthedJSONAs(t, router, firebaseUID, http.MethodPost, "/study-time/heartbeat", map[string]any{"seconds": 200})
	if code != http.StatusBadRequest {
		t.Fatalf("out-of-range heartbeat: want 400, got %d %v", code, out)
	}
	code, out = doAuthedJSONAs(t, router, firebaseUID, http.MethodPost, "/study-time/heartbeat", map[string]any{"seconds": 0})
	if code != http.StatusBadRequest {
		t.Fatalf("zero-second heartbeat: want 400, got %d %v", code, out)
	}

	code, out = doAuthedJSONAs(t, router, firebaseUID, http.MethodGet, "/study-time", nil)
	if code != http.StatusOK {
		t.Fatalf("get study time: want 200, got %d (%v)", code, out)
	}
	if out["total_seconds"] != 55.0 {
		t.Fatalf("want total_seconds: 55, got %v", out["total_seconds"])
	}
	byDay, _ := out["by_day"].([]any)
	if len(byDay) != 1 {
		t.Fatalf("want 1 day recorded, got %d (%v)", len(byDay), byDay)
	}
	if byDay[0].(map[string]any)["seconds"] != 55.0 {
		t.Fatalf("want today's row at 55 seconds, got %v", byDay[0])
	}
}

// TestTopicPerformanceEndpoint guards GET /progress/topics: the query named
// its own CTE "current_user", which PostgreSQL rejects as a reserved
// keyword (WITH current_user AS (...) fails with "syntax error at or near
// \"current_user\""). Every call returned 500, so the "Acertos/Erros por
// tópico" pie charts on Meu Perfil have shown only the generic error banner
// since this endpoint was introduced — this locks the query stays valid SQL
// and returns the right shape.
func TestTopicPerformanceEndpoint(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}

	var firstModuleID uuid.UUID
	if err := pool.QueryRow(ctx, `SELECT module_id FROM courses WHERE id = $1`, fx.courseID).Scan(&firstModuleID); err != nil {
		t.Fatalf("resolve first module: %v", err)
	}

	pid := os.Getpid()
	var secondModuleID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO modules (name, slug) VALUES ('Segundo cargo', $1) RETURNING id`,
		fmt.Sprintf("topic-filter-module-%d", pid)).Scan(&secondModuleID); err != nil {
		t.Fatalf("seed second module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, secondModuleID) })
	if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, fx.userID, secondModuleID); err != nil {
		t.Fatalf("grant second module: %v", err)
	}

	var secondCourseID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO courses (title, slug, is_published, module_id) VALUES ('Curso segundo cargo', $1, true, $2) RETURNING id`,
		fmt.Sprintf("topic-filter-course-%d", pid), secondModuleID).Scan(&secondCourseID); err != nil {
		t.Fatalf("seed second course: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE id = $1`, secondCourseID) })

	var secondSubjectID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO subjects (course_id, title, position) VALUES ($1, 'Disciplina segundo cargo', 1) RETURNING id`,
		secondCourseID).Scan(&secondSubjectID); err != nil {
		t.Fatalf("seed second subject: %v", err)
	}
	var secondQuestionID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO questions (subject_id, statement, explanation) VALUES ($1, 'Pergunta do segundo cargo?', 'Explicação') RETURNING id`,
		secondSubjectID).Scan(&secondQuestionID); err != nil {
		t.Fatalf("seed second question: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`,
		fx.userID, secondQuestionID); err != nil {
		t.Fatalf("seed second attempt: %v", err)
	}

	router := studentExperienceRouter(pool)

	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/progress/topics", nil)
	if code != http.StatusOK {
		t.Fatalf("get topic performance: want 200, got %d (%v)", code, out)
	}
	correct, _ := out["correct"].([]any)
	if len(correct) != 2 {
		t.Fatalf("all modules: want 2 correct topic buckets, got %d (%v)", len(correct), out)
	}

	path := "/progress/topics?module_id=" + firstModuleID.String()
	code, out = doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusOK {
		t.Fatalf("filtered topic performance: want 200, got %d (%v)", code, out)
	}
	correct, _ = out["correct"].([]any)
	if len(correct) != 1 {
		t.Fatalf("first module only: want 1 bucket, got %d (%v)", len(correct), out)
	}
	item, _ := correct[0].(map[string]any)
	if item["subject_title"] != "Disciplina teste" || item["count"] != 1.0 {
		t.Fatalf("unexpected filtered topic performance item: %v", item)
	}

	path = "/progress/topics?module_id=" + firstModuleID.String() + "&module_id=" + secondModuleID.String()
	code, out = doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, path, nil)
	if code != http.StatusOK {
		t.Fatalf("multi-module topic performance: want 200, got %d (%v)", code, out)
	}
	correct, _ = out["correct"].([]any)
	if len(correct) != 2 {
		t.Fatalf("two selected modules: want 2 buckets, got %d (%v)", len(correct), out)
	}

	code, _ = doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/progress/topics?module_id=not-a-uuid", nil)
	if code != http.StatusBadRequest {
		t.Fatalf("invalid module id: want 400, got %d", code)
	}
}

// TestResetAllAnswersEndpoint guards DELETE /progress/answers — the same
// "current_user" reserved-keyword CTE name broke this query too, so
// "Resetar respostas" on Meu Perfil always failed with a 500.
func TestResetAllAnswersEndpoint(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed attempt: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO mock_exams (user_id, course_id, mode, question_count) VALUES ($1, $2, 'complete', 1)`, fx.userID, fx.courseID); err != nil {
		t.Fatalf("seed mock exam: %v", err)
	}

	router := studentExperienceRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodDelete, "/progress/answers", nil)
	if code != http.StatusOK {
		t.Fatalf("reset all answers: want 200, got %d (%v)", code, out)
	}
	if out["attempts_deleted"] != 1.0 || out["mock_exams_deleted"] != 1.0 {
		t.Fatalf("want 1 attempt and 1 mock exam deleted, got %v", out)
	}

	var attemptRows, examRows int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id=$1`, fx.userID).Scan(&attemptRows); err != nil {
		t.Fatalf("check remaining attempts: %v", err)
	}
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM mock_exams WHERE user_id=$1`, fx.userID).Scan(&examRows); err != nil {
		t.Fatalf("check remaining mock exams: %v", err)
	}
	if attemptRows != 0 || examRows != 0 {
		t.Fatalf("want everything cleared, got %d attempts, %d mock exams", attemptRows, examRows)
	}
}

// TestResetMockExamsOnlyEndpoint guards DELETE /progress/mock-exams: it must
// clear simulado history (mock_exams and the attempts recorded while taking
// one) but leave lesson-practice attempts (mock_exam_id NULL) untouched —
// resetting simulados must not force a student to redo lesson questions too.
func TestResetMockExamsOnlyEndpoint(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed lesson-practice attempt: %v", err)
	}
	var mockExamID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO mock_exams (user_id, course_id, mode, question_count) VALUES ($1, $2, 'complete', 1) RETURNING id`, fx.userID, fx.courseID).Scan(&mockExamID); err != nil {
		t.Fatalf("seed mock exam: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct, mock_exam_id) VALUES ($1, $2, 1, true, $3)`, fx.userID, fx.questionID, mockExamID); err != nil {
		t.Fatalf("seed mock-exam attempt: %v", err)
	}

	router := studentExperienceRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodDelete, "/progress/mock-exams", nil)
	if code != http.StatusOK {
		t.Fatalf("reset mock exams: want 200, got %d (%v)", code, out)
	}
	if out["attempts_deleted"] != 1.0 || out["mock_exams_deleted"] != 1.0 {
		t.Fatalf("want 1 attempt and 1 mock exam deleted, got %v", out)
	}

	var lessonAttempts, mockAttempts, examRows int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id=$1 AND mock_exam_id IS NULL`, fx.userID).Scan(&lessonAttempts); err != nil {
		t.Fatalf("check lesson-practice attempts: %v", err)
	}
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM user_question_attempts WHERE user_id=$1 AND mock_exam_id IS NOT NULL`, fx.userID).Scan(&mockAttempts); err != nil {
		t.Fatalf("check mock-exam attempts: %v", err)
	}
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM mock_exams WHERE user_id=$1`, fx.userID).Scan(&examRows); err != nil {
		t.Fatalf("check remaining mock exams: %v", err)
	}
	if lessonAttempts != 1 {
		t.Fatalf("want the lesson-practice attempt preserved, got %d", lessonAttempts)
	}
	if mockAttempts != 0 || examRows != 0 {
		t.Fatalf("want simulado history cleared, got %d mock attempts, %d mock exams", mockAttempts, examRows)
	}
}

// TestDashboardAndProgressScopeByModule guards the multi-module bug: an
// account with two modules (two different courses, exam dates and lesson
// counts) must see each module's own numbers when module_id is passed —
// not lesson/question totals summed across both and an exam_date picked
// arbitrarily via MAX() from a module the student isn't even looking at.
func TestDashboardAndProgressScopeByModule(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("multi-module-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("multi-module-%d@example.com", pid)).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	// Module A: exam date far out, 1 lesson. Module B: exam date sooner, 2 lessons.
	type seededModule struct {
		moduleID, courseID uuid.UUID
		lessonCount        int
	}
	seed := func(name string, examDate string, lessonCount int) seededModule {
		var m seededModule
		if err := pool.QueryRow(ctx, `INSERT INTO modules (name, slug, exam_date) VALUES ($1, $2, $3) RETURNING id`,
			name, fmt.Sprintf("%s-%d", name, pid), examDate).Scan(&m.moduleID); err != nil {
			t.Fatalf("seed module %s: %v", name, err)
		}
		t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, m.moduleID) })
		if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, userID, m.moduleID); err != nil {
			t.Fatalf("grant module %s: %v", name, err)
		}
		if err := pool.QueryRow(ctx, `INSERT INTO courses (title, slug, is_published, module_id) VALUES ($1, $2, true, $3) RETURNING id`,
			"Curso "+name, fmt.Sprintf("course-%s-%d", name, pid), m.moduleID).Scan(&m.courseID); err != nil {
			t.Fatalf("seed course %s: %v", name, err)
		}
		t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE id = $1`, m.courseID) })
		var subjectID uuid.UUID
		if err := pool.QueryRow(ctx, `INSERT INTO subjects (course_id, title, position) VALUES ($1, $2, 1) RETURNING id`,
			m.courseID, "Disciplina "+name).Scan(&subjectID); err != nil {
			t.Fatalf("seed subject %s: %v", name, err)
		}
		for i := 0; i < lessonCount; i++ {
			if _, err := pool.Exec(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, $2, 'x', $3)`,
				subjectID, fmt.Sprintf("Aula %s %d", name, i+1), i+1); err != nil {
				t.Fatalf("seed lesson %s: %v", name, err)
			}
		}
		m.lessonCount = lessonCount
		return m
	}

	modA := seed("modA", "2027-06-01", 1)
	modB := seed("modB", "2026-12-01", 2)

	router := studentExperienceRouter(pool)

	_, dashA := doAuthedJSONAs(t, router, firebaseUID, http.MethodGet, "/dashboard?module_id="+modA.moduleID.String(), nil)
	if dashA["total_lessons"] != float64(modA.lessonCount) {
		t.Fatalf("module A dashboard: want %d total_lessons, got %v", modA.lessonCount, dashA["total_lessons"])
	}
	if dashA["exam_date"] != "2027-06-01" {
		t.Fatalf("module A dashboard: want its own exam_date, got %v", dashA["exam_date"])
	}

	_, dashB := doAuthedJSONAs(t, router, firebaseUID, http.MethodGet, "/dashboard?module_id="+modB.moduleID.String(), nil)
	if dashB["total_lessons"] != float64(modB.lessonCount) {
		t.Fatalf("module B dashboard: want %d total_lessons, got %v", modB.lessonCount, dashB["total_lessons"])
	}
	if dashB["exam_date"] != "2026-12-01" {
		t.Fatalf("module B dashboard: want its own exam_date, got %v", dashB["exam_date"])
	}

	subjectsA := getProgressList(t, router, firebaseUID, modA.moduleID)
	if len(subjectsA) != 1 || subjectsA[0].(map[string]any)["title"] != "Disciplina modA" {
		t.Fatalf("module A progress: want just its own subject, got %v", subjectsA)
	}

	subjectsB := getProgressList(t, router, firebaseUID, modB.moduleID)
	if len(subjectsB) != 1 || subjectsB[0].(map[string]any)["title"] != "Disciplina modB" {
		t.Fatalf("module B progress: want just its own subject, got %v", subjectsB)
	}
}

// getProgressList calls GET /progress (which returns a top-level JSON
// array, unlike every other endpoint in this file) and decodes it.
func getProgressList(t *testing.T, router http.Handler, firebaseUID string, moduleID uuid.UUID) []any {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, "/progress?module_id="+moduleID.String(), nil)
	ctx := auth.WithUser(req.Context(), auth.User{UID: firebaseUID, Email: firebaseUID + "@example.com"})
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req.WithContext(ctx))
	if rec.Code != http.StatusOK {
		t.Fatalf("get progress: want 200, got %d (%s)", rec.Code, rec.Body.String())
	}
	var out []any
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatalf("decode progress list %q: %v", rec.Body.String(), err)
	}
	return out
}
