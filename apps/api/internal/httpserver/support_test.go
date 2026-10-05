package httpserver

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func supportRequest(t *testing.T, handler http.Handler, payload map[string]string, remoteAddr string) *httptest.ResponseRecorder {
	t.Helper()
	body, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(http.MethodPost, "/api/support", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.RemoteAddr = remoteAddr
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	return rec
}

func TestSupportHandlerSendsValidatedMessage(t *testing.T) {
	var got supportMessage
	handler := supportHandler(func(input supportMessage) error {
		got = input
		return nil
	})

	rec := supportRequest(t, handler, map[string]string{
		"email":   "aluno@example.com",
		"message": "Preciso de ajuda para recuperar meu acesso.",
	}, "203.0.113.10:3210")

	if rec.Code != http.StatusAccepted {
		t.Fatalf("status = %d, want %d; body=%s", rec.Code, http.StatusAccepted, rec.Body.String())
	}
	if got.Email != "aluno@example.com" {
		t.Fatalf("email = %q", got.Email)
	}
	if got.IP != "203.0.113.10" {
		t.Fatalf("ip = %q", got.IP)
	}
}

func TestSupportHandlerRejectsShortMessage(t *testing.T) {
	called := false
	handler := supportHandler(func(input supportMessage) error {
		called = true
		return nil
	})

	rec := supportRequest(t, handler, map[string]string{
		"email":   "aluno@example.com",
		"message": "ajuda",
	}, "203.0.113.11:3210")

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
	if called {
		t.Fatal("sender should not be called")
	}
}

func TestSupportHandlerHoneypotPretendsSuccess(t *testing.T) {
	called := false
	handler := supportHandler(func(input supportMessage) error {
		called = true
		return nil
	})

	rec := supportRequest(t, handler, map[string]string{
		"email":   "bot@example.com",
		"message": "Mensagem automatizada longa o bastante.",
		"website": "https://spam.example",
	}, "203.0.113.12:3210")

	if rec.Code != http.StatusAccepted {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusAccepted)
	}
	if called {
		t.Fatal("sender should not be called for honeypot submission")
	}
}

func TestSupportHandlerRateLimitsByIP(t *testing.T) {
	handler := supportHandler(func(input supportMessage) error { return nil })
	payload := map[string]string{
		"email":   "aluno@example.com",
		"message": "Mensagem válida para testar o limite de envio.",
	}

	for i := 0; i < 3; i++ {
		rec := supportRequest(t, handler, payload, "203.0.113.13:3210")
		if rec.Code != http.StatusAccepted {
			t.Fatalf("request %d status = %d", i+1, rec.Code)
		}
	}
	rec := supportRequest(t, handler, payload, "203.0.113.13:3210")
	if rec.Code != http.StatusTooManyRequests {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusTooManyRequests)
	}
}

func TestSupportHandlerReportsUnavailableMailer(t *testing.T) {
	handler := supportHandler(func(input supportMessage) error { return errSupportEmailNotConfigured })
	rec := supportRequest(t, handler, map[string]string{
		"email":   "aluno@example.com",
		"message": "Mensagem válida quando o SMTP ainda não foi configurado.",
	}, "203.0.113.14:3210")
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusServiceUnavailable)
	}
}

func TestSupportHandlerReportsSenderFailure(t *testing.T) {
	handler := supportHandler(func(input supportMessage) error { return errors.New("smtp unavailable") })
	rec := supportRequest(t, handler, map[string]string{
		"email":   "aluno@example.com",
		"message": "Mensagem válida quando o servidor SMTP está indisponível.",
	}, "203.0.113.15:3210")
	if rec.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadGateway)
	}
}
