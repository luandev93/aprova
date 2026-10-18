-- name: CreatePlan :one
INSERT INTO plans (name, slug, price_cents, is_active)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetPlan :one
SELECT * FROM plans WHERE id = $1;

-- name: ListPlans :many
SELECT * FROM plans ORDER BY created_at DESC;

-- name: UpdatePlan :one
UPDATE plans
SET name = $2, slug = $3, price_cents = $4, is_active = $5, updated_at = now()
WHERE id = $1
RETURNING *;

-- name: DeletePlan :exec
DELETE FROM plans WHERE id = $1;
