CREATE TABLE IF NOT EXISTS curriculum_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects (id) ON DELETE CASCADE,
    parent_id UUID REFERENCES curriculum_topics (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT curriculum_topics_subject_position_unique UNIQUE (subject_id, position),
    CONSTRAINT curriculum_topics_position_positive CHECK (position >= 1)
);

CREATE INDEX IF NOT EXISTS curriculum_topics_subject_id_idx ON curriculum_topics (subject_id);
CREATE INDEX IF NOT EXISTS curriculum_topics_parent_id_idx ON curriculum_topics (parent_id);

CREATE TABLE IF NOT EXISTS question_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type TEXT NOT NULL CHECK (source_type IN (
        'OFICIAL_IGEDUC',
        'OFICIAL_OUTRA_BANCA',
        'INEDITA_APROVA_VALIDADA',
        'LEGADO_NAO_OFICIAL'
    )),
    board TEXT,
    exam_title TEXT,
    organization TEXT,
    role TEXT,
    exam_year INTEGER,
    question_ref TEXT,
    source_url TEXT,
    definitive_answer TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS question_sources_identity_idx
    ON question_sources (source_type, COALESCE(question_ref, ''), COALESCE(source_url, ''));

ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS source_id UUID REFERENCES question_sources (id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS difficulty TEXT CHECK (difficulty IN ('FACIL', 'MEDIO', 'DIFICIL')),
    ADD COLUMN IF NOT EXISTS review_status TEXT NOT NULL DEFAULT 'PENDENTE' CHECK (review_status IN ('PENDENTE', 'VALIDADA', 'BLOQUEADA'));

CREATE INDEX IF NOT EXISTS questions_source_id_idx ON questions (source_id);
CREATE INDEX IF NOT EXISTS questions_review_status_idx ON questions (review_status);

CREATE TABLE IF NOT EXISTS lesson_topics (
    lesson_id UUID NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
    topic_id UUID NOT NULL REFERENCES curriculum_topics (id) ON DELETE CASCADE,
    PRIMARY KEY (lesson_id, topic_id)
);

CREATE INDEX IF NOT EXISTS lesson_topics_topic_id_idx ON lesson_topics (topic_id);

CREATE TABLE IF NOT EXISTS question_topics (
    question_id UUID NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    topic_id UUID NOT NULL REFERENCES curriculum_topics (id) ON DELETE CASCADE,
    relevance SMALLINT NOT NULL DEFAULT 1 CHECK (relevance BETWEEN 1 AND 3),
    PRIMARY KEY (question_id, topic_id)
);

CREATE INDEX IF NOT EXISTS question_topics_topic_id_idx ON question_topics (topic_id);

COMMENT ON TABLE curriculum_topics IS 'Hierarquia oficial de tópicos do edital, pertencente a cada disciplina.';
COMMENT ON TABLE question_sources IS 'Proveniência da questão; separa questões oficiais de inéditas e legado.';
COMMENT ON TABLE question_topics IS 'Relacionamento explícito entre questão e um ou mais tópicos do edital.';
COMMENT ON TABLE lesson_topics IS 'Relacionamento explícito entre aula e um ou mais tópicos do edital.';
