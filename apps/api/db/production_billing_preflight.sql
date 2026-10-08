\pset pager off
\echo '=== READ-ONLY APROVA BILLING PREFLIGHT ==='
\echo 'schema migration state'
SELECT version, dirty FROM schema_migrations;

\echo 'existing entitlement/auth objects'
SELECT to_regclass('public.user_modules') AS user_modules,
       to_regclass('public.user_module_access') AS user_module_access,
       to_regclass('public.purchase_orders') AS purchase_orders,
       to_regclass('public.module_offers') AS module_offers,
       to_regclass('public.legal_documents') AS legal_documents,
       to_regclass('public.module_access_grants') AS module_access_grants,
       to_regclass('public.payment_webhook_events') AS payment_webhook_events;

\echo 'user_modules object kind (r=table, v=view)'
SELECT c.relname, c.relkind
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('user_modules','user_module_access');

\echo 'user_modules columns before billing migration'
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema='public' AND table_name IN ('user_modules','user_module_access')
ORDER BY table_name, ordinal_position;

\echo 'migration filenames are NOT inferred from this output; compare version with canonical release branch before renumbering.'
\echo 'row counts only; no personal data is selected'
SELECT (SELECT count(*) FROM users) AS users,
       (SELECT count(*) FROM modules) AS modules,
       (SELECT count(*) FROM plans) AS plans,
       (SELECT count(*) FROM courses) AS courses;

\echo 'active modules missing exam dates (must not be sold)'
SELECT id, slug FROM modules WHERE is_active=true AND exam_date IS NULL ORDER BY slug;

\echo 'active plans summary'
SELECT id, slug, price_cents, is_active FROM plans ORDER BY slug;
