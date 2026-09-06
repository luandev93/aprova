CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content_markdown TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT lessons_subject_position_unique UNIQUE (subject_id, position),
    CONSTRAINT lessons_position_positive CHECK (position >= 1)
);

CREATE INDEX lessons_subject_id_idx ON lessons (subject_id);

CREATE TABLE lesson_questions (
    lesson_id UUID NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
    question_id UUID NOT NULL UNIQUE REFERENCES questions (id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (lesson_id, question_id),
    CONSTRAINT lesson_questions_position_positive CHECK (position >= 1),
    CONSTRAINT lesson_questions_lesson_position_unique UNIQUE (lesson_id, position)
);

CREATE INDEX lesson_questions_question_id_idx ON lesson_questions (question_id);
