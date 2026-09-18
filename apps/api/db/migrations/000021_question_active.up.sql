ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS questions_subject_active_idx
    ON questions (subject_id, is_active);

COMMENT ON COLUMN questions.is_active IS
    'Controls eligibility for current lessons and new mock exams. Inactive questions remain stored so historical attempts stay valid.';
