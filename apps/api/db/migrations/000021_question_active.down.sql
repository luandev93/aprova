DROP INDEX IF EXISTS questions_subject_active_idx;
ALTER TABLE questions DROP COLUMN IF EXISTS is_active;
