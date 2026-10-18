ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'INEDITA_APROVA_VALIDADA',
    ADD COLUMN IF NOT EXISTS source_board TEXT,
    ADD COLUMN IF NOT EXISTS source_exam TEXT,
    ADD COLUMN IF NOT EXISTS source_year INTEGER,
    ADD COLUMN IF NOT EXISTS source_question_ref TEXT,
    ADD COLUMN IF NOT EXISTS topic TEXT,
    ADD COLUMN IF NOT EXISTS difficulty TEXT NOT NULL DEFAULT 'MEDIO';

ALTER TABLE questions
    DROP CONSTRAINT IF EXISTS questions_source_type_check;

ALTER TABLE questions
    ADD CONSTRAINT questions_source_type_check
    CHECK (source_type IN ('OFICIAL_IGEDUC', 'OFICIAL_OUTRA_BANCA', 'INEDITA_APROVA_VALIDADA'));

ALTER TABLE questions
    DROP CONSTRAINT IF EXISTS questions_difficulty_check;

ALTER TABLE questions
    ADD CONSTRAINT questions_difficulty_check
    CHECK (difficulty IN ('FACIL', 'MEDIO', 'DIFICIL'));

CREATE INDEX IF NOT EXISTS questions_topic_idx ON questions (topic);
CREATE INDEX IF NOT EXISTS questions_source_type_idx ON questions (source_type);
CREATE INDEX IF NOT EXISTS questions_difficulty_idx ON questions (difficulty);
CREATE INDEX IF NOT EXISTS questions_source_ref_idx ON questions (source_board, source_exam, source_year, source_question_ref);
