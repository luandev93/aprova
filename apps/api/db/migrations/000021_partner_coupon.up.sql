ALTER TABLE partners
    ADD COLUMN coupon_code TEXT,
    ADD COLUMN coupon_discount_percent INTEGER NOT NULL DEFAULT 10 CHECK (coupon_discount_percent = 10),
    ADD COLUMN coupon_created_at TIMESTAMPTZ;

CREATE UNIQUE INDEX idx_partners_coupon_code_unique
    ON partners (upper(coupon_code))
    WHERE coupon_code IS NOT NULL;
