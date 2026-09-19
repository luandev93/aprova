DROP INDEX IF EXISTS users_is_active_idx;
ALTER TABLE users DROP COLUMN IF EXISTS is_active;
