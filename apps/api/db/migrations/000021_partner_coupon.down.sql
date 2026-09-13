DROP INDEX IF EXISTS idx_partners_coupon_code_unique;

ALTER TABLE partners
    DROP COLUMN IF EXISTS coupon_created_at,
    DROP COLUMN IF EXISTS coupon_discount_percent,
    DROP COLUMN IF EXISTS coupon_code;
