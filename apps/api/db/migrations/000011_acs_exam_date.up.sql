UPDATE modules
SET exam_date = DATE '2026-12-06',
    updated_at = now()
WHERE slug = 'acs';
