CREATE TABLE legal_acceptances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL CHECK (document_type IN ('TERMS_USER', 'TERMS_PARTNER', 'PRIVACY_POLICY')),
    document_version TEXT NOT NULL,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, document_type, document_version)
);

CREATE INDEX idx_legal_acceptances_user
    ON legal_acceptances (user_id, document_type, accepted_at DESC);
