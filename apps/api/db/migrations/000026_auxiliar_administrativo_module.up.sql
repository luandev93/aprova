-- Prepares the module for "Auxiliar Administrativo — Trindade/PE 2026".
-- Safe to apply before the course import: INSERT is idempotent and the UPDATE
-- statements are no-ops until the course/subjects exist.
--
-- No exam_date is seeded here because this migration must not guess a date.
-- If/when the date is confirmed from the current edital, set it explicitly
-- in a separate reviewed change.
INSERT INTO modules (name, slug)
VALUES ('Auxiliar Administrativo — Trindade/PE 2026', 'auxiliar-administrativo')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'auxiliar-administrativo')
WHERE slug = 'auxiliar-administrativo-trindade-pe-2026';

-- Official exam question distribution is 10/10/15/15 out of 50.
-- Mock-exam weights therefore follow 20/20/30/30. The Auxiliar v3 manifest
-- also carries these weights and the importer persists them on fresh import;
-- the UPDATE below is idempotent support for a pre-existing course.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais', 30.00),
    ('Direito Administrativo', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (
    SELECT id FROM courses
    WHERE slug = 'auxiliar-administrativo-trindade-pe-2026'
  );
