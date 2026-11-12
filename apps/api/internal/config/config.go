// Package config loads runtime configuration from environment variables.
package config

import (
	"fmt"
	"net/url"
	"os"
	"strings"
)

type Config struct {
	Port                    string
	DatabaseURL             string
	FirebaseProjectID       string
	FirebaseCredentialsPath string
	AllowedOrigins          []string
	AsaasAPIKey             string
	AsaasEnvironment        string
	AsaasWebhookToken       string
	CheckoutCallbackBaseURL string
}

func Load() (Config, error) {
	cfg := Config{
		Port:                    getEnv("PORT", "8080"),
		DatabaseURL:             os.Getenv("DATABASE_URL"),
		FirebaseProjectID:       os.Getenv("FIREBASE_PROJECT_ID"),
		FirebaseCredentialsPath: os.Getenv("FIREBASE_CREDENTIALS_PATH"),
		AllowedOrigins:          splitCSV(getEnv("ALLOWED_ORIGINS", "http://localhost:3000")),
		AsaasAPIKey:             strings.TrimSpace(os.Getenv("ASAAS_API_KEY")),
		AsaasEnvironment:        strings.ToLower(strings.TrimSpace(getEnv("ASAAS_ENVIRONMENT", "sandbox"))),
		AsaasWebhookToken:       strings.TrimSpace(os.Getenv("ASAAS_WEBHOOK_TOKEN")),
		CheckoutCallbackBaseURL: strings.TrimRight(strings.TrimSpace(os.Getenv("CHECKOUT_CALLBACK_BASE_URL")), "/"),
	}

	if cfg.DatabaseURL == "" {
		return cfg, fmt.Errorf("DATABASE_URL is required")
	}
	if cfg.FirebaseProjectID == "" {
		return cfg, fmt.Errorf("FIREBASE_PROJECT_ID is required")
	}
	if cfg.AsaasEnvironment != "sandbox" && cfg.AsaasEnvironment != "production" {
		return cfg, fmt.Errorf("ASAAS_ENVIRONMENT must be sandbox or production")
	}
	if cfg.AsaasAPIKey != "" {
		if cfg.CheckoutCallbackBaseURL == "" {
			return cfg, fmt.Errorf("CHECKOUT_CALLBACK_BASE_URL is required when ASAAS_API_KEY is configured")
		}
		parsed, err := url.Parse(cfg.CheckoutCallbackBaseURL)
		if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Host == "" {
			return cfg, fmt.Errorf("CHECKOUT_CALLBACK_BASE_URL must be an absolute http(s) URL")
		}
		if len(cfg.AsaasWebhookToken) < 32 || len(cfg.AsaasWebhookToken) > 255 || strings.ContainsAny(cfg.AsaasWebhookToken, " \t\r\n") {
			return cfg, fmt.Errorf("ASAAS_WEBHOOK_TOKEN must contain 32 to 255 non-whitespace characters when ASAAS_API_KEY is configured")
		}
	}

	return cfg, nil
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func splitCSV(v string) []string {
	var out []string
	for _, part := range strings.Split(v, ",") {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			out = append(out, trimmed)
		}
	}
	return out
}
