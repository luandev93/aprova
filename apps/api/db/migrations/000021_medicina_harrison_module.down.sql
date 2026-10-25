-- Rollback only the module registration. Safe to roll back only before
-- any course or user grant has been attached to this module.
DELETE FROM modules
WHERE slug = 'medicina-harrison'
  AND NOT EXISTS (SELECT 1 FROM courses c WHERE c.module_id = modules.id)
  AND NOT EXISTS (SELECT 1 FROM user_modules um WHERE um.module_id = modules.id);
