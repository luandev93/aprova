package httpserver

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"github.com/luandev93/aprova/apps/api/internal/auth"
)

func TestPositiveInt(t *testing.T) {
	tests := []struct {
		name     string
		raw      string
		fallback int
		maximum  int
		want     int
	}{
		{name: "empty", raw: "", fallback: 20, maximum: 100, want: 20},
		{name: "invalid", raw: "abc", fallback: 20, maximum: 100, want: 20},
		{name: "zero", raw: "0", fallback: 20, maximum: 100, want: 20},
		{name: "valid", raw: "35", fallback: 20, maximum: 100, want: 35},
		{name: "clamped", raw: "250", fallback: 20, maximum: 100, want: 100},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if got := positiveInt(test.raw, test.fallback, test.maximum); got != test.want {
				t.Fatalf("positiveInt(%q): want %d, got %d", test.raw, test.want, got)
			}
		})
	}
}

func TestValidPaymentStatus(t *testing.T) {
	for _, status := range []string{"pending", "partial", "paid", "test"} {
		if !validPaymentStatus(status) {
			t.Fatalf("expected %q to be valid", status)
		}
	}
	for _, status := range []string{"", "active", "PAID"} {
		if validPaymentStatus(status) {
			t.Fatalf("expected %q to be invalid", status)
		}
	}
}

func TestAdminOnlyUsesVerifiedEmail(t *testing.T) {
	t.Setenv("APROVA_ADMIN_EMAIL", "")
	next := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	handler := adminOnly(next)

	tests := []struct {
		name  string
		email string
		want  int
	}{
		{name: "admin exact", email: "luandev93@gmail.com", want: http.StatusNoContent},
		{name: "admin normalized", email: " LUANDEV93@GMAIL.COM ", want: http.StatusNoContent},
		{name: "student", email: "aluno@example.com", want: http.StatusForbidden},
		{name: "missing identity", email: "", want: http.StatusForbidden},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/admin/students", nil)
			if test.email != "" {
				req = req.WithContext(auth.WithUser(req.Context(), auth.User{UID: "test", Email: test.email}))
			}
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			if rec.Code != test.want {
				t.Fatalf("want status %d, got %d", test.want, rec.Code)
			}
		})
	}
}

func TestAdminOnlyUsesConfiguredSyntheticIdentity(t *testing.T) {
	t.Setenv("APROVA_ADMIN_EMAIL", " H22-HOMOLOG-ADMIN@EXAMPLE.INVALID ")
	next := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })
	handler := adminOnly(next)
	for _, test := range []struct {
		email string
		want  int
	}{
		{"h22-homolog-admin@example.invalid", http.StatusNoContent},
		{" H22-HOMOLOG-ADMIN@EXAMPLE.INVALID ", http.StatusNoContent},
		{adminEmail, http.StatusForbidden},
		{"aluno@example.invalid", http.StatusForbidden},
		{"", http.StatusForbidden},
	} {
		t.Run(test.email, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/admin/harrison-22e", nil)
			if test.email != "" {
				req = req.WithContext(auth.WithUser(req.Context(), auth.User{UID: "synthetic", Email: test.email}))
			}
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			if rec.Code != test.want {
				t.Fatalf("want status %d, got %d", test.want, rec.Code)
			}
		})
	}
}

func TestAdminEmailWhitespaceKeepsProductionDefault(t *testing.T) {
	t.Setenv("APROVA_ADMIN_EMAIL", " \t ")
	if got := adminAccountEmail(); got != adminEmail {
		t.Fatalf("blank configuration changed the default administrator")
	}
}

func TestAdminStudentMonitoring(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()
	firebaseUID := fmt.Sprintf("admin-monitoring-%d", os.Getpid())
	email := fmt.Sprintf("monitoring-%d@example.com", os.Getpid())

	var userID string
	if err := pool.QueryRow(ctx, `
		INSERT INTO users (firebase_uid, email, display_name, role)
		VALUES ($1, $2, 'Aluno Monitorado', 'student') RETURNING id`, firebaseUID, email).Scan(&userID); err != nil {
		t.Fatalf("create student fixture: %v", err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(ctx, "DELETE FROM users WHERE id = $1", userID) })

	if _, err := pool.Exec(ctx, `
		INSERT INTO user_study_time (user_id, study_date, seconds)
		VALUES ($1, CURRENT_DATE, 900), ($1, CURRENT_DATE - 1, 1800)`, userID); err != nil {
		t.Fatalf("create study fixture: %v", err)
	}

	router := adminStudentsRouter(pool)
	code, list := doJSON(t, router, http.MethodGet, "/?q="+email, nil)
	if code != http.StatusOK {
		t.Fatalf("list students: want 200, got %d (%v)", code, list)
	}
	students, ok := list["students"].([]any)
	if !ok || len(students) != 1 {
		t.Fatalf("list students: want one result, got %v", list)
	}
	student := students[0].(map[string]any)
	if student["payment_status"] != "pending" {
		t.Fatalf("list students: want pending payment status, got %v", student["payment_status"])
	}
	if student["study_seconds_total"].(float64) != 2700 {
		t.Fatalf("list students: want 2700 seconds, got %v", student["study_seconds_total"])
	}
	// The current admin API/UI displays last_activity_at, not an is_online flag.
	// Compare the persisted timestamp instead of relying on wall-clock timing.
	assertActivity := func() {
		t.Helper()
		var expected time.Time
		if err := pool.QueryRow(ctx, "SELECT MAX(updated_at) FROM user_study_time WHERE user_id=$1", userID).Scan(&expected); err != nil {
			t.Fatal(err)
		}
		raw, ok := student["last_activity_at"].(string)
		if !ok {
			t.Fatalf("list students: want recorded activity timestamp, got %v", student["last_activity_at"])
		}
		actual, err := time.Parse(time.RFC3339Nano, raw)
		if err != nil || !actual.Equal(expected) {
			t.Fatalf("list students: activity = %q, want %s (parse error %v)", raw, expected, err)
		}
	}
	assertActivity()

	if _, err := pool.Exec(ctx, `UPDATE user_study_time SET updated_at = now() - INTERVAL '3 minutes' WHERE user_id = $1`, userID); err != nil {
		t.Fatalf("age activity timestamp: %v", err)
	}
	code, list = doJSON(t, router, http.MethodGet, "/?q="+email, nil)
	if code != http.StatusOK {
		t.Fatalf("refresh students after activity update: want 200, got %d (%v)", code, list)
	}
	students = list["students"].([]any)
	student = students[0].(map[string]any)
	assertActivity()

	code, updated := doJSON(t, router, http.MethodPut, "/"+userID+"/payment-status", map[string]any{"payment_status": "partial"})
	if code != http.StatusOK || updated["payment_status"] != "partial" {
		t.Fatalf("update payment status: want partial, got %d (%v)", code, updated)
	}

	code, detail := doJSON(t, router, http.MethodGet, "/"+userID+"?days=30", nil)
	if code != http.StatusOK {
		t.Fatalf("student detail: want 200, got %d (%v)", code, detail)
	}
	metrics := detail["metrics"].(map[string]any)
	if metrics["study_seconds_today"].(float64) != 900 {
		t.Fatalf("student detail: want 900 seconds today, got %v", metrics["study_seconds_today"])
	}
}
