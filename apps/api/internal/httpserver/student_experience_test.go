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
