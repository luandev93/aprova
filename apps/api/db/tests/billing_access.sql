BEGIN;

INSERT INTO users (id, firebase_uid, email)
VALUES (
    '00000000-0000-0000-0000-000000000101',
    'billing-access-test-user',
    'billing-access-test@example.invalid'
);

INSERT INTO modules (id, name, slug, is_active)
VALUES
    ('00000000-0000-0000-0000-000000000201', 'Teste acesso manual', 'test-access-manual', true),
    ('00000000-0000-0000-0000-000000000202', 'Teste acesso futuro', 'test-access-future', true),
    ('00000000-0000-0000-0000-000000000203', 'Teste acesso expirado', 'test-access-expired', true);

INSERT INTO plans (id, name, slug, price_cents, is_active)
VALUES (
    '00000000-0000-0000-0000-000000000401',
    'Plano integração billing',
    'test-billing-plan',
    4990,
    true
);

INSERT INTO module_offers (module_id, plan_id, is_active)
VALUES (
    '00000000-0000-0000-0000-000000000202',
    '00000000-0000-0000-0000-000000000401',
    true
);

INSERT INTO purchase_orders (
    id, user_id, module_id, amount_cents, external_reference,
    access_expires_at, created_at
)
VALUES
    (
        '00000000-0000-0000-0000-000000000301',
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000202',
        4990,
        'test-order-future',
        now() + interval '1 day',
        now() - interval '1 day'
    ),
    (
        '00000000-0000-0000-0000-000000000302',
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000203',
        4990,
        'test-order-expired',
        now() - interval '30 days',
        now() - interval '90 days'
    );

INSERT INTO user_module_access (
    user_id, module_id, access_expires_at, source_order_id
)
VALUES
    (
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000201',
        NULL,
        NULL
    ),
    (
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000202',
        now() + interval '1 day',
        '00000000-0000-0000-0000-000000000301'
    ),
    (
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000203',
        now() - interval '30 days',
        '00000000-0000-0000-0000-000000000302'
    );

INSERT INTO module_access_grants (
    user_id, module_id, source_order_id, access_expires_at
)
VALUES
    (
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000202',
        '00000000-0000-0000-0000-000000000301',
        now() + interval '1 day'
    ),
    (
        '00000000-0000-0000-0000-000000000101',
        '00000000-0000-0000-0000-000000000203',
        '00000000-0000-0000-0000-000000000302',
        now() - interval '30 days'
    );

DO $$
DECLARE
    raw_count integer;
    active_count integer;
    manual_count integer;
    future_count integer;
    expired_count integer;
    offer_price integer;
BEGIN
    SELECT COUNT(*) INTO raw_count
    FROM user_module_access
    WHERE user_id = '00000000-0000-0000-0000-000000000101';

    IF raw_count <> 3 THEN
        RAISE EXCEPTION 'expected 3 raw entitlements, got %', raw_count;
    END IF;

    SELECT COUNT(*) INTO active_count
    FROM user_modules
    WHERE user_id = '00000000-0000-0000-0000-000000000101';

    IF active_count <> 2 THEN
        RAISE EXCEPTION 'expected 2 active entitlements, got %', active_count;
    END IF;

    SELECT COUNT(*) INTO manual_count
    FROM user_modules
    WHERE user_id = '00000000-0000-0000-0000-000000000101'
      AND module_id = '00000000-0000-0000-0000-000000000201';

    IF manual_count <> 1 THEN
        RAISE EXCEPTION 'manual/unlimited entitlement must remain active';
    END IF;

    SELECT COUNT(*) INTO future_count
    FROM user_modules
    WHERE user_id = '00000000-0000-0000-0000-000000000101'
      AND module_id = '00000000-0000-0000-0000-000000000202';

    IF future_count <> 1 THEN
        RAISE EXCEPTION 'future paid entitlement must remain active';
    END IF;

    SELECT COUNT(*) INTO expired_count
    FROM user_modules
    WHERE user_id = '00000000-0000-0000-0000-000000000101'
      AND module_id = '00000000-0000-0000-0000-000000000203';

    IF expired_count <> 0 THEN
        RAISE EXCEPTION 'expired paid entitlement must not be visible';
    END IF;

    SELECT p.price_cents INTO offer_price
    FROM module_offers mo
    JOIN plans p ON p.id = mo.plan_id
    WHERE mo.module_id = '00000000-0000-0000-0000-000000000202'
      AND mo.is_active = true
      AND p.is_active = true;

    IF offer_price <> 4990 THEN
        RAISE EXCEPTION 'canonical offer price mismatch: %', offer_price;
    END IF;
END $$;

ROLLBACK;
