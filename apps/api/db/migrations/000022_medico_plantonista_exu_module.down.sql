UPDATE subjects s
SET exam_weight_percent = NULL, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa'),
    ('História e Geografia de Exu (PE)'),
    ('Direito Administrativo'),
    ('Conhecimentos Profissionais — Médico Plantonista'),
    ('Saúde Pública')
) AS titles(title)
WHERE s.title = titles.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'medico-plantonista-exu-pe-2026');

UPDATE courses
SET module_id = NULL
WHERE slug = 'medico-plantonista-exu-pe-2026';

DELETE FROM modules WHERE slug = 'medico-plantonista-exu-pe-2026';
