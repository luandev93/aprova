package httpserver

import (
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/mail"
	"net/smtp"
	"os"
	"strings"
	"sync"
	"time"
)

const (
	defaultSupportEmail = "contato@oaprovado.com.br"
	maxSupportMessage   = 500
)

var errSupportEmailNotConfigured = errors.New("support email is not configured")

type supportMessage struct {
	Email     string `json:"email"`
	Message   string `json:"message"`
	Honeypot  string `json:"website"`
	IP        string `json:"-"`
	UserAgent string `json:"-"`
}

type supportSender func(supportMessage) error

type supportRateLimiter struct {
	mu      sync.Mutex
	entries map[string][]time.Time
}

func newSupportRateLimiter() *supportRateLimiter {
	return &supportRateLimiter{entries: make(map[string][]time.Time)}
}

func (l *supportRateLimiter) allow(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	const window = 10 * time.Minute
	const limit = 3
	cutoff := now.Add(-window)

	times := l.entries[key]
	kept := times[:0]
	for _, sentAt := range times {
		if sentAt.After(cutoff) {
			kept = append(kept, sentAt)
		}
	}
	if len(kept) >= limit {
		l.entries[key] = kept
		return false
	}
	l.entries[key] = append(kept, now)
	return true
}

func supportHandler(sender supportSender) http.HandlerFunc {
	limiter := newSupportRateLimiter()

	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeError(w, http.StatusMethodNotAllowed, "method not allowed")
			return
		}

		var input supportMessage
		if err := decodeJSON(r, &input); err != nil {
			writeError(w, http.StatusBadRequest, "mensagem inválida")
			return
		}

		// Invisible field used as a low-cost bot trap. Pretend success so bots do
		// not learn how the form is protected.
		if strings.TrimSpace(input.Honeypot) != "" {
			writeJSON(w, http.StatusAccepted, map[string]bool{"ok": true})
			return
		}

		input.Email = strings.TrimSpace(input.Email)
		input.Message = strings.TrimSpace(input.Message)
		if len([]rune(input.Message)) < 10 || len([]rune(input.Message)) > maxSupportMessage {
			writeError(w, http.StatusBadRequest, "a mensagem deve ter entre 10 e 500 caracteres")
			return
		}
		if input.Email != "" {
			address, err := mail.ParseAddress(input.Email)
			if err != nil || !strings.Contains(address.Address, "@") {
				writeError(w, http.StatusBadRequest, "e-mail inválido")
				return
			}
			input.Email = address.Address
		}

		ip, _, err := net.SplitHostPort(r.RemoteAddr)
		if err != nil {
			ip = r.RemoteAddr
		}
		if ip == "" {
			ip = "unknown"
		}
		if !limiter.allow(ip, time.Now()) {
			writeError(w, http.StatusTooManyRequests, "muitas mensagens em pouco tempo; tente novamente em alguns minutos")
			return
		}

		input.IP = ip
		input.UserAgent = r.UserAgent()
		if err := sender(input); err != nil {
			if errors.Is(err, errSupportEmailNotConfigured) {
				writeError(w, http.StatusServiceUnavailable, "canal de suporte temporariamente indisponível")
				return
			}
			writeError(w, http.StatusBadGateway, "não foi possível enviar a mensagem agora")
			return
		}

		writeJSON(w, http.StatusAccepted, map[string]bool{"ok": true})
	}
}

func sendSupportEmail(input supportMessage) error {
	host := strings.TrimSpace(os.Getenv("SMTP_HOST"))
	port := strings.TrimSpace(os.Getenv("SMTP_PORT"))
	username := strings.TrimSpace(os.Getenv("SMTP_USERNAME"))
	password := os.Getenv("SMTP_PASSWORD")
	from := strings.TrimSpace(os.Getenv("SMTP_FROM"))
	to := strings.TrimSpace(os.Getenv("SUPPORT_EMAIL"))

	if port == "" {
		port = "587"
	}
	if from == "" {
		from = username
	}
	if to == "" {
		to = defaultSupportEmail
	}
	if host == "" || from == "" || to == "" {
		return errSupportEmailNotConfigured
	}

	fromAddr, err := mail.ParseAddress(from)
	if err != nil {
		return fmt.Errorf("invalid SMTP_FROM: %w", err)
	}
	toAddr, err := mail.ParseAddress(to)
	if err != nil {
		return fmt.Errorf("invalid SUPPORT_EMAIL: %w", err)
	}

	headers := []string{
		"From: " + fromAddr.Address,
		"To: " + toAddr.Address,
		"Subject: Suporte APROVA - nova mensagem",
		"MIME-Version: 1.0",
		"Content-Type: text/plain; charset=UTF-8",
	}
	if input.Email != "" {
		headers = append(headers, "Reply-To: "+input.Email)
	}

	body := strings.Join([]string{
		"Nova mensagem enviada pelo suporte rápido do APROVA.",
		"",
		"E-mail informado: " + valueOr(input.Email, "não informado"),
		"IP: " + valueOr(input.IP, "não disponível"),
		"Navegador: " + valueOr(input.UserAgent, "não disponível"),
		"",
		"Mensagem:",
		input.Message,
	}, "\r\n")
	payload := []byte(strings.Join(headers, "\r\n") + "\r\n\r\n" + body + "\r\n")

	var auth smtp.Auth
	if username != "" {
		if password == "" {
			return errSupportEmailNotConfigured
		}
		auth = smtp.PlainAuth("", username, password, host)
	}

	if err := smtp.SendMail(net.JoinHostPort(host, port), auth, fromAddr.Address, []string{toAddr.Address}, payload); err != nil {
		return fmt.Errorf("send support email: %w", err)
	}
	return nil
}

func valueOr(value, fallback string) string {
	if strings.TrimSpace(value) == "" {
		return fallback
	}
	return value
}
