package billing

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAsaasCreateCheckout(t *testing.T) {
	const apiKey = "$aact_hmlg_test_only"
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			t.Fatalf("method = %s, want POST", r.Method)
		}
		if r.URL.Path != "/checkouts" {
			t.Fatalf("path = %s, want /checkouts", r.URL.Path)
		}
		if got := r.Header.Get("access_token"); got != apiKey {
			t.Fatalf("access_token = %q", got)
		}
		if got := r.Header.Get("Authorization"); got != "" {
			t.Fatalf("Authorization must be empty, got %q", got)
		}
		if got := r.Header.Get("User-Agent"); !strings.Contains(got, "APROVA") {
			t.Fatalf("User-Agent = %q", got)
		}

		var body struct {
			BillingTypes      []string `json:"billingTypes"`
			ChargeTypes       []string `json:"chargeTypes"`
			MinutesToExpire   int      `json:"minutesToExpire"`
			ExternalReference string   `json:"externalReference"`
			Items             []struct {
				Quantity int         `json:"quantity"`
				Value    json.Number `json:"value"`
			} `json:"items"`
		}
		decoder := json.NewDecoder(r.Body)
		decoder.UseNumber()
		if err := decoder.Decode(&body); err != nil {
			t.Fatalf("decode request: %v", err)
		}
		if body.ExternalReference != "order-123" {
			t.Fatalf("externalReference = %q", body.ExternalReference)
		}
		if body.MinutesToExpire != 60 {
			t.Fatalf("minutesToExpire = %d", body.MinutesToExpire)
		}
		if len(body.BillingTypes) != 2 || body.BillingTypes[0] != "PIX" || body.BillingTypes[1] != "CREDIT_CARD" {
			t.Fatalf("billingTypes = %#v", body.BillingTypes)
		}
		if len(body.ChargeTypes) != 1 || body.ChargeTypes[0] != "DETACHED" {
			t.Fatalf("chargeTypes = %#v", body.ChargeTypes)
		}
		if len(body.Items) != 1 || body.Items[0].Quantity != 1 {
			t.Fatalf("items = %#v", body.Items)
		}
		if body.Items[0].Value.String() != "49.90" {
			t.Fatalf("value = %s, want 49.90", body.Items[0].Value)
		}

		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(map[string]string{"id": "checkout-abc"}); err != nil {
			t.Fatalf("encode response: %v", err)
		}
	}))
	defer server.Close()

	client, err := newAsaasClient(server.URL, apiKey, defaultAsaasUserAgent, server.Client())
	if err != nil {
		t.Fatal(err)
	}
	checkout, err := client.CreateCheckout(context.Background(), AsaasCheckoutRequest{
		ExternalReference: "order-123",
		ItemName:          "Preparatório APROVA",
		ItemDescription:   "Acesso temporário",
		AmountCents:       4990,
		MinutesToExpire:   60,
		SuccessURL:        "https://aprova.example/compra/sucesso",
		CancelURL:         "https://aprova.example/compra/cancelada",
		ExpiredURL:        "https://aprova.example/compra/expirada",
	})
	if err != nil {
		t.Fatal(err)
	}
	if checkout.ID != "checkout-abc" {
		t.Fatalf("checkout ID = %q", checkout.ID)
	}
}

func TestCheckoutURL(t *testing.T) {
	got, err := CheckoutURL("checkout abc+123")
	if err != nil {
		t.Fatal(err)
	}
	if got != "https://asaas.com/checkoutSession/show?id=checkout+abc%2B123" {
		t.Fatalf("checkout URL = %q", got)
	}
	if _, err := CheckoutURL("   "); err == nil {
		t.Fatal("expected empty checkout id error")
	}
}

func TestNewAsaasClientRequiresAPIKey(t *testing.T) {
	if _, err := NewAsaasSandboxClient("", nil); err == nil {
		t.Fatal("expected missing API key error")
	}
}

func TestAsaasCreateCheckoutRejectsInvalidInputBeforeHTTP(t *testing.T) {
	called := false
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		called = true
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer server.Close()

	client, err := newAsaasClient(server.URL, "test-key", defaultAsaasUserAgent, server.Client())
	if err != nil {
		t.Fatal(err)
	}
	_, err = client.CreateCheckout(context.Background(), AsaasCheckoutRequest{
		ExternalReference: "order-123",
		ItemName:          "Preparatório",
		AmountCents:       0,
		MinutesToExpire:   60,
		SuccessURL:        "https://aprova.example/sucesso",
		CancelURL:         "https://aprova.example/cancelada",
		ExpiredURL:        "https://aprova.example/expirada",
	})
	if err == nil {
		t.Fatal("expected validation error")
	}
	if called {
		t.Fatal("HTTP server must not be called for invalid input")
	}
}

func TestAsaasCreateCheckoutDoesNotExposeErrorBody(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusUnauthorized)
		_, _ = w.Write([]byte("provider-sensitive-payload"))
	}))
	defer server.Close()

	client, err := newAsaasClient(server.URL, "test-key", defaultAsaasUserAgent, server.Client())
	if err != nil {
		t.Fatal(err)
	}
	_, err = client.CreateCheckout(context.Background(), AsaasCheckoutRequest{
		ExternalReference: "order-123",
		ItemName:          "Preparatório",
		AmountCents:       4990,
		MinutesToExpire:   60,
		SuccessURL:        "https://aprova.example/sucesso",
		CancelURL:         "https://aprova.example/cancelada",
		ExpiredURL:        "https://aprova.example/expirada",
	})
	if err == nil {
		t.Fatal("expected provider error")
	}
	if strings.Contains(err.Error(), "provider-sensitive-payload") {
		t.Fatalf("provider response leaked in error: %v", err)
	}
}

func TestAsaasEnvironmentSelectsOfficialEndpoint(t *testing.T) {
	for _, tc := range []struct{ environment, want string }{
		{"", AsaasSandboxBaseURL},
		{"sandbox", AsaasSandboxBaseURL},
		{" production ", AsaasProductionBaseURL},
	} {
		client, err := NewAsaasClient("synthetic-key", tc.environment, nil)
		if err != nil {
			t.Fatal(err)
		}
		if client.baseURL != tc.want {
			t.Fatalf("environment %q: endpoint = %q, want %q", tc.environment, client.baseURL, tc.want)
		}
		if client.IsProduction() != (tc.want == AsaasProductionBaseURL) {
			t.Fatalf("incorrect production readiness for %q", tc.environment)
		}
	}
	for _, environment := range []string{"live", "https://example.invalid"} {
		if _, err := NewAsaasClient("synthetic-key", environment, nil); err == nil {
			t.Fatalf("expected rejection of %q", environment)
		}
	}
	if _, err := NewAsaasClient("", "production", nil); err == nil {
		t.Fatal("production still requires a key")
	}
	var missing *AsaasClient
	if missing.IsProduction() {
		t.Fatal("nil client cannot be production-ready")
	}
}
