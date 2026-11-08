UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('Legislação para Professores'),
    ('Conhecimentos Profissionais'),
    ('Conhecimentos Pedagógicos')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'professor-i-anos-iniciais-trindade-pe-2026');

UPDATE courses
SET module_id = NULL
WHERE slug = 'professor-i-anos-iniciais-trindade-pe-2026';

DELETE FROM modules WHERE slug = 'professor-i-anos-iniciais';
