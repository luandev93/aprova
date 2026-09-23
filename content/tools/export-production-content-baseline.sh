#!/usr/bin/env bash
set -euo pipefail

# Read-only content baseline for APROVA production.
# Intended to run on the aprova-db VM (or another host with access to the
# postgres container). It deliberately excludes users, emails, auth data,
# subscriptions, attempts and study progress.
#
# It does not mutate PostgreSQL. Every query runs in a READ ONLY transaction.

DB_CONTAINER="${DB_CONTAINER:-aprova-db}"
OUT_DIR="${OUT_DIR:-aprova-content-baseline-$(date -u +%Y%m%dT%H%M%SZ)}"

mkdir -p "$OUT_DIR"

psql_ro() {
  sudo docker exec -i "$DB_CONTAINER" sh -lc '
    exec psql -X -v ON_ERROR_STOP=1       -U "$POSTGRES_USER"       -d "$POSTGRES_DB"
  '
}

echo "Exportando baseline somente-leitura para: $OUT_DIR"

psql_ro >"$OUT_DIR/metadata.txt" <<'SQL'
BEGIN READ ONLY;

SELECT 'captured_at_utc=' || to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
SELECT 'database=' || current_database();
SELECT 'server_version=' || current_setting('server_version');

SELECT 'schema_migrations';
SELECT version, dirty FROM schema_migrations ORDER BY version;

SELECT 'modules';
SELECT id, slug, name, exam_date
FROM modules
ORDER BY slug;

SELECT 'courses';
SELECT c.id,
       c.slug,
       c.title,
       c.is_published,
       m.slug AS module_slug,
       count(DISTINCT s.id) AS subjects,
       count(DISTINCT q.id) AS questions
FROM courses c
LEFT JOIN modules m ON m.id = c.module_id
LEFT JOIN subjects s ON s.course_id = c.id
LEFT JOIN questions q ON q.subject_id = s.id
GROUP BY c.id, c.slug, c.title, c.is_published, m.slug
ORDER BY c.slug;

SELECT 'table_counts';
SELECT 'courses' AS table_name, count(*)::bigint AS rows FROM courses
UNION ALL SELECT 'subjects', count(*) FROM subjects
UNION ALL SELECT 'lessons', count(*) FROM lessons
UNION ALL SELECT 'questions', count(*) FROM questions
UNION ALL SELECT 'question_options', count(*) FROM question_options
UNION ALL SELECT 'curriculum_topics', count(*) FROM curriculum_topics
UNION ALL SELECT 'question_topics', count(*) FROM question_topics
UNION ALL SELECT 'lesson_topics', count(*) FROM lesson_topics
UNION ALL SELECT 'question_sources', count(*) FROM question_sources
UNION ALL SELECT 'mock_exams', count(*) FROM mock_exams
UNION ALL SELECT 'mock_exam_questions', count(*) FROM mock_exam_questions
ORDER BY table_name;

ROLLBACK;
SQL

psql_ro >"$OUT_DIR/questions.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    q.id AS question_id,
    c.slug AS course_slug,
    s.id AS subject_id,
    s.title AS subject_title,
    l.id AS lesson_id,
    l.title AS lesson_title,
    lq.position AS lesson_position,
    q.statement,
    q.explanation,
    q.difficulty,
    q.review_status,
    q.is_active,
    qs.source_type,
    COALESCE(qs.board, '') AS source_board,
    COALESCE(qs.exam_title, '') AS source_exam_title,
    COALESCE(qs.organization, '') AS source_organization,
    COALESCE(qs.role, '') AS source_role,
    qs.exam_year AS source_exam_year,
    COALESCE(qs.question_ref, '') AS source_question_ref,
    COALESCE(qs.source_url, '') AS source_url,
    COALESCE(qs.definitive_answer, '') AS source_definitive_answer,
    COALESCE(qs.notes, '') AS source_notes,
    EXISTS (
      SELECT 1
      FROM mock_exam_questions meq
      WHERE meq.question_id = q.id
    ) AS used_in_mock_exam
  FROM questions q
  JOIN subjects s ON s.id = q.subject_id
  JOIN courses c ON c.id = s.course_id
  LEFT JOIN lesson_questions lq ON lq.question_id = q.id
  LEFT JOIN lessons l ON l.id = lq.lesson_id
  LEFT JOIN question_sources qs ON qs.id = q.source_id
  ORDER BY c.slug, s.position, l.position NULLS LAST, lq.position NULLS LAST, q.id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL


psql_ro >"$OUT_DIR/questions-audit.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    q.id AS question_id,
    c.slug AS course_slug,
    encode(convert_to(q.statement, 'UTF8'), 'hex') AS statement_hex
  FROM questions q
  JOIN subjects s ON s.id = q.subject_id
  JOIN courses c ON c.id = s.course_id
  ORDER BY c.slug, q.id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/courses-audit.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    c.id AS course_id,
    c.slug AS course_slug,
    c.title,
    c.is_published,
    COALESCE(m.slug, '') AS module_slug
  FROM courses c
  LEFT JOIN modules m ON m.id = c.module_id
  ORDER BY c.slug
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/modules-audit.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT id AS module_id, slug AS module_slug, name, exam_date
  FROM modules
  ORDER BY slug
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/options.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    qo.question_id,
    qo.position,
    qo.body,
    qo.is_correct
  FROM question_options qo
  ORDER BY qo.question_id, qo.position
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/topics.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    ct.id AS topic_id,
    c.slug AS course_slug,
    s.id AS subject_id,
    s.title AS subject_title,
    ct.parent_id,
    ct.title AS topic_title,
    ct.position,
    ct.priority
  FROM curriculum_topics ct
  JOIN subjects s ON s.id = ct.subject_id
  JOIN courses c ON c.id = s.course_id
  ORDER BY c.slug, s.position, ct.position
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/question_topics.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT question_id, topic_id, relevance
  FROM question_topics
  ORDER BY question_id, relevance DESC, topic_id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/lesson_topics.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT lesson_id, topic_id
  FROM lesson_topics
  ORDER BY lesson_id, topic_id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/question_sources.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT
    id,
    source_type,
    COALESCE(board, '') AS board,
    COALESCE(exam_title, '') AS exam_title,
    COALESCE(organization, '') AS organization,
    COALESCE(role, '') AS role,
    exam_year,
    COALESCE(question_ref, '') AS question_ref,
    COALESCE(source_url, '') AS source_url,
    COALESCE(definitive_answer, '') AS definitive_answer,
    COALESCE(notes, '') AS notes,
    created_at
  FROM question_sources
  ORDER BY id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

psql_ro >"$OUT_DIR/mock_exam_question_ids.tsv" <<'SQL'
BEGIN READ ONLY;
COPY (
  SELECT DISTINCT question_id
  FROM mock_exam_questions
  ORDER BY question_id
) TO STDOUT WITH (FORMAT csv, HEADER true, DELIMITER E'\t');
ROLLBACK;
SQL

(
  cd "$OUT_DIR"
  sha256sum *.txt *.tsv > SHA256SUMS
)

echo "Baseline concluído sem dados pessoais."
echo "Arquivos:"
ls -lh "$OUT_DIR"
echo
echo "SHA256:"
cat "$OUT_DIR/SHA256SUMS"
