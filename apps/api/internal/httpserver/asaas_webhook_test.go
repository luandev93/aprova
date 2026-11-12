package httpserver

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAsaasWebhookRejectsInvalidTokenBeforeDatabase(t *testing.T) {
	handler := asaasWebhookHandler(nil, "0123456789abcdef0123456789abcdef")
	req := httptest.NewRequest(http.MethodPost, "/api/webhooks/asaas", strings.NewReader(`{"id":"evt-1","event":"CHECKOUT_PAID","checkout":{"id":"chk-1"}}`))
	req.Header.Set("asaas-access-token", "wrong-token")
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want %d; body=%s", res.Code, http.StatusUnauthorized, res.Body.String())
	}
}

func TestAsaasWebhookRejectsIncompleteCheckoutBeforeDatabase(t *testing.T) {
	const token = "0123456789abcdef0123456789abcdef"
	handler := asaasWebhookHandler(nil, token)
	req := httptest.NewRequest(http.MethodPost, "/api/webhooks/asaas", strings.NewReader(`{"id":"evt-1","event":"CHECKOUT_PAID","checkout":{}}`))
	req.Header.Set("asaas-access-token", token)
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d; body=%s", res.Code, http.StatusBadRequest, res.Body.String())
	}
}

func TestAsaasWebhookRejectsIncompletePaymentBeforeDatabase(t *testing.T) {
	const token = "0123456789abcdef0123456789abcdef"
	handler := asaasWebhookHandler(nil, token)
	req := httptest.NewRequest(http.MethodPost, "/api/webhooks/asaas", strings.NewReader(`{"id":"evt-2","event":"PAYMENT_REFUNDED","payment":{"id":"pay-1","value":49.90}}`))
	req.Header.Set("asaas-access-token", token)
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d; body=%s", res.Code, http.StatusBadRequest, res.Body.String())
	}
}

func TestAsaasWebhookIgnoresUnknownEventBeforeDatabase(t *testing.T) {
	const token = "0123456789abcdef0123456789abcdef"
	handler := asaasWebhookHandler(nil, token)
	req := httptest.NewRequest(http.MethodPost, "/api/webhooks/asaas", strings.NewReader(`{"id":"evt-1","event":"CHECKOUT_FUTURE_EVENT","checkout":{"id":"chk-1"}}`))
	req.Header.Set("asaas-access-token", token)
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)
	if res.Code != http.StatusOK || !strings.Contains(res.Body.String(), `"ignored"`) {
		t.Fatalf("status=%d body=%s", res.Code, res.Body.String())
	}
}

func TestClassifyAsaasPaymentEvents(t *testing.T) {
	for event, wantAction := range map[string]string{
		"PAYMENT_CONFIRMED":            "confirmed",
		"PAYMENT_RECEIVED":             "confirmed",
		"PAYMENT_REFUNDED":             "refunded",
		"PAYMENT_CHARGEBACK_REQUESTED": "disputed",
	} {
		kind, action := classifyAsaasWebhook(event)
		if kind != asaasWebhookPayment || action == nil || string(*action) != wantAction {
			t.Fatalf("%s => kind=%v action=%v", event, kind, action)
		}
	}
	kind, action := classifyAsaasWebhook("PAYMENT_PARTIALLY_REFUNDED")
	if kind != asaasWebhookPayment || action != nil {
		t.Fatalf("partial refund must be audited without revocation")
	}
}

func TestAsaasPaymentValueCents(t *testing.T) {
	for raw, want := range map[string]int32{"49.90": 4990, "49.9": 4990, "49": 4900, "0": 0} {
		got, err := asaasPaymentValueCents(json.Number(raw))
		if err != nil || got != want {
			t.Fatalf("%s => %d, %v; want %d", raw, got, err, want)
		}
	}
	for _, raw := range []string{"-1", "1.001", "not-a-number"} {
		if _, err := asaasPaymentValueCents(json.Number(raw)); err == nil {
			t.Fatalf("%s should fail", raw)
		}
	}
}
