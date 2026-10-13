\pset pager off
\set ON_ERROR_STOP on
\echo '=== READ-ONLY APROVA BILLING PREFLIGHT ==='

BEGIN TRANSACTION READ ONLY;

\echo 'schema migration state'
SELECT version, dirty FROM schema_migrations;

DO $$
DECLARE
    v BIGINT;
    d BOOLEAN;
    relkind "char";
    missing_columns INTEGER;
BEGIN
    SELECT version, dirty INTO v, d FROM schema_migrations LIMIT 1;
    IF v IS NULL THEN
        RAISE EXCEPTION 'schema_migrations has no version row';
    END IF;
    IF d THEN
        RAISE EXCEPTION 'schema_migrations is dirty at version %', v;
    END IF;

    SELECT c.relkind INTO relkind
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'user_modules';

    IF relkind IS DISTINCT FROM 'r'::"char" THEN
        RAISE EXCEPTION 'expected public.user_modules to be a table before billing migration; relkind=%', relkind;
    END IF;

    SELECT count(*) INTO missing_columns
    FROM (VALUES ('user_id'), ('module_id'), ('created_at')) AS required(column_name)
    WHERE NOT EXISTS (
        SELECT 1
        FROM information_schema.columns c
        WHERE c.table_schema='public'
          AND c.table_name='user_modules'
          AND c.column_name=required.column_name
    );
    IF missing_columns <> 0 THEN
        RAISE EXCEPTION 'public.user_modules is missing one or more required legacy columns';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM (VALUES
            ('user_module_access'),
            ('purchase_orders'),
            ('module_offers'),
            ('legal_documents'),
            ('module_access_grants'),
            ('legal_acceptances'),
            ('payment_webhook_events')
        ) AS target(name)
        WHERE to_regclass('public.' || target.name) IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'one or more billing target objects already exist; reconcile before generating migration';
    END IF;
END
$$;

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

\echo 'foreign keys touching user_modules (must survive rename)'
SELECT conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE contype='f'
  AND (conrelid='public.user_modules'::regclass OR confrelid='public.user_modules'::regclass)
ORDER BY conname;

\echo 'row counts only; no personal data is selected'
SELECT (SELECT count(*) FROM users) AS users,
       (SELECT count(*) FROM modules) AS modules,
       (SELECT count(*) FROM plans) AS plans,
       (SELECT count(*) FROM courses) AS courses,
       (SELECT count(*) FROM user_modules) AS user_module_rows;

\echo 'active modules missing exam dates (must not be sold)'
SELECT id, slug FROM modules WHERE is_active=true AND exam_date IS NULL ORDER BY slug;

\echo 'active plans summary'
SELECT id, slug, price_cents, is_active FROM plans ORDER BY slug;

\echo 'IMPORTANT: migration filenames are not inferred from this output.'
\echo 'Use prepare-production-billing-migration.sh only after this preflight passes.'

COMMIT;
\echo '=== PREFLIGHT PASS: no writes performed ==='
