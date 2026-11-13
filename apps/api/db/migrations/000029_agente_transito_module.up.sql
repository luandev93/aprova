-- Prepara o módulo do curso "Agente de Trânsito — Trindade/PE 2026".
-- Idempotente: pode ser aplicado antes ou depois da importação do manifesto.
INSERT INTO modules (name, slug)
VALUES ('Agente de Trânsito — Trindade/PE 2026', 'agente-transito')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'agente-transito')
WHERE slug = 'agente-transito-trindade-pe-2026';

-- Pesos oficiais do edital: 10/10/15/15 questões e 20/14/40,5/25,5 pontos.
-- O manifesto v3 já carrega os mesmos pesos; o UPDATE cobre curso preexistente.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 14.00),
    ('Conhecimentos Profissionais — Código de Trânsito Brasileiro', 40.50),
    ('Resoluções do CONTRAN', 25.50)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (
    SELECT id FROM courses
    WHERE slug = 'agente-transito-trindade-pe-2026'
  );
