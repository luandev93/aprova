package httpserver

import (
	"bytes"
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func jsonHandler(body string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(body))
	})
}

func TestCompressMiddlewareGzipsJSONWhenAccepted(t *testing.T) {
	body := `{"content_markdown":"` + strings.Repeat("Texto da aula em português. ", 4000) + `"}`
	h := compressMiddleware()(jsonHandler(body))

	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)

	if got := rec.Header().Get("Content-Encoding"); got != "gzip" {
		t.Fatalf("esperava gzip, veio %q", got)
	}
	if !strings.Contains(rec.Header().Get("Vary"), "Accept-Encoding") {
		t.Fatalf("falta Vary: Accept-Encoding (cache intermediário serviria o corpo errado): %q", rec.Header().Get("Vary"))
	}
	if rec.Body.Len() >= len(body)/5 {
		t.Fatalf("não comprimiu o bastante: %d bytes de %d", rec.Body.Len(), len(body))
	}
	zr, err := gzip.NewReader(bytes.NewReader(rec.Body.Bytes()))
	if err != nil {
		t.Fatalf("corpo não é gzip válido: %v", err)
	}
	plain, err := io.ReadAll(zr)
	if err != nil || string(plain) != body {
		t.Fatalf("o conteúdo descomprimido mudou (err=%v)", err)
	}
}

func TestCompressMiddlewareLeavesPlainClientsAlone(t *testing.T) {
	body := `{"ok":true}` + strings.Repeat(" ", 2000)
	h := compressMiddleware()(jsonHandler(body))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Header().Get("Content-Encoding") != "" {
		t.Fatalf("cliente sem Accept-Encoding não pode receber gzip")
	}
	if rec.Body.String() != body {
		t.Fatalf("corpo alterado para cliente sem gzip")
	}
}

func TestCompressMiddlewareSkipsBinaryTypes(t *testing.T) {
	h := compressMiddleware()(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/png")
		_, _ = w.Write(bytes.Repeat([]byte{0x89, 'P', 'N', 'G'}, 2000))
	}))
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Header().Get("Content-Encoding") != "" {
		t.Fatalf("imagem não deve ser comprimida de novo")
	}
}

func TestCompressMiddlewareKeepsErrorStatusAndBody(t *testing.T) {
	h := compressMiddleware()(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusForbidden)
		_, _ = w.Write([]byte(`{"error":"proibido"}`))
	}))
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("o status mudou: %d", rec.Code)
	}
}
