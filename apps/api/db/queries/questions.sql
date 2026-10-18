-- name: CreateQuestion :one
INSERT INTO questions (subject_id, statement, explanation)
VALUES ($1, $2, $3)
RETURNING *;

-- name: GetQuestion :one
SELECT * FROM questions WHERE id = $1;

-- name: ListQuestionsBySubject :many
SELECT * FROM questions WHERE subject_id = $1 ORDER BY created_at ASC;

-- name: UpdateQuestion :one
UPDATE questions
SET statement = $2, explanation = $3, updated_at = now()
WHERE id = $1
RETURNING *;

-- name: DeleteQuestion :exec
DELETE FROM questions WHERE id = $1;

-- name: CreateQuestionOption :one
INSERT INTO question_options (question_id, body, is_correct, position)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: ListOptionsByQuestion :many
SELECT * FROM question_options WHERE question_id = $1 ORDER BY position ASC;

-- name: DeleteOptionsByQuestion :exec
DELETE FROM question_options WHERE question_id = $1;
