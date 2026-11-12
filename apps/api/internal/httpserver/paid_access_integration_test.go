package httpserver

import (
	"context"
	"fmt"
	"os"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

func TestPaidAccessGrantFallbackIntegration(t *testing.T) {
	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("TEST_DATABASE_URL is not configured")
	}

	ctx := context.Background()
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()

	tx, err := pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)

	userID := uuid.New()
	moduleID := uuid.New()
	orderOne := uuid.New()
	orderTwo := uuid.New()
	manualUserID := uuid.New()
	manualModuleID := uuid.New()
	manualOrder := uuid.New()

	if _, err := tx.Exec(ctx, `
		INSERT INTO users (id, firebase_uid, email) VALUES
		($1, $2, $3), ($4, $5, $6)
	`,
		userID, "paid-"+userID.String(), userID.String()+"@example.invalid",
		manualUserID, "manual-"+manualUserID.String(), manualUserID.String()+"@example.invalid",
	); err != nil {
		t.Fatal(err)
	}

	if _, err := tx.Exec(ctx, `
		INSERT INTO modules (id, name, slug, is_active) VALUES
		($1, $2, $3, true), ($4, $5, $6, true)
	`,
		moduleID, "Paid fallback "+moduleID.String(), "paid-fallback-"+moduleID.String(),
		manualModuleID, "Manual preserve "+manualModuleID.String(), "manual-preserve-"+manualModuleID.String(),
	); err != nil {
		t.Fatal(err)
	}

	now := time.Now().UTC()
	expiryOne := now.Add(10 * 24 * time.Hour)
	expiryTwo := now.Add(20 * 24 * time.Hour)
	manualExpiry := now.Add(30 * 24 * time.Hour)

	for _, order := range []struct {
		id       uuid.UUID
		userID   uuid.UUID
		moduleID uuid.UUID
		expires  time.Time
	}{
		{orderOne, userID, moduleID, expiryOne},
		{orderTwo, userID, moduleID, expiryTwo},
		{manualOrder, manualUserID, manualModuleID, manualExpiry},
	} {
		if _, err := tx.Exec(ctx, `
			INSERT INTO purchase_orders (
				id, user_id, module_id, amount_cents, external_reference, access_expires_at
			) VALUES ($1, $2, $3, 4990, $4, $5)
		`, order.id, order.userID, order.moduleID, "integration-"+order.id.String(), order.expires); err != nil {
			t.Fatal(err)
		}
	}

	if err := recordPaidModuleAccess(ctx, tx, userID, moduleID, orderOne, expiryOne); err != nil {
		t.Fatal(err)
	}
	if err := recordPaidModuleAccess(ctx, tx, userID, moduleID, orderTwo, expiryTwo); err != nil {
		t.Fatal(err)
	}

	assertEffectiveOrder := func(want uuid.UUID) {
		t.Helper()
		var got uuid.UUID
		var expires time.Time
		if err := tx.QueryRow(ctx, `
			SELECT source_order_id, access_expires_at
			FROM user_module_access
			WHERE user_id = $1 AND module_id = $2
		`, userID, moduleID).Scan(&got, &expires); err != nil {
			t.Fatal(err)
		}
		if got != want {
			t.Fatalf("effective order = %s, want %s", got, want)
		}
	}

	assertEffectiveOrder(orderTwo)
	if err := revokePaidModuleAccess(ctx, tx, orderTwo, "integration refund"); err != nil {
		t.Fatal(err)
	}
	assertEffectiveOrder(orderOne)

	if err := revokePaidModuleAccess(ctx, tx, orderOne, "integration chargeback"); err != nil {
		t.Fatal(err)
	}
	var remaining int
	if err := tx.QueryRow(ctx, `
		SELECT COUNT(*) FROM user_module_access
		WHERE user_id = $1 AND module_id = $2
	`, userID, moduleID).Scan(&remaining); err != nil {
		t.Fatal(err)
	}
	if remaining != 0 {
		t.Fatalf("expected paid entitlement to be removed after last grant revocation, got %d rows", remaining)
	}

	// Manual/unlimited access is authoritative and must survive a paid grant
	// and its later revocation.
	if _, err := tx.Exec(ctx, `
		INSERT INTO user_module_access (user_id, module_id, access_expires_at, source_order_id)
		VALUES ($1, $2, NULL, NULL)
	`, manualUserID, manualModuleID); err != nil {
		t.Fatal(err)
	}
	if err := recordPaidModuleAccess(ctx, tx, manualUserID, manualModuleID, manualOrder, manualExpiry); err != nil {
		t.Fatal(err)
	}
	if err := revokePaidModuleAccess(ctx, tx, manualOrder, "integration refund"); err != nil {
		t.Fatal(err)
	}

	var manualSource *uuid.UUID
	var manualExpires *time.Time
	if err := tx.QueryRow(ctx, `
		SELECT source_order_id, access_expires_at
		FROM user_module_access
		WHERE user_id = $1 AND module_id = $2
	`, manualUserID, manualModuleID).Scan(&manualSource, &manualExpires); err != nil {
		t.Fatal(err)
	}
	if manualSource != nil || manualExpires != nil {
		t.Fatalf("manual access was altered: source=%v expires=%v", manualSource, manualExpires)
	}

	var activeGrants int
	if err := tx.QueryRow(ctx, `
		SELECT COUNT(*) FROM module_access_grants
		WHERE source_order_id IN ($1, $2, $3) AND status = 'active'
	`, orderOne, orderTwo, manualOrder).Scan(&activeGrants); err != nil {
		t.Fatal(err)
	}
	if activeGrants != 0 {
		t.Fatal(fmt.Sprintf("expected all tested paid grants revoked, got %d active", activeGrants))
	}
}
