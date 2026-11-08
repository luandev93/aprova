-- Seeds the "Técnico de Enfermagem — Trindade/PE 2026" module so the schema
-- v3 manifest (content/tecnico-enfermagem-trindade-pe-2026-v3.json,
-- module_slug "tecnico-enfermagem") has a module to attach to —
-- apps/api/internal/contentimport/content.go requires the module to already
-- exist by slug before importing a course into it. The course itself is
-- created by the importer, not by this migration, so the two statements
-- below are idempotent no-ops until that import actually runs (same pattern
-- as migration 000012 for the "enfermeiro" module/course). No exam_date is
-- set: the edital does not list a confirmed date for this cargo yet.
INSERT INTO modules (name, slug)
VALUES ('Técnico de Enfermagem — Trindade/PE 2026', 'tecnico-enfermagem')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'tecnico-enfermagem')
WHERE slug = 'tecnico-enfermagem-trindade-pe-2026';

-- Official edital weights for the four Técnico de Enfermagem subjects
-- (20/20/30/30), matching
-- content/tecnico-enfermagem-trindade-pe-2026-curriculum.json exactly. A
-- no-op until the course and its subjects exist (course_id subquery returns
-- NULL, so the WHERE clause matches nothing) — safe to ship ahead of the
-- real content import.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais — Técnico de Enfermagem', 30.00),
    ('Saúde Pública', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'tecnico-enfermagem-trindade-pe-2026');
