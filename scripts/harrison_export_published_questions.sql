-- Read-only snapshot export of all question content in published courses.
-- Includes inactive questions too, so retired content is not silently reintroduced.
-- No users, attempts, auth data, payments, or tokens are selected.
-- Run with an account that has SELECT-only permissions.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;

COPY (
    SELECT jsonb_build_object(
        'question_id', q.id::text,
        'course_id', c.id::text,
        'course_title', c.title,
        'course_slug', c.slug,
        'subject_id', s.id::text,
        'subject_title', s.title,
        'subject_position', s.position,
        'statement', q.statement,
        'explanation', q.explanation,
        'topic', q.topic,
        'difficulty', q.difficulty,
        'source_type', q.source_type,
        'source_board', q.source_board,
        'source_exam', q.source_exam,
        'source_year', q.source_year,
        'source_question_ref', q.source_question_ref,
        'review_status', q.review_status,
        'is_active', q.is_active,
        'source', CASE
            WHEN qs.id IS NULL THEN NULL
            ELSE jsonb_build_object(
                'source_type', qs.source_type,
                'board', qs.board,
                'exam_title', qs.exam_title,
                'organization', qs.organization,
                'role', qs.role,
                'exam_year', qs.exam_year,
                'question_ref', qs.question_ref,
                'source_url', qs.source_url,
                'definitive_answer', qs.definitive_answer
            )
        END,
        'options', COALESCE(option_rows.options, '[]'::jsonb)
    )::text
    FROM courses c
    JOIN subjects s ON s.course_id = c.id
    JOIN questions q ON q.subject_id = s.id
    LEFT JOIN question_sources qs ON qs.id = q.source_id
    LEFT JOIN LATERAL (
        SELECT jsonb_agg(
            jsonb_build_object(
                'body', o.body,
                'is_correct', o.is_correct,
                'position', o.position
            )
            ORDER BY o.position ASC, o.id ASC
        ) AS options
        FROM question_options o
        WHERE o.question_id = q.id
    ) option_rows ON true
    WHERE c.is_published = true
    ORDER BY c.title, s.position, q.created_at, q.id
) TO STDOUT WITH (FORMAT csv, HEADER false);

COMMIT;
