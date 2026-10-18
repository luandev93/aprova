package httpserver

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

func doSessionGuardRequest(t *testing.T, h http.Handler, user auth.User) (int, map[string]any) {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req = req.WithContext(auth.WithUser(req.Context(), user))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)

	var body map[string]any
	if rec.Body.Len() > 0 {
		if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
			t.Fatalf("decode response %q: %v", rec.Body.String(), err)
		}
	}
	return rec.Code, body
}

func TestSingleActiveLoginMiddleware(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	pid := os.Getpid()
	uid := fmt.Sprintf("single-login-%d", pid)
	email := fmt.Sprintf("single-login-%d@example.com", pid)

	var userID string
	if err := pool.QueryRow(ctx, `
		INSERT INTO users (firebase_uid, email)
		VALUES ($1, $2)
		RETURNING id
	`, uid, email).Scan(&userID); err != nil {
		t.Fatalf("seed user: %v", err)
	}
	t.Cleanup(func() { pool.Exec(context.Background(), `DELETE FROM users WHERE id = $1`, userID) })

	next := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	guarded := singleActiveLoginMiddleware(pool)(next)

	code, body := doSessionGuardRequest(t, guarded, auth.User{UID: uid, Email: email, AuthTime: 100})
	if code != http.StatusOK || body["ok"] != true {
		t.Fatalf("first login: want 200, got %d (%v)", code, body)
	}

	var active int64
	if err := pool.QueryRow(ctx, `SELECT active_auth_time FROM users WHERE id = $1`, userID).Scan(&active); err != nil {
		t.Fatalf("read active_auth_time: %v", err)
	}
	if active != 100 {
		t.Fatalf("first login: want active_auth_time=100, got %d", active)
	}

	code, _ = doSessionGuardRequest(t, guarded, auth.User{UID: uid, Email: email, AuthTime: 100})
	if code != http.StatusOK {
		t.Fatalf("same Firebase session must remain valid, got %d", code)
	}

	code, _ = doSessionGuardRequest(t, guarded, auth.User{UID: uid, Email: email, AuthTime: 200})
	if code != http.StatusOK {
		t.Fatalf("newer login: want 200, got %d", code)
	}

	code, body = doSessionGuardRequest(t, guarded, auth.User{UID: uid, Email: email, AuthTime: 100})
	if code != http.StatusConflict {
		t.Fatalf("older login after replacement: want 409, got %d (%v)", code, body)
	}
	if body["code"] != sessionReplacedCode {
		t.Fatalf("older login: want code=%s, got %v", sessionReplacedCode, body)
	}

	if err := pool.QueryRow(ctx, `SELECT active_auth_time FROM users WHERE id = $1`, userID).Scan(&active); err != nil {
		t.Fatalf("read final active_auth_time: %v", err)
	}
	if active != 200 {
		t.Fatalf("replacement: want active_auth_time=200, got %d", active)
	}
}

func TestSingleActiveLoginMiddlewareKeepsAdminOperational(t *testing.T) {
	pool := testPool(t)
	next := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	guarded := singleActiveLoginMiddleware(pool)(next)

	code, body := doSessionGuardRequest(t, guarded, auth.User{
		UID:      "admin-test-uid",
		Email:    adminEmail,
		AuthTime: 1,
	})
	if code != http.StatusOK || body["ok"] != true {
		t.Fatalf("admin should bypass student session limit, got %d (%v)", code, body)
	}
}
