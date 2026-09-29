DROP INDEX IF EXISTS users_payment_status_idx;
ALTER TABLE users DROP COLUMN IF EXISTS payment_status;
