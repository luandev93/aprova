UPDATE users SET payment_status = 'pending' WHERE payment_status = 'test';

ALTER TABLE users
    DROP CONSTRAINT IF EXISTS users_payment_status_check;

ALTER TABLE users
    ADD CONSTRAINT users_payment_status_check
    CHECK (payment_status IN ('pending', 'partial', 'paid'));
