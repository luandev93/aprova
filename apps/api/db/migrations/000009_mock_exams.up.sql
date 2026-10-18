ALTER TABLE subjects
    ADD COLUMN IF NOT EXISTS exam_weight_percent NUMERIC(5,2)
    CHECK (exam_weight_percent IS NULL OR (exam_weight_percent > 0 AND exam_weight_percent <= 100));

CREATE TABLE IF NOT EXISTS mock_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    mode TEXT NOT NULL CHECK (mode IN ('complete', 'subject', 'wrong')),
    subject_id UUID REFERENCES subjects (id) ON DELETE SET NULL,
    difficulty TEXT CHECK (difficulty IN ('FACIL', 'MEDIO', 'DIFICIL')),
    question_count INTEGER NOT NULL CHECK (question_count > 0),
    duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    submitted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS mock_exams_user_idx ON mock_exams (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS mock_exam_questions (
    mock_exam_id UUID NOT NULL REFERENCES mock_exams (id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects (id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 1),
    PRIMARY KEY (mock_exam_id, question_id),
    CONSTRAINT mock_exam_questions_position_unique UNIQUE (mock_exam_id, position)
);

ALTER TABLE user_question_attempts
    ADD COLUMN IF NOT EXISTS mock_exam_id UUID REFERENCES mock_exams (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS user_question_attempts_mock_exam_idx
    ON user_question_attempts (mock_exam_id);

COMMENT ON COLUMN subjects.exam_weight_percent IS
    'Official edital weight for this subject in a "simulado completo" (e.g. 20.00 for 20%). NULL subjects share the remaining percentage equally when a course has no full weight table set yet.';
