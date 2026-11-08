-- Seeds the "Professor do Ensino Infantil (Creche e Educação Infantil) — Trindade/PE 2026"
-- module so the schema v3 manifest
-- (content/professor-ensino-infantil-trindade-pe-2026-v3.json, module_slug
-- "professor-ensino-infantil") has a module to attach to.
-- apps/api/internal/contentimport/content.go requires the module to already
-- exist by slug before importing a course into it. The course itself is
-- created by the importer, so these statements are idempotent and safe to
-- run before or after the content import.
INSERT INTO modules (name, slug)
VALUES ('Professor do Ensino Infantil (Creche e Educação Infantil) — Trindade/PE 2026', 'professor-ensino-infantil')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'professor-ensino-infantil')
WHERE slug = 'professor-ensino-infantil-trindade-pe-2026';

-- Official edital distribution for the four subjects (10/10/15/15 of 50
-- questions = 20/20/30/30%). This is a no-op until the course and subjects
-- exist, so it is safe to apply ahead of the content import.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Legislação para Professores', 20.00),
    ('Conhecimentos Profissionais', 30.00),
    ('Conhecimentos Pedagógicos', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'professor-ensino-infantil-trindade-pe-2026');
