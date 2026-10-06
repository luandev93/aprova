package httpserver

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

// recordPaidModuleAccess stores one immutable-per-order paid grant and updates
// the effective entitlement row without overriding an explicit/manual grant.
func recordPaidModuleAccess(ctx context.Context, tx pgx.Tx, userID, moduleID, orderID uuid.UUID, expiresAt time.Time) error {
	if _, err := tx.Exec(ctx, `
		INSERT INTO module_access_grants (
			user_id, module_id, source_order_id, access_expires_at, status
		) VALUES ($1, $2, $3, $4, 'active')
		ON CONFLICT (source_order_id) DO NOTHING
	`, userID, moduleID, orderID, expiresAt); err != nil {
		return err
	}

	_, err := tx.Exec(ctx, `
		INSERT INTO user_module_access (user_id, module_id, access_expires_at, source_order_id)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (user_id, module_id) DO UPDATE
		SET access_expires_at = CASE
		        WHEN user_module_access.source_order_id IS NULL THEN user_module_access.access_expires_at
		        WHEN user_module_access.access_expires_at IS NULL THEN NULL
		        WHEN user_module_access.access_expires_at >= EXCLUDED.access_expires_at THEN user_module_access.access_expires_at
		        ELSE EXCLUDED.access_expires_at
		    END,
		    source_order_id = CASE
		        WHEN user_module_access.source_order_id IS NULL THEN NULL
		        WHEN user_module_access.access_expires_at IS NULL THEN user_module_access.source_order_id
		        WHEN user_module_access.access_expires_at >= EXCLUDED.access_expires_at THEN user_module_access.source_order_id
		        ELSE EXCLUDED.source_order_id
		    END
	`, userID, moduleID, expiresAt, orderID)
	return err
}

// revokePaidModuleAccess is provider-agnostic. It can be called only after a
// refund/chargeback event has been unambiguously mapped to the purchase order.
// It revokes that order's grant, then restores another still-valid paid grant
// if one exists. Manual/unlimited access is never removed.
func revokePaidModuleAccess(ctx context.Context, tx pgx.Tx, orderID uuid.UUID, reason string) error {
	var userID, moduleID uuid.UUID
	err := tx.QueryRow(ctx, `
		UPDATE module_access_grants
		SET status = 'revoked',
		    revoked_at = COALESCE(revoked_at, now()),
		    revocation_reason = CASE WHEN revocation_reason IS NULL OR revocation_reason = '' THEN $2 ELSE revocation_reason END,
		    updated_at = now()
		WHERE source_order_id = $1 AND status = 'active'
		RETURNING user_id, module_id
	`, orderID, reason).Scan(&userID, &moduleID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}

	var effectiveSource *uuid.UUID
	err = tx.QueryRow(ctx, `
		SELECT source_order_id
		FROM user_module_access
		WHERE user_id = $1 AND module_id = $2
		FOR UPDATE
	`, userID, moduleID).Scan(&effectiveSource)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	if effectiveSource == nil || *effectiveSource != orderID {
		return nil
	}

	var fallbackOrder uuid.UUID
	var fallbackExpiry time.Time
	err = tx.QueryRow(ctx, `
		SELECT source_order_id, access_expires_at
		FROM module_access_grants
		WHERE user_id = $1
		  AND module_id = $2
		  AND status = 'active'
		  AND access_expires_at > now()
		ORDER BY access_expires_at DESC, granted_at DESC
		LIMIT 1
	`, userID, moduleID).Scan(&fallbackOrder, &fallbackExpiry)
	if errors.Is(err, pgx.ErrNoRows) {
		_, err = tx.Exec(ctx, `
			DELETE FROM user_module_access
			WHERE user_id = $1 AND module_id = $2 AND source_order_id = $3
		`, userID, moduleID, orderID)
		return err
	}
	if err != nil {
		return err
	}

	_, err = tx.Exec(ctx, `
		UPDATE user_module_access
		SET access_expires_at = $3, source_order_id = $4
		WHERE user_id = $1 AND module_id = $2 AND source_order_id = $5
	`, userID, moduleID, fallbackExpiry, fallbackOrder, orderID)
	return err
}
