-- Billing, legal acceptance and time-limited access groundwork.
-- Canonical production migration after live preflight confirmed schema_migrations=28, dirty=false.
-- Production already carries users.active_auth_time from historical migration 25;
-- IF NOT EXISTS keeps reconstructed environments compatible without altering live values.

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS active_auth_time BIGINT NOT NULL DEFAULT 0;

COMMENT ON COLUMN users.active_auth_time IS
    'Newest Firebase auth_time accepted for the student account; older authenticated sessions are rejected.';

CREATE TABLE legal_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_type TEXT NOT NULL CHECK (document_type IN ('purchase_terms', 'platform_terms', 'privacy_policy')),
    version TEXT NOT NULL,
    title TEXT NOT NULL,
    content_sha256 TEXT NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
    published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (document_type, version)
);

CREATE UNIQUE INDEX legal_documents_one_active_per_type_idx ON legal_documents (document_type) WHERE is_active;

INSERT INTO legal_documents (document_type, version, title, content_sha256, is_active) VALUES
    ('purchase_terms', '2026-10-08.1', 'Termos de Compra', '4c20f2e8ab2d10542ee1579e8c7675050254c469111ec0c8ab3bb6d7b9a3dcd1', true),
    ('platform_terms', '2026-10-08.1', 'Termos de Uso', '9b474a2de070ac52cd5f904c35a0c0972a065eb4fd2c7592d3817c97b4e0c9c0', true),
    ('privacy_policy', '2026-10-08.1', 'Política de Privacidade', '18b5b1b5f40216447b59c285a9ead31c92fb1f207a1a1690d80d5669f21ef49a', true);

CREATE TABLE module_offers (
    module_id UUID PRIMARY KEY REFERENCES modules (id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES plans (id) ON DELETE RESTRICT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX module_offers_plan_id_idx ON module_offers (plan_id);

CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    module_id UUID NOT NULL REFERENCES modules (id) ON DELETE RESTRICT,
    amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
    currency TEXT NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'canceled', 'refunded', 'chargeback')),
    provider TEXT NOT NULL DEFAULT 'asaas',
    external_reference TEXT NOT NULL UNIQUE,
    checkout_state TEXT NOT NULL DEFAULT 'not_started' CHECK (checkout_state IN ('not_started', 'creating', 'ready', 'failed')),
    checkout_attempt_id UUID,
    checkout_started_at TIMESTAMPTZ,
    checkout_last_error_at TIMESTAMPTZ,
    provider_checkout_id TEXT UNIQUE,
    provider_payment_id TEXT,
    access_expires_at TIMESTAMPTZ NOT NULL,
    paid_at TIMESTAMPTZ,
    canceled_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ,
    chargeback_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (access_expires_at > created_at),
    CHECK ((checkout_state = 'ready') = (provider_checkout_id IS NOT NULL)),
    CHECK (checkout_state <> 'creating' OR (checkout_attempt_id IS NOT NULL AND checkout_started_at IS NOT NULL))
);
CREATE UNIQUE INDEX purchase_orders_checkout_attempt_id_idx ON purchase_orders (checkout_attempt_id) WHERE checkout_attempt_id IS NOT NULL;
CREATE UNIQUE INDEX purchase_orders_provider_payment_id_idx ON purchase_orders (provider_payment_id) WHERE provider_payment_id IS NOT NULL;
CREATE INDEX purchase_orders_user_id_idx ON purchase_orders (user_id);
CREATE INDEX purchase_orders_module_id_idx ON purchase_orders (module_id);
CREATE INDEX purchase_orders_status_idx ON purchase_orders (status);
CREATE INDEX purchase_orders_checkout_state_idx ON purchase_orders (checkout_state);

CREATE TABLE module_access_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    module_id UUID NOT NULL REFERENCES modules (id) ON DELETE RESTRICT,
    source_order_id UUID NOT NULL UNIQUE REFERENCES purchase_orders (id) ON DELETE RESTRICT,
    access_expires_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ,
    revocation_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (status = 'active' OR revoked_at IS NOT NULL)
);
CREATE INDEX module_access_grants_user_module_idx ON module_access_grants (user_id, module_id);
CREATE INDEX module_access_grants_active_expiry_idx ON module_access_grants (user_id, module_id, access_expires_at DESC) WHERE status = 'active';

CREATE TABLE legal_acceptances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    legal_document_id UUID NOT NULL REFERENCES legal_documents (id) ON DELETE RESTRICT,
    order_id UUID REFERENCES purchase_orders (id) ON DELETE RESTRICT,
    acceptance_context TEXT NOT NULL CHECK (acceptance_context IN ('purchase', 'first_access', 'policy_update')),
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, legal_document_id, order_id, acceptance_context)
);
CREATE INDEX legal_acceptances_user_id_idx ON legal_acceptances (user_id);
CREATE INDEX legal_acceptances_order_id_idx ON legal_acceptances (order_id);
CREATE UNIQUE INDEX legal_acceptances_no_order_unique_idx
    ON legal_acceptances (user_id, legal_document_id, acceptance_context)
    WHERE order_id IS NULL;

CREATE TABLE payment_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL DEFAULT 'asaas',
    provider_event_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload_sha256 TEXT NOT NULL CHECK (payload_sha256 ~ '^[0-9a-f]{64}$'),
    processed_at TIMESTAMPTZ,
    processing_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_event_id)
);

ALTER TABLE user_modules RENAME TO user_module_access;
ALTER TABLE user_module_access
    ADD COLUMN access_expires_at TIMESTAMPTZ,
    ADD COLUMN source_order_id UUID REFERENCES purchase_orders (id) ON DELETE SET NULL;
CREATE INDEX user_modules_access_expires_at_idx ON user_module_access (access_expires_at);

CREATE VIEW user_modules AS
SELECT user_id, module_id, created_at, access_expires_at, source_order_id
FROM user_module_access
WHERE access_expires_at IS NULL OR access_expires_at > now();

COMMENT ON COLUMN user_module_access.access_expires_at IS 'NULL preserves legacy/manual access. Paid access expires at the purchase order access_expires_at, normally exam_date + 30 days.';
COMMENT ON VIEW user_modules IS 'Student-facing authorization view. Includes legacy/manual unlimited access and paid access whose exclusive expiry is still in the future.';
COMMENT ON COLUMN purchase_orders.checkout_state IS 'Local checkout creation state. creating prevents concurrent duplicate provider checkout attempts without holding a database transaction open during network I/O.';
COMMENT ON TABLE module_offers IS 'Canonical server-side module-to-plan mapping used to derive purchase price. The frontend never selects plan_id or amount_cents.';
COMMENT ON TABLE module_access_grants IS 'Per-order paid entitlement history used to recompute effective access after refund/chargeback without losing another still-valid purchase.';
