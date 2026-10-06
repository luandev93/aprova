package config

import "testing"

const validWebhookToken = "0123456789abcdef0123456789abcdef"

func TestLoadAllowsAsaasDisabled(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", "")
	t.Setenv("ASAAS_WEBHOOK_TOKEN", "")
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "")

	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.AsaasAPIKey != "" || cfg.AsaasWebhookToken != "" || cfg.CheckoutCallbackBaseURL != "" {
		t.Fatalf("Asaas must remain disabled: %#v", cfg)
	}
}

func TestLoadRequiresCallbackBaseWhenAsaasEnabled(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", "sandbox-key")
	t.Setenv("ASAAS_WEBHOOK_TOKEN", validWebhookToken)
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "")

	if _, err := Load(); err == nil {
		t.Fatal("expected callback base URL error")
	}
}

func TestLoadRequiresStrongWebhookTokenWhenAsaasEnabled(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", "sandbox-key")
	t.Setenv("ASAAS_WEBHOOK_TOKEN", "too-short")
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "https://aprova.example")

	if _, err := Load(); err == nil {
		t.Fatal("expected webhook token validation error")
	}
}

func TestLoadAcceptsAbsoluteCallbackBase(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgresql://example")
	t.Setenv("FIREBASE_PROJECT_ID", "aprova-test")
	t.Setenv("ASAAS_API_KEY", " sandbox-key ")
	t.Setenv("ASAAS_WEBHOOK_TOKEN", validWebhookToken)
	t.Setenv("CHECKOUT_CALLBACK_BASE_URL", "https://aprova.example/")

	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.AsaasAPIKey != "sandbox-key" {
		t.Fatalf("unexpected API key normalization: %q", cfg.AsaasAPIKey)
	}
	if cfg.AsaasWebhookToken != validWebhookToken {
		t.Fatalf("webhook token normalization changed value")
	}
	if cfg.CheckoutCallbackBaseURL != "https://aprova.example" {
		t.Fatalf("callback base = %q", cfg.CheckoutCallbackBaseURL)
	}
}
