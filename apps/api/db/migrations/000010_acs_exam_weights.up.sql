-- Sets the official edital weight for the ACS Trindade-PE 2026 course's four
-- subjects, matching content/acs-trindade-pe-2026-curriculum.json exactly
-- (10/10/15/15 of 50 questions = 20/20/30/30%). Matched by course slug +
-- exact subject title, the same way migration 000004 seeds the "acs" module
-- link — a no-op if the course or a subject doesn't exist yet (idempotent,
-- safe to run before or after content import).
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais — Agente Comunitário de Saúde', 30.00),
    ('Saúde Pública', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'acs-trindade-pe-2026');
