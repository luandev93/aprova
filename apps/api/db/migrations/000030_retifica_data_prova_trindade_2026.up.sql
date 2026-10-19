-- Retificação oficial do cronograma do concurso de Trindade/PE 2026.
-- Provas originalmente previstas para 05-06/12/2026 foram adiadas
-- para 12-13/12/2026.
--
-- Estes módulos estavam cadastrados no segundo dia do cronograma
-- (06/12/2026), portanto passam para 13/12/2026.
--
-- WHERE exam_date = 2026-12-06 torna esta migration idempotente em
-- ambientes onde o hotfix de produção já foi aplicado manualmente.

UPDATE modules
SET exam_date = DATE '2026-12-13'
WHERE slug IN (
  'acs',
  'agente-endemias',
  'enfermeiro',
  'farmaceutico',
  'professor-i-anos-iniciais',
  'tecnico-enfermagem'
)
AND exam_date = DATE '2026-12-06';
