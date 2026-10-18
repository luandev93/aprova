ALTER TABLE users
    ADD COLUMN IF NOT EXISTS active_auth_time BIGINT NOT NULL DEFAULT 0;

COMMENT ON COLUMN users.active_auth_time IS
    'Firebase auth_time da sessão de login mais recente aceita pelo APROVA. Tokens com auth_time anterior são rejeitados para impedir acessos simultâneos da mesma conta.';
