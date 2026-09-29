-- Seeds the "Médico Plantonista — Exu/PE 2026" module so the schema v3
-- manifest (content/medico-plantonista-exu-pe-2026-v3.json, module_slug
-- "medico-plantonista-exu-pe-2026") has a module to attach to —
-- apps/api/internal/contentimport/content.go requires the module to already
-- exist by slug before importing a course into it. The course itself is
-- created by the importer, not by this migration, so the two statements
-- below are idempotent no-ops until that import actually runs (same pattern
-- as migration 000020 for the "guarda-civil-municipal" module/course). No
-- exam_date is set: docs/medico-plantonista-exu-2026-plano.md does not list
-- a confirmed date for this cargo's prova objetiva beyond the 05/10/2026
-- publication target and the 18/10/2026 tentative prova date (CCI pending).
INSERT INTO modules (name, slug)
VALUES ('Médico Plantonista — Exu/PE 2026', 'medico-plantonista-exu-pe-2026')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'medico-plantonista-exu-pe-2026')
WHERE slug = 'medico-plantonista-exu-pe-2026';

-- Weights match the exact point scheme of Edital nº 001/2026 (IGEDUC),
-- Anexo II: Conhecimentos Gerais (Língua Portuguesa, História e Geografia
-- de Exu, Direito Administrativo) valem 1,25 ponto por questão;
-- Conhecimentos Específicos (Conhecimentos Profissionais, Saúde Pública)
-- valem 2,5 pontos por questão. Prova oficial: 10+5+5+15+15 = 50 questões,
-- 100 pontos no total, corte de 70 pontos, eliminação se qualquer
-- disciplina ficar zerada — ver docs/medico-plantonista-exu-2026-plano.md
-- §9.3. Pontos por disciplina: LP 10×1,25=12,5; HG 5×1,25=6,25;
-- DA 5×1,25=6,25; CP 15×2,5=37,5; SP 15×2,5=37,5 (soma 100).
-- exam_weight_percent aqui reflete essa proporção em pontos, não a
-- proporção de questões no banco de 1.203 questões usado para estudo.
-- A no-op até o curso e suas disciplinas existirem (course_id subquery
-- retorna NULL, então o WHERE não bate com nada) — seguro de aplicar
-- antes da importação real do conteúdo.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 12.50),
    ('História e Geografia de Exu (PE)', 6.25),
    ('Direito Administrativo', 6.25),
    ('Conhecimentos Profissionais — Médico Plantonista', 37.50),
    ('Saúde Pública', 37.50)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'medico-plantonista-exu-pe-2026');
