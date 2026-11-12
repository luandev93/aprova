package billing

import "testing"

func TestPaymentTransitions(t *testing.T) {
 tests := []struct {
  name string
  current OrderStatus
  action PaymentAction
  want OrderStatus
  grant, revoke bool
 }{
  {"payment grants access", OrderPending, PaymentConfirmed, OrderPaid, true, false},
  {"duplicate payment", OrderPaid, PaymentConfirmed, OrderPaid, false, false},
  {"cancel before payment", OrderPending, PaymentCanceled, OrderCanceled, false, false},
  {"late real payment after cancel", OrderCanceled, PaymentConfirmed, OrderPaid, true, false},
  {"late cancel after payment", OrderPaid, PaymentCanceled, OrderPaid, false, false},
  {"refund revokes access", OrderPaid, PaymentRefunded, OrderRefunded, false, true},
  {"refund before confirmation", OrderPending, PaymentRefunded, OrderRefunded, false, true},
  {"duplicate refund", OrderRefunded, PaymentRefunded, OrderRefunded, false, false},
  {"late payment after refund", OrderRefunded, PaymentConfirmed, OrderRefunded, false, false},
  {"dispute revokes access", OrderPaid, PaymentDisputed, OrderChargeback, false, true},
  {"duplicate dispute", OrderChargeback, PaymentDisputed, OrderChargeback, false, false},
  {"late payment after dispute", OrderChargeback, PaymentConfirmed, OrderChargeback, false, false},
  {"refund after dispute", OrderChargeback, PaymentRefunded, OrderRefunded, false, true},
  {"dispute after refund", OrderRefunded, PaymentDisputed, OrderRefunded, false, false},
 }
 for _, tt := range tests {
  t.Run(tt.name, func(t *testing.T) {
   got, err := TransitionPayment(tt.current, tt.action)
   if err != nil { t.Fatal(err) }
   if got.Status != tt.want || got.Changed != (tt.current != tt.want) ||
    got.GrantAccess != tt.grant || got.RevokeAccess != tt.revoke {
    t.Fatalf("unexpected decision: %+v", got)
   }
  })
 }
}

func TestPaymentTransitionRejectsUnknownInputs(t *testing.T) {
 for _, tt := range []struct{ status OrderStatus; action PaymentAction }{
  {"unknown", PaymentConfirmed}, {OrderPending, "unknown"},
 } {
  if _, err := TransitionPayment(tt.status, tt.action); err == nil {
   t.Fatal("expected invalid input to fail")
  }
 }
}

func TestValidWebhookToken(t *testing.T) {
 for _, tt := range []struct{ expected, supplied string; want bool }{
  {"secret", "secret", true}, {"secret", "different", false},
  {"secret", "secret ", false}, {"secret", "", false},
  {"", "", false}, {"", "anything", false},
 } {
  if got := ValidWebhookToken(tt.expected, tt.supplied); got != tt.want {
   t.Fatalf("token validation got %v, want %v", got, tt.want)
  }
 }
}
