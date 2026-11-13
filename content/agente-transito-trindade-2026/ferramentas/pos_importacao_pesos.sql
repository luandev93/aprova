-- Rodar DEPOIS de importar o manifesto de produção (sem pesos).
-- O importador do release vivo não grava exam_weight_percent; sem este passo os pesos
-- ficam NULL e o simulado completo divide as 50 questões igualmente entre as disciplinas
-- (12/13/12/13) em vez de 10/10/15/15.
-- Idempotente e restrito ao slug do curso. Equivale aos UPDATEs da migration 000036.
BEGIN;
UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'agente-transito')
WHERE slug = 'agente-transito-trindade-pe-2026';

UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais — Código de Trânsito Brasileiro', 30.00),
    ('Resoluções do CONTRAN', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'agente-transito-trindade-pe-2026');

-- Verificação: 4 disciplinas com 20/20/30/30; senão desfaz.
DO $$
BEGIN
  IF (SELECT count(*) FROM subjects s JOIN courses c ON c.id = s.course_id
      WHERE c.slug = 'agente-transito-trindade-pe-2026' AND s.exam_weight_percent IN (20, 30)) <> 4 THEN
    RAISE EXCEPTION 'pesos nao aplicados: esperado 4 disciplinas com 20/20/30/30';
  END IF;
END $$;
COMMIT;
