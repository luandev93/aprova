package config

import "testing"

func TestLoadAllowsAsaasDisabled(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", "")
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "")

	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.AsaasAPIKey != "" || cfg.CheckoutCallbackBaseURL != "" {
		t.Fatalf("Asaas must remain disabled: %#v", cfg)
	}
}

func TestLoadRequiresCallbackBaseWhenAsaasEnabled(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", "sandbox-key")
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "")

	if _, err := Load(); err == nil {
		t.Fatal("expected callback base URL error")
	}
}

func TestLoadAcceptsAbsoluteCallbackBase(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", " sandbox-key ")
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "https://aprova.example/")

	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.AsaasAPIKey != "sandbox-key" {
		t.Fatalf("unexpected API key normalization: %q", cfg.AsaasAPIKey)
	}
	if cfg.CheckoutCallbackBaseURL != "https://aprova.example" {
		t.Fatalf("callback base = %q", cfg.CheckoutCallbackBaseURL)
	}
}
