-- Seeds the "Enfermeiro — Trindade/PE 2026" module so the schema v3 manifest
-- (content/enfermeiro-trindade-pe-2026-v3.json, module_slug "enfermeiro") has
-- a module to attach to — apps/api/internal/contentimport/content.go requires
-- the module to already exist by slug before importing a course into it.
-- The course itself is created by the importer, not by this migration, so
-- the two statements below are idempotent no-ops until that import actually
-- runs (same pattern as migration 000010 for the "acs" module/course).
INSERT INTO modules (name, slug, exam_date)
VALUES ('Enfermeiro — Trindade/PE 2026', 'enfermeiro', DATE '2026-12-06')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'enfermeiro')
WHERE slug = 'enfermeiro-trindade-pe-2026';

-- Official edital weights for the four Enfermeiro subjects (20/20/30/30),
-- matching content/enfermeiro-trindade-pe-2026-curriculum.json. A no-op
-- until the course and its subjects exist (course_id subquery returns NULL,
-- so the WHERE clause matches nothing) — safe to ship ahead of the real
-- content import.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Legislação em Saúde', 20.00),
    ('Conhecimentos Profissionais — Enfermagem', 30.00),
    ('Saúde Pública', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'enfermeiro-trindade-pe-2026');
