package billing

import (
 "crypto/sha256"
 "crypto/subtle"
 "errors"
)

type OrderStatus string

const (
 OrderPending OrderStatus = "pending"
 OrderPaid OrderStatus = "paid"
 OrderCanceled OrderStatus = "canceled"
 OrderRefunded OrderStatus = "refunded"
 OrderChargeback OrderStatus = "chargeback"
)

type PaymentAction string

const (
 PaymentConfirmed PaymentAction = "confirmed"
 PaymentCanceled PaymentAction = "canceled"
 PaymentRefunded PaymentAction = "refunded"
 PaymentDisputed PaymentAction = "disputed"
)

// PaymentTransition is a pure decision. The caller must authenticate and bind
// the provider event to this order, then persist event, order and entitlement
// atomically under a row lock. Repeated decisions have no side effects.
type PaymentTransition struct {
 Status OrderStatus
 Changed bool
 GrantAccess bool
 RevokeAccess bool
}

// TransitionPayment prevents late confirmations from reviving a refunded or
// disputed order. Dispute reversal requires an explicit reconciliation flow.
// Cancellation only applies before payment; it never revokes a paid purchase.
func TransitionPayment(current OrderStatus, action PaymentAction) (PaymentTransition, error) {
 switch current {
 case OrderPending, OrderPaid, OrderCanceled, OrderRefunded, OrderChargeback:
 default:
  return PaymentTransition{}, errors.New("invalid order status")
 }
 next := current
 switch action {
 case PaymentConfirmed:
  if current == OrderPending || current == OrderCanceled {
   next = OrderPaid
  }
 case PaymentCanceled:
  if current == OrderPending {
   next = OrderCanceled
  }
 case PaymentRefunded:
  if current != OrderRefunded {
   next = OrderRefunded
  }
 case PaymentDisputed:
  if current != OrderRefunded && current != OrderChargeback {
   next = OrderChargeback
  }
 default:
  return PaymentTransition{}, errors.New("invalid payment action")
 }
 changed := next != current
 return PaymentTransition{
  Status: next,
  Changed: changed,
  GrantAccess: changed && next == OrderPaid,
  RevokeAccess: changed && (next == OrderRefunded || next == OrderChargeback),
 }, nil
}

// ValidWebhookToken fails closed when the configured secret is empty. Hashing
// keeps the constant-time comparison independent of the supplied token length.
func ValidWebhookToken(expected, supplied string) bool {
 if expected == "" || supplied == "" {
  return false
 }
 expectedHash := sha256.Sum256([]byte(expected))
 suppliedHash := sha256.Sum256([]byte(supplied))
 return subtle.ConstantTimeCompare(expectedHash[:], suppliedHash[:]) == 1
}
