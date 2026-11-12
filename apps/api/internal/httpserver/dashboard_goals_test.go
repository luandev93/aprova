package httpserver

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"testing"
	"time"

	"github.com/google/uuid"
)

// TestDashboardGoalUsesEntireActiveQuestionBank protects the study target
// calculation against a subtle content-shape bug: questions belong to a
// subject/course even when they are not attached to a lesson_questions row.
// The dashboard must still count those questions, otherwise the daily goal
// can tell a student they are on pace while leaving part of the bank unseen
// on exam day.
func TestDashboardGoalUsesEntireActiveQuestionBank(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	pid := os.Getpid()

	firebaseUID := fmt.Sprintf("dashboard-goal-uid-%d", pid)
	var userID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO users (firebase_uid, email) VALUES ($1, $2) RETURNING id`,
		firebaseUID, fmt.Sprintf("dashboard-goal-%d@example.com", pid),
	).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), `DELETE FROM users WHERE id=$1`, userID) })

	examDate := time.Now().AddDate(0, 0, 10).Format("2006-01-02")
	var moduleID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO modules (name, slug, exam_date) VALUES ($1, $2, $3) RETURNING id`,
		"Módulo meta dinâmica", fmt.Sprintf("dashboard-goal-module-%d", pid), examDate,
	).Scan(&moduleID); err != nil {
		t.Fatalf("seed module: %v", err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), `DELETE FROM modules WHERE id=$1`, moduleID) })

	if _, err := pool.Exec(ctx, `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2)`, userID, moduleID); err != nil {
		t.Fatalf("grant module: %v", err)
	}

	var courseID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO courses (title, slug, is_published, module_id) VALUES ($1, $2, true, $3) RETURNING id`,
		"Curso meta dinâmica", fmt.Sprintf("dashboard-goal-course-%d", pid), moduleID,
	).Scan(&courseID); err != nil {
		t.Fatalf("seed course: %v", err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), `DELETE FROM courses WHERE id=$1`, courseID) })

	var subjectID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO subjects (course_id, title, position) VALUES ($1, 'Disciplina meta', 1) RETURNING id`,
		courseID,
	).Scan(&subjectID); err != nil {
		t.Fatalf("seed subject: %v", err)
	}

	var lessonID uuid.UUID
	if err := pool.QueryRow(ctx,
		`INSERT INTO lessons (subject_id, title, content_markdown, position) VALUES ($1, 'Aula meta', 'conteúdo', 1) RETURNING id`,
		subjectID,
	).Scan(&lessonID); err != nil {
		t.Fatalf("seed lesson: %v", err)
	}

	questionIDs := make([]uuid.UUID, 3)
	for i := range questionIDs {
		if err := pool.QueryRow(ctx,
			`INSERT INTO questions (subject_id, statement, explanation) VALUES ($1, $2, 'explicação') RETURNING id`,
			subjectID, fmt.Sprintf("Questão meta %d?", i+1),
		).Scan(&questionIDs[i]); err != nil {
			t.Fatalf("seed question %d: %v", i+1, err)
		}
	}

	// Only the first question is attached to the lesson. The other two are
	// deliberately valid members of the subject bank without lesson links.
	if _, err := pool.Exec(ctx,
		`INSERT INTO lesson_questions (lesson_id, question_id, position) VALUES ($1, $2, 1)`,
		lessonID, questionIDs[0],
	); err != nil {
		t.Fatalf("link first question: %v", err)
	}
	if _, err := pool.Exec(ctx,
		`INSERT INTO user_question_attempts (user_id, question_id, selected_position, is_correct) VALUES ($1, $2, 1, true)`,
		userID, questionIDs[0],
	); err != nil {
		t.Fatalf("seed answered question: %v", err)
	}

	router := studentExperienceRouter(pool)
	code, out := doAuthedJSONAs(t, router, firebaseUID, http.MethodGet, "/dashboard?module_id="+moduleID.String(), nil)
	if code != http.StatusOK {
		t.Fatalf("dashboard: want 200, got %d (%v)", code, out)
	}
	if out["total_questions"] != 3.0 {
		t.Fatalf("want all 3 active subject questions counted, got %v", out["total_questions"])
	}
	if out["answered_questions"] != 1.0 || out["remaining_questions"] != 2.0 {
		t.Fatalf("want 1 answered / 2 remaining, got answered=%v remaining=%v", out["answered_questions"], out["remaining_questions"])
	}

	days, ok := out["days_until_exam"].(float64)
	if !ok {
		t.Fatalf("want days_until_exam, got %v", out["days_until_exam"])
	}
	divisor := int(days)
	if divisor < 1 {
		divisor = 1
	}
	expectedGoal := (2 + divisor - 1) / divisor
	if out["daily_question_goal"] != float64(expectedGoal) {
		t.Fatalf("want daily goal %d from 2 remaining / %d days, got %v", expectedGoal, divisor, out["daily_question_goal"])
	}
}
