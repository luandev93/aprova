-- Deliberately non-destructive: rolling back the seed must not delete
-- a Harrison module/course that may later contain study history.
-- Reversal requires a separate, explicit editorial/data migration.
SELECT 1;
