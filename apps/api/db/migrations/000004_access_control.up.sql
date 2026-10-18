CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE courses
    ADD COLUMN module_id UUID REFERENCES modules (id) ON DELETE RESTRICT;

CREATE INDEX courses_module_id_idx ON courses (module_id);

CREATE TABLE user_modules (
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES modules (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, module_id)
);

CREATE INDEX user_modules_module_id_idx ON user_modules (module_id);

INSERT INTO modules (name, slug)
VALUES ('Agente Comunitário de Saúde', 'acs')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'acs')
WHERE slug = 'acs-trindade-pe-2026';

ALTER TABLE courses
    ADD CONSTRAINT courses_published_requires_module
    CHECK (NOT is_published OR module_id IS NOT NULL);
