UPDATE modules
SET exam_date = NULL,
    updated_at = now()
WHERE slug = 'acs'
  AND exam_date = DATE '2026-12-06';
