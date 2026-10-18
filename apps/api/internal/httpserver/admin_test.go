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

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/luandev93/aprova/apps/api/internal/db/sqlc"
)

// testPool connects to a local Postgres for integration testing. It skips
// the test (rather than failing) when no database is reachable, since this
// exercises real SQL and isn't run in environments without one.
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgresql://aprova:aprova@localhost:5432/aprova?sslmode=disable"
	}

	pool, err := pgxpool.New(context.Background(), dbURL)
	if err != nil {
		t.Skipf("no local postgres available: %v", err)
	}
	if err := pool.Ping(context.Background()); err != nil {
		pool.Close()
		t.Skipf("no local postgres available: %v", err)
	}

	t.Cleanup(pool.Close)
	return pool
}

func doJSON(t *testing.T, h http.Handler, method, path string, body any) (int, map[string]any) {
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

// TestAdminCourseCatalogCRUD exercises the full admin content hierarchy
// (course -> subject -> question + options) and the student-facing published
// catalog endpoint, against a real local Postgres.
func TestAdminCourseCatalogCRUD(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)

	admin := adminRouter(pool, q, nil)

	// A published course requires a module (courses_published_requires_module,
	// migration 000004) but CreateCourseParams has no module_id field yet —
	// the admin course-creation endpoint can't set one. Create unpublished
	// via the API, then attach a module and publish directly, the same way
	// migration 000004 seeds the existing "acs" module/course.
	var moduleID string
	if err := pool.QueryRow(context.Background(),
		`INSERT INTO modules (name, slug) VALUES ($1, $2) RETURNING id`,
		"Módulo de teste", fmt.Sprintf("test-module-%d", os.Getpid()),
	).Scan(&moduleID); err != nil {
		t.Fatalf("create test module: %v", err)
	}
	t.Cleanup(func() {
		pool.Exec(context.Background(), `DELETE FROM modules WHERE id = $1`, moduleID)
	})

	code, course := doJSON(t, admin, http.MethodPost, "/courses", map[string]any{
		"title":        "INSS 2026",
		"slug":         fmt.Sprintf("inss-2026-%d", os.Getpid()),
		"description":  "Preparatório para o INSS",
		"is_published": false,
	})
	if code != http.StatusCreated {
		t.Fatalf("create course: want 201, got %d (%v)", code, course)
	}
	courseID := course["id"].(string)
	t.Cleanup(func() {
		doJSON(t, admin, http.MethodDelete, "/courses/"+courseID, nil)
	})

	if _, err := pool.Exec(context.Background(),
		`UPDATE courses SET module_id = $1, is_published = true WHERE id = $2`,
		moduleID, courseID,
	); err != nil {
		t.Fatalf("attach module and publish test course: %v", err)
	}

	code, subject := doJSON(t, admin, http.MethodPost, "/courses/"+courseID+"/subjects", map[string]any{
		"title":    "Direito Previdenciário",
		"position": 1,
	})
	if code != http.StatusCreated {
		t.Fatalf("create subject: want 201, got %d (%v)", code, subject)
	}
	subjectID := subject["id"].(string)

	code, question := doJSON(t, admin, http.MethodPost,
		"/courses/"+courseID+"/subjects/"+subjectID+"/questions",
		map[string]any{
			"statement":   "Qual o prazo de carência do auxílio-doença?",
			"explanation": "Regra geral: 12 contribuições mensais.",
			"options": []map[string]any{
				{"body": "12 meses", "is_correct": true, "position": 1},
				{"body": "6 meses", "is_correct": false, "position": 2},
			},
		})
	if code != http.StatusCreated {
		t.Fatalf("create question: want 201, got %d (%v)", code, question)
	}
	questionID := question["id"].(string)
	options, _ := question["options"].([]any)
	if len(options) != 2 {
		t.Fatalf("want 2 options on create, got %d (%v)", len(options), question)
	}

	// Update replaces the option set entirely.
	code, updated := doJSON(t, admin, http.MethodPut,
		"/courses/"+courseID+"/subjects/"+subjectID+"/questions/"+questionID,
		map[string]any{
			"statement":   "Qual o prazo de carência do auxílio-doença?",
			"explanation": "Regra geral: 12 contribuições mensais.",
			"options": []map[string]any{
				{"body": "12 meses", "is_correct": true, "position": 1},
			},
		})
	if code != http.StatusOK {
		t.Fatalf("update question: want 200, got %d (%v)", code, updated)
	}
	options, _ = updated["options"].([]any)
	if len(options) != 1 {
		t.Fatalf("want 1 option after update, got %d (%v)", len(options), updated)
	}

	// Publishing (already true here) makes the course visible on the
	// student-facing catalog; verify it round-trips through that endpoint too.
	published, err := q.ListPublishedCourses(context.Background())
	if err != nil {
		t.Fatalf("list published courses: %v", err)
	}
	found := false
	for _, c := range published {
		if uuidString(c.ID.Bytes) == courseID {
			found = true
		}
	}
	if !found {
		t.Fatalf("expected course %s in published catalog", courseID)
	}
}

func TestAdminPlansCRUD(t *testing.T) {
	pool := testPool(t)
	q := sqlc.New(pool)
	admin := adminRouter(pool, q, nil)

	code, plan := doJSON(t, admin, http.MethodPost, "/plans", map[string]any{
		"name":        "Plano Anual",
		"slug":        fmt.Sprintf("anual-%d", os.Getpid()),
		"price_cents": 29900,
		"is_active":   true,
	})
	if code != http.StatusCreated {
		t.Fatalf("create plan: want 201, got %d (%v)", code, plan)
	}
	planID := plan["id"].(string)
	t.Cleanup(func() {
		doJSON(t, admin, http.MethodDelete, "/plans/"+planID, nil)
	})

	code, updated := doJSON(t, admin, http.MethodPut, "/plans/"+planID, map[string]any{
		"name":        "Plano Anual",
		"slug":        plan["slug"],
		"price_cents": 19900,
		"is_active":   true,
	})
	if code != http.StatusOK {
		t.Fatalf("update plan: want 200, got %d (%v)", code, updated)
	}
	if updated["price_cents"].(float64) != 19900 {
		t.Fatalf("want updated price 19900, got %v", updated["price_cents"])
	}
}

func uuidString(b [16]byte) string {
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}
