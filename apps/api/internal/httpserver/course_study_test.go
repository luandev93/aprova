package httpserver

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

// seedStudyFixture creates a published course with one subject, one lesson
// and one question (2 options, correct at position 1) granted to a fresh
// user via a fresh module — the minimum needed to exercise the study
// endpoints (course_study.go, student_subjects.go).
type studyFixture struct {
	firebaseUID string
	userID      uuid.UUID
	courseID    uuid.UUID
	subjectID   uuid.UUID
	lessonID    uuid.UUID
	questionID  uuid.UUID
}

func seedStudyFixture(t *testing.T, pool *pgxpool.Pool) studyFixture {
	t.Helper()
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("study-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("study-%d@example.com", pid)).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	var moduleID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO modules (name, slug) VALUES ($1, $2) RETURNING id`,
		"Módulo teste estudo", fmt.Sprintf("study-module-%d", pid)).Scan(&moduleID); err != nil {
		t.Fatalf("seed module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, moduleID) })

	if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, userID, moduleID); err != nil {
		t.Fatalf("grant module: %v", err)
	}

	var courseID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO courses (title, slug, is_published, module_id) VALUES ($1, $2, true, $3) RETURNING id`,
		"Curso teste estudo", fmt.Sprintf("study-course-%d", pid), moduleID).Scan(&courseID); err != nil {
		t.Fatalf("seed course: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM courses WHERE id = $1`, courseID) })

	var subjectID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO subjects (course_id, title, position) VALUES ($1, $2, 1) RETURNING id`,
		courseID, "Disciplina teste").Scan(&subjectID); err != nil {
		t.Fatalf("seed subject: %v", err)
	}

	var lessonID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, $2, $3, 1) RETURNING id`,
		subjectID, "Aula teste", "conteúdo").Scan(&lessonID); err != nil {
		t.Fatalf("seed lesson: %v", err)
	}

	var questionID uuid.UUID
	if err := pool.QueryRow(ctx, `INSERT INTO questions (subject_id, statement, explanation) VALUES ($1, $2, $3) RETURNING id`,
		subjectID, "Pergunta teste?", "Porque sim.").Scan(&questionID); err != nil {
		t.Fatalf("seed question: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1, $2, 1)`, lessonID, questionID); err != nil {
		t.Fatalf("link question to lesson: %v", err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO question_options (question_id, body, is_correct, position) VALUES ($1, 'Certa', true, 1), ($1, 'Errada', false, 2)`, questionID); err != nil {
		t.Fatalf("seed options: %v", err)
	}

	return studyFixture{firebaseUID: firebaseUID, userID: userID, courseID: courseID, subjectID: subjectID, lessonID: lessonID, questionID: questionID}
}

// TestCourseStudyRehydratesPriorAnswer guards a real production bug: leaving
// a lesson and coming back showed every question as fresh/unanswered,
// because GET /courses/{courseID} never looked at user_question_attempts —
// only the POST .../answer endpoint that records them did. The carousel
// already supported rehydrating answers (used by mock exams); the course
// endpoint just never fed it any.
func TestCourseStudyRehydratesPriorAnswer(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 2, false)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed prior attempt: %v", err)
	}

	router := courseStudyRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get course: want 200, got %d (%v)", code, out)
	}

	subjects, _ := out["subjects"].([]any)
	if len(subjects) != 1 {
		t.Fatalf("want 1 subject, got %d", len(subjects))
	}
	lessons, _ := subjects[0].(map[string]any)["lessons"].([]any)
	if len(lessons) != 1 {
		t.Fatalf("want 1 lesson, got %d", len(lessons))
	}
	questions, _ := lessons[0].(map[string]any)["questions"].([]any)
	if len(questions) != 1 {
		t.Fatalf("want 1 question, got %d", len(questions))
	}
	answer, _ := questions[0].(map[string]any)["answer"].(map[string]any)
	if answer == nil {
		t.Fatal("want a rehydrated answer, got null — the prior attempt was not returned")
	}
	if answer["correct"] != false || answer["selected_position"] != 2.0 || answer["correct_option_position"] != 1.0 {
		t.Fatalf("unexpected rehydrated answer: %v", answer)
	}
}

// TestStudentSubjectRehydratesPriorAnswer is the same guard for
// /api/student/subjects/{subjectID}, used by /materias/[subjectId].
func TestStudentSubjectRehydratesPriorAnswer(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)

	if _, err := pool.Exec(ctx, `INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`, fx.userID, fx.questionID); err != nil {
		t.Fatalf("seed prior attempt: %v", err)
	}

	r := chi.NewRouter()
	r.Get("/{subjectID}", studentSubjectHandler(pool))
	code, out := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, "/"+fx.subjectID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get subject: want 200, got %d (%v)", code, out)
	}

	lessons, _ := out["lessons"].([]any)
	if len(lessons) != 1 {
		t.Fatalf("want 1 lesson, got %d", len(lessons))
	}
	questions, _ := lessons[0].(map[string]any)["questions"].([]any)
	if len(questions) != 1 {
		t.Fatalf("want 1 question, got %d", len(questions))
	}
	answer, _ := questions[0].(map[string]any)["answer"].(map[string]any)
	if answer == nil {
		t.Fatal("want a rehydrated answer, got null — the prior attempt was not returned")
	}
	if answer["correct"] != true || answer["selected_position"] != 1.0 {
		t.Fatalf("unexpected rehydrated answer: %v", answer)
	}
}

// TestCourseStudyNoAnswerIsNil confirms an untouched question still comes
// back with answer: null (no regression for the never-answered path).
func TestCourseStudyNoAnswerIsNil(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)

	router := courseStudyRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get course: want 200, got %d (%v)", code, out)
	}
	subjects, _ := out["subjects"].([]any)
	lessons, _ := subjects[0].(map[string]any)["lessons"].([]any)
	questions, _ := lessons[0].(map[string]any)["questions"].([]any)
	if questions[0].(map[string]any)["answer"] != nil {
		t.Fatalf("want answer: null for an unanswered question, got %v", questions[0].(map[string]any)["answer"])
	}
}

// A theory-only lesson must remain in GET /courses/{id}. Earlier inner
// joins dropped the whole lesson if no lesson_questions row existed.
func TestCourseStudyPreservesTheoryOnlyLesson(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	ctx := context.Background()
	if _, err := pool.Exec(ctx, `DELETE FROM lesson_questions WHERE lesson_id = $1`, fx.lessonID); err != nil {
		t.Fatalf("remove assessment link: %v", err)
	}

	router := courseStudyRouter(pool)
	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/"+fx.courseID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("get course: want 200, got %d (%v)", code, out)
	}
	subjects, _ := out["subjects"].([]any)
	if len(subjects) != 1 {
		t.Fatalf("want 1 subject, got %d", len(subjects))
	}
	lessons, _ := subjects[0].(map[string]any)["lessons"].([]any)
	if len(lessons) != 1 {
		t.Fatalf("want preserved theory lesson, got %d", len(lessons))
	}
	lesson := lessons[0].(map[string]any)
	if lesson["id"] != fx.lessonID.String() {
		t.Fatalf("returned wrong lesson: %v", lesson["id"])
	}
	questions, ok := lesson["questions"].([]any)
	if !ok || len(questions) != 0 {
		t.Fatalf("expected empty questions array, got %v", lesson["questions"])
	}
}

// Test the lazy-loaded lesson endpoint: only a granted, published course
// may reveal its large Markdown body; a missing grant must not leak it.
func TestCourseStudyLazyLessonRequiresModuleGrant(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	fx := seedStudyFixture(t, pool)
	router := courseStudyRouter(pool)
	url := "/" + fx.courseID.String() + "/lessons/" + fx.lessonID.String()

	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusOK || out["content_markdown"] != "conteúdo" {
		t.Fatalf("granted lesson expected 200 and body, got %d %v", code, out)
	}

	if _, err := pool.Exec(ctx, `DELETE FROM user_modules WHERE user_id = $1`, fx.userID); err != nil {
		t.Fatalf("revoke module: %v", err)
	}
	code, _ = doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, url, nil)
	if code != http.StatusNotFound {
		t.Fatalf("revoked module must deny lesson; got %d", code)
	}
}

// The /materias page also must not erase theory-only lessons through INNER JOINs.
func TestStudentSubjectPreservesTheoryOnlyLesson(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	if _, err := pool.Exec(context.Background(), `DELETE FROM lesson_questions WHERE lesson_id=$1`, fx.lessonID); err != nil {
		t.Fatalf("remove assessment link: %v", err)
	}
	r := chi.NewRouter()
	r.Get("/{subjectID}", studentSubjectHandler(pool))
	code, out := doAuthedJSONAs(t, r, fx.firebaseUID, http.MethodGet, "/"+fx.subjectID.String(), nil)
	if code != http.StatusOK { t.Fatalf("get subject: %d %v", code, out) }
	lessons, _ := out["lessons"].([]any)
	if len(lessons) != 1 { t.Fatalf("theory lesson not returned: %v", lessons) }
	qs, _ := lessons[0].(map[string]any)["questions"].([]any)
	if len(qs) != 0 { t.Fatalf("unexpected phantom question: %v", qs) }
}
