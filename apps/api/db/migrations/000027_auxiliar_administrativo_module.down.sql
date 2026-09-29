UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('Informática'),
    ('Conhecimentos Profissionais'),
    ('Direito Administrativo')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (
    SELECT id FROM courses
    WHERE slug = 'auxiliar-administrativo-trindade-pe-2026'
  );

UPDATE courses
SET module_id = NULL
WHERE slug = 'auxiliar-administrativo-trindade-pe-2026';

DELETE FROM modules
WHERE slug = 'auxiliar-administrativo'
  AND NOT EXISTS (
    SELECT 1 FROM courses WHERE module_id = modules.id
  );
