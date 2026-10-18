-- name: CreateSubject :one
INSERT INTO subjects (course_id, title, position)
VALUES ($1, $2, $3)
RETURNING *;

-- name: GetSubject :one
SELECT * FROM subjects WHERE id = $1;

-- name: ListSubjectsByCourse :many
SELECT * FROM subjects WHERE course_id = $1 ORDER BY position ASC, created_at ASC;

-- name: UpdateSubject :one
UPDATE subjects
SET title = $2, position = $3, updated_at = now()
WHERE id = $1
RETURNING *;

-- name: DeleteSubject :exec
DELETE FROM subjects WHERE id = $1;
