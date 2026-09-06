ALTER TABLE courses
    DROP CONSTRAINT IF EXISTS courses_published_requires_module;

DROP INDEX IF EXISTS user_modules_module_id_idx;
DROP TABLE IF EXISTS user_modules;

DROP INDEX IF EXISTS courses_module_id_idx;
ALTER TABLE courses
    DROP COLUMN IF EXISTS module_id;

DROP TABLE IF EXISTS modules;
