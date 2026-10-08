package httpserver

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestPurchaseLegalGuardRejectsMissingVersionsOnMountedOrderRoute(t *testing.T) {
	nextCalled := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nextCalled = true
		w.WriteHeader(http.StatusTeapot)
	})
	handler := purchaseLegalVersionGuard(nil)(next)
	req := httptest.NewRequest(http.MethodPost, "/api/orders", strings.NewReader(`{"request_id":"00000000-0000-4000-8000-000000000001","module_id":"00000000-0000-4000-8000-000000000002","accept_legal":true}`))
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)

	if nextCalled {
		t.Fatal("order route bypassed purchase legal guard")
	}
	if res.Code != http.StatusConflict {
		t.Fatalf("status=%d, want %d; body=%s", res.Code, http.StatusConflict, res.Body.String())
	}
}

func TestPurchaseLegalGuardDoesNotBlockCheckoutRetryRoute(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusTeapot) })
	handler := purchaseLegalVersionGuard(nil)(next)
	req := httptest.NewRequest(http.MethodPost, "/api/orders/00000000-0000-4000-8000-000000000001/checkout", nil)
	res := httptest.NewRecorder()
	handler.ServeHTTP(res, req)

	if res.Code != http.StatusTeapot {
		t.Fatalf("status=%d, want checkout route to pass through", res.Code)
	}
}
