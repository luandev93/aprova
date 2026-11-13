-- Prepara o módulo do curso "Agente de Trânsito — Trindade/PE 2026".
-- Idempotente: pode ser aplicado antes ou depois da importação do manifesto.
INSERT INTO modules (name, slug)
VALUES ('Agente de Trânsito — Trindade/PE 2026', 'agente-transito')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'agente-transito')
WHERE slug = 'agente-transito-trindade-pe-2026';

-- O edital distribui 10/10/15/15 questões em 50. exam_weight_percent define a
-- distribuição de questões do simulado completo, portanto 20/20/30/30, como no
-- Auxiliar Administrativo (000028). O manifesto v3 carrega os mesmos pesos; o
-- UPDATE cobre curso preexistente.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais — Código de Trânsito Brasileiro', 30.00),
    ('Resoluções do CONTRAN', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (
    SELECT id FROM courses
    WHERE slug = 'agente-transito-trindade-pe-2026'
  );
