package httpserver

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/luandev93/aprova/apps/api/internal/billing"
)

func TestPMPEPublicOfferRequiresCheckoutConfiguration(t *testing.T) {
	client, err := billing.NewAsaasSandboxClient("synthetic-readiness-key", nil)
	if err != nil {
		t.Fatal(err)
	}
	for _, runtime := range []*checkoutRuntime{
		nil,
		{},
		{client: client},
		{client: client, callbackBaseURL: "https://example.invalid"},
		{client: client, callbackBaseURL: "https://example.invalid", webhookToken: "short"},
		{client: client, callbackBaseURL: "https://example.invalid", webhookToken: "0123456789abcdef0123456789abcdef"},
	} {
		router := chi.NewRouter()
		router.Get("/{courseSlug}", publicOfferCheckoutHandler(nil, runtime))
		response := httptest.NewRecorder()
		router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/"+pmpePreparationSlug, nil))
		if response.Code != http.StatusServiceUnavailable || response.Header().Get("Cache-Control") != "no-store" {
			t.Fatalf("unconfigured checkout must not advertise acquisition: %d %s", response.Code, response.Body.String())
		}
	}
}

func TestRetiredOfferRemainsClosedWithoutCheckout(t *testing.T) {
	router := chi.NewRouter()
	router.Get("/{courseSlug}", publicOfferCheckoutHandler(nil, nil))
	response := httptest.NewRecorder()
	router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/"+closedExuPreparationSlug, nil))
	if response.Code != http.StatusNotFound {
		t.Fatalf("retired offer status: %d", response.Code)
	}
}
