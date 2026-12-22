UPDATE courses
SET module_id = NULL
WHERE slug = 'sefaz-pe-auditor-fiscal-2026';

DELETE FROM modules
WHERE slug = 'sefaz-pe';
