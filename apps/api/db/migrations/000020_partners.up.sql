CREATE TABLE partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (btrim(name) <> ''),
    phone TEXT NOT NULL CHECK (btrim(phone) <> ''),
    login_email TEXT NOT NULL UNIQUE CHECK (btrim(login_email) <> ''),
    pix_key TEXT,
    status TEXT NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'SUSPENSO', 'ENCERRADO')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_partners_status ON partners (status);
CREATE INDEX idx_partners_login_email ON partners (lower(login_email));

CREATE TABLE partner_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID NOT NULL REFERENCES partners (id) ON DELETE CASCADE,
    referred_name TEXT NOT NULL CHECK (btrim(referred_name) <> ''),
    referred_phone TEXT,
    status TEXT NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'DEFERIDO')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deferred_at TIMESTAMPTZ
);

CREATE INDEX idx_partner_referrals_partner_status
    ON partner_referrals (partner_id, status, created_at DESC);
