package httpserver

import (
	"context"
	"net/http"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

func TestSefazPeSimuladoRequiresModule(t *testing.T) {
	pool := testPool(t)
	fx := seedStudyFixture(t, pool)
	router := chi.NewRouter()
	router.Get("/", sefazpeSimuladoHandler(pool))

	code, _ := doJSON(t, router, http.MethodGet, "/", nil)
	if code != http.StatusUnauthorized {
		t.Fatalf("without login: want 401, got %d", code)
	}

	code, _ = doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/", nil)
	if code != http.StatusForbidden {
		t.Fatalf("without module: want 403, got %d", code)
	}

	var moduleID uuid.UUID
	if err := pool.QueryRow(context.Background(), `INSERT INTO modules (name, slug) VALUES ('SEFAZ PE','sefaz-pe') ON CONFLICT (slug) DO UPDATE SET is_active = true RETURNING id`).Scan(&moduleID); err != nil {
		t.Fatalf("ensure sefaz-pe module: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM modules WHERE slug = 'sefaz-pe' AND NOT EXISTS (SELECT 1 FROM courses WHERE module_id = $1)`, moduleID) })
	if _, err := pool.Exec(context.Background(), `INSERT INTO user_modules (user_id, module_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, fx.userID, moduleID); err != nil {
		t.Fatalf("grant sefaz-pe module: %v", err)
	}

	code, out := doAuthedJSONAs(t, router, fx.firebaseUID, http.MethodGet, "/", nil)
	if code != http.StatusOK {
		t.Fatalf("with module: want 200, got %d", code)
	}
	if out["total"] != 1638.0 {
		t.Fatalf("simulado total: want 1638, got %v", out["total"])
	}
	if out["excluded"] != 1314.0 {
		t.Fatalf("simulado excluded: want 1314, got %v", out["excluded"])
	}
	questions, _ := out["questions"].([]any)
	if len(questions) != 1638 {
		t.Fatalf("simulado questions: want 1638, got %d", len(questions))
	}
}
