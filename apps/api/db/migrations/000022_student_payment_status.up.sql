ALTER TABLE users
    ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'partial', 'paid'));

CREATE INDEX users_payment_status_idx ON users (payment_status);
