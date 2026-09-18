-- Seeds the "Guarda Civil Municipal — Trindade/PE 2026" module so the
-- schema v3 manifest (content/guarda-civil-municipal-trindade-pe-2026-v3.json,
-- module_slug "guarda-civil-municipal") has a module to attach to —
-- apps/api/internal/contentimport/content.go requires the module to already
-- exist by slug before importing a course into it. The course itself is
-- created by the importer, not by this migration, so the two statements
-- below are idempotent no-ops until that import actually runs (same pattern
-- as migration 000012 for the "enfermeiro" module/course). No exam_date is
-- set: the edital does not list a confirmed date for this cargo's prova
-- objetiva beyond 05-06/12/2026 (see docs/guarda-civil-municipal-handoff.md).
INSERT INTO modules (name, slug)
VALUES ('Guarda Civil Municipal — Trindade/PE 2026', 'guarda-civil-municipal')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'guarda-civil-municipal')
WHERE slug = 'guarda-civil-municipal-trindade-pe-2026';

-- Weights proportional to question count (10/10/15/15 de 50), mesma
-- convenção dos outros cursos de Nível Médio e Técnico (ACS, ACE, Técnico
-- de Enfermagem): 20/20/30/30, não os pesos em pontos por questão do Anexo
-- II do edital (que dariam 20/14/40,5/25,5 — ver seção "Pontuação" do
-- handoff). A no-op até o curso e suas disciplinas existirem (course_id
-- subquery retorna NULL, então o WHERE não bate com nada) — seguro de
-- aplicar antes da importação real do conteúdo.
UPDATE subjects s
SET exam_weight_percent = weights.percent, updated_at = now()
FROM (VALUES
    ('Língua Portuguesa', 20.00),
    ('Informática', 20.00),
    ('Conhecimentos Profissionais — Guarda Civil Municipal', 30.00),
    ('Legislação Complementar', 30.00)
) AS weights(title, percent)
WHERE s.title = weights.title
  AND s.course_id = (SELECT id FROM courses WHERE slug = 'guarda-civil-municipal-trindade-pe-2026');
