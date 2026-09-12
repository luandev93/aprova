UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('Informática'),
    ('Conhecimentos Profissionais — Agente de Combate às Endemias'),
    ('Saúde Pública')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'agente-endemias-trindade-pe-2026');

UPDATE courses
SET module_id = NULL
WHERE slug = 'agente-endemias-trindade-pe-2026';

DELETE FROM modules WHERE slug = 'agente-endemias';
