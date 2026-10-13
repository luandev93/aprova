DROP VIEW IF EXISTS user_modules;

ALTER TABLE user_module_access
    DROP COLUMN IF EXISTS source_order_id,
    DROP COLUMN IF EXISTS access_expires_at;

ALTER TABLE user_module_access RENAME TO user_modules;

DROP TABLE IF EXISTS payment_webhook_events;
DROP TABLE IF EXISTS legal_acceptances;
DROP TABLE IF EXISTS module_access_grants;
DROP TABLE IF EXISTS purchase_orders;
DROP TABLE IF EXISTS module_offers;
DROP TABLE IF EXISTS legal_documents;
