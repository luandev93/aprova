-- Estado de estudo na conta do aluno: onde parou de ler cada aula e as
-- marcações de texto (marca-texto). Antes ficava só no localStorage do navegador.

CREATE TABLE user_lesson_reading (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    section integer NOT NULL CHECK (section >= 0),
    total integer NOT NULL CHECK (total >= 1),
    read integer[] NOT NULL DEFAULT '{}',
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, lesson_id)
);

CREATE INDEX user_lesson_reading_user_idx ON user_lesson_reading (user_id);

CREATE TABLE user_lesson_highlights (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    section integer NOT NULL CHECK (section >= 0),
    items jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, lesson_id, section)
);

-- Banco de questões: a busca por trecho do enunciado (ILIKE '%…%') varre todas as questões.
-- O índice de trigramas a torna ~5x mais barata no servidor pequeno de produção.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS questions_statement_trgm_idx ON questions USING gin (statement gin_trgm_ops);
