-- name: UpsertSubscription :one
INSERT INTO subscriptions (user_id, plan_id, status, current_period_end)
VALUES ($1, $2, $3, $4)
ON CONFLICT (user_id) DO UPDATE
SET plan_id = $2, status = $3, current_period_end = $4, updated_at = now()
RETURNING *;

-- name: GetSubscriptionByUser :one
SELECT * FROM subscriptions WHERE user_id = $1;

-- name: ListSubscriptions :many
SELECT * FROM subscriptions ORDER BY created_at DESC;

-- name: DeleteSubscription :exec
DELETE FROM subscriptions WHERE id = $1;
