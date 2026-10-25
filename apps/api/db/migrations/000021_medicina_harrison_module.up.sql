-- Registers Medicina Harrison as a separate access-controlled module.
-- The course/content is intentionally not created or published by this migration;
-- the content importer will add it after editorial preparation and validation.
-- Student visibility remains governed by active module + user_modules grant +
-- published course, enforced by the existing student catalog/study queries.
INSERT INTO modules (name, slug)
VALUES ('Medicina Harrison', 'medicina-harrison')
ON CONFLICT (slug) DO NOTHING;
