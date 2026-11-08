UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('Informática'),
    ('Conhecimentos Profissionais — Agente Comunitário de Saúde'),
    ('Saúde Pública')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'acs-trindade-pe-2026');
