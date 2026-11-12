-- Harrison's 22E: separate, unpublished editorial module.
-- This migration only seeds metadata; never grants users access or inserts lessons.
-- No existing course, question, answer, history or progress is modified.
INSERT INTO modules (name, slug, is_active)
VALUES ('Harrison''s 22E — Medicina', 'harrison-22e', false)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO courses (title, slug, description, is_published, module_id)
SELECT
    'Harrison''s 22E — Princípios de Medicina Interna',
    'harrison-22e-medicina',
    'Leitura médica em português — revisão editorial pendente.',
    false,
    m.id
FROM modules m
WHERE m.slug = 'harrison-22e'
ON CONFLICT (slug) DO NOTHING;

-- Guard for fresh installations: a preexisting slug must never silently bind
-- this course to a different module or enable publication.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM courses c
        LEFT JOIN modules m ON m.id = c.module_id
        WHERE c.slug = 'harrison-22e-medicina'
          AND (m.slug IS DISTINCT FROM 'harrison-22e' OR c.is_published)
    ) THEN
        RAISE EXCEPTION 'Harrison''s 22E seed conflict: unexpected course module or published course';
    END IF;
END $$;
