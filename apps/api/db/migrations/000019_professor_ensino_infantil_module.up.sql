-- Seeds the Professor do Ensino Infantil (Creche e Educação Infantil) module.
-- The schema-v3 content importer creates/updates the course and attaches it to
-- this module by module_slug; therefore the module must exist beforehand.
INSERT INTO modules (name, slug)
VALUES ('Professor do Ensino Infantil (Creche e Educação Infantil) — Trindade/PE 2026', 'professor-ensino-infantil')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'professor-ensino-infantil')
WHERE slug = 'professor-ensino-infantil-trindade-pe-2026';

-- Official objective-exam distribution: 10/10/15/15 = 20/20/30/30%.
-- Safe no-op before the content importer creates the course.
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
