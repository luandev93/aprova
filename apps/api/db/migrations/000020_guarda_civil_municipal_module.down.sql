UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('Informática'),
    ('Conhecimentos Profissionais — Guarda Civil Municipal'),
    ('Legislação Complementar')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'guarda-civil-municipal-trindade-pe-2026');

UPDATE courses
SET module_id = NULL
WHERE slug = 'guarda-civil-municipal-trindade-pe-2026';

DELETE FROM modules WHERE slug = 'guarda-civil-municipal';
