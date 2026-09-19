ALTER TABLE users
    ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending';

DO $$
BEGIN
    ALTER TABLE users
        ADD CONSTRAINT users_payment_status_check
        CHECK (payment_status IN ('pending', 'partial', 'paid'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

CREATE INDEX IF NOT EXISTS users_payment_status_idx ON users (payment_status);
