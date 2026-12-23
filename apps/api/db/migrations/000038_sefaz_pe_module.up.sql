-- Seed do módulo "SEFAZ PE". O curso em si é criado pelo content-import
-- (content/sefaz-pe-auditor-fiscal-2026-v3.json), mas o importador exige que
-- o module_slug já exista em modules.
INSERT INTO modules (name, slug)
VALUES ('SEFAZ PE', 'sefaz-pe')
ON CONFLICT (slug) DO NOTHING;

UPDATE courses
SET module_id = (SELECT id FROM modules WHERE slug = 'sefaz-pe')
WHERE slug = 'sefaz-pe-auditor-fiscal-2026';
