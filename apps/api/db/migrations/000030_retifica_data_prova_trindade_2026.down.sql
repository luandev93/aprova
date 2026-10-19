-- Rollback técnico da migration 000030.
-- Usar somente se a própria migration precisar ser revertida.

UPDATE modules
SET exam_date = DATE '2026-12-06'
WHERE slug IN (
  'acs',
  'agente-endemias',
  'enfermeiro',
  'farmaceutico',
  'professor-i-anos-iniciais',
  'tecnico-enfermagem'
)
AND exam_date = DATE '2026-12-13';
