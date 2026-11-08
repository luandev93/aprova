ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS questions_subject_active_idx
    ON questions (subject_id, is_active);

COMMENT ON COLUMN questions.is_active IS
    'Controls eligibility for current lessons and new mock exams. Inactive questions remain stored so historical attempts stay valid.';

CREATE TABLE IF NOT EXISTS question_rectification_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    previous_is_active BOOLEAN NOT NULL,
    previous_review_status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (run_id, question_id)
);

CREATE INDEX IF NOT EXISTS question_rectification_audit_course_run_idx
    ON question_rectification_audit (course_id, run_id);
