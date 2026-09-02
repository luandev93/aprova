-- name: CreateCourse :one
INSERT INTO courses (title, slug, description, is_published)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetCourse :one
SELECT * FROM courses WHERE id = $1;

-- name: ListCourses :many
SELECT * FROM courses ORDER BY created_at DESC;

-- name: ListPublishedCourses :many
SELECT * FROM courses WHERE is_published = true ORDER BY created_at DESC;

-- name: UpdateCourse :one
UPDATE courses
SET title = $2, slug = $3, description = $4, is_published = $5, updated_at = now()
WHERE id = $1
RETURNING *;

-- name: DeleteCourse :exec
DELETE FROM courses WHERE id = $1;
