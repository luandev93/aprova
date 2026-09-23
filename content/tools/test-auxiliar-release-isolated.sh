#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
API_DIR="$ROOT_DIR/apps/api"
MIGRATIONS_DIR="$API_DIR/db/migrations"
MANIFEST="$ROOT_DIR/content/auxiliar-administrativo-trindade-pe-2026-v3.candidate.json"

CONTAINER="${CONTAINER:-aprova-auxiliar-release-test}"
PORT="${PORT:-55433}"
DB_USER="aprova"
DB_PASS="aprova"
DB_NAME="aprova"
DB_URL="postgresql://$DB_USER:$DB_PASS@127.0.0.1:$PORT/$DB_NAME?sslmode=disable"

cleanup() { docker rm -f "$CONTAINER" >/dev/null 2>&1 || true; }
trap cleanup EXIT
cleanup

cd "$ROOT_DIR"
node content/tools/build-auxiliar-administrativo-manifest.mjs
(
  cd "$API_DIR"
  go run ./cmd/content-import -file "$MANIFEST" -dry-run
)

docker run -d --rm   --name "$CONTAINER"   -e POSTGRES_USER="$DB_USER"   -e POSTGRES_PASSWORD="$DB_PASS"   -e POSTGRES_DB="$DB_NAME"   -p "127.0.0.1:$PORT:5432" postgres:16 >/dev/null

for _ in $(seq 1 60); do
  if docker exec "$CONTAINER" pg_isready -U "$DB_USER" -d "$DB_NAME" >/dev/null 2>&1; then break; fi
  sleep 1
done
docker exec "$CONTAINER" pg_isready -U "$DB_USER" -d "$DB_NAME" >/dev/null

for migration in "$MIGRATIONS_DIR"/*.up.sql; do
  docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U "$DB_USER" -d "$DB_NAME" < "$migration" >/dev/null
done

# Sentinel unrelated to the new course: the additive import must not touch it.
docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U "$DB_USER" -d "$DB_NAME" <<'SQL' >/dev/null
INSERT INTO courses (title, slug, description, is_published)
VALUES ('Sentinel course', 'sentinel-existing-course', 'must survive', false);
SQL

(
  cd "$API_DIR"
  DATABASE_URL="$DB_URL" go test ./internal/contentimport -count=1
  DATABASE_URL="$DB_URL" go run ./cmd/content-import -file "$MANIFEST"
)

docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U "$DB_USER" -d "$DB_NAME" <<'SQL'
DO $$
DECLARE
  v_course uuid;
  v_module_slug text;
  v_subjects int;
  v_lessons int;
  v_topics int;
  v_questions int;
  v_options int;
  v_published boolean;
  v_sentinel int;
  v_weight_sum numeric;
BEGIN
  SELECT c.id, m.slug, c.is_published INTO v_course, v_module_slug, v_published
  FROM courses c JOIN modules m ON m.id=c.module_id
  WHERE c.slug='auxiliar-administrativo-trindade-pe-2026';

  IF v_course IS NULL THEN RAISE EXCEPTION 'course not imported'; END IF;
  IF v_module_slug <> 'auxiliar-administrativo' THEN RAISE EXCEPTION 'wrong module: %', v_module_slug; END IF;
  IF v_published THEN RAISE EXCEPTION 'fresh course must be unpublished'; END IF;

  SELECT count(*), COALESCE(sum(exam_weight_percent),0)
    INTO v_subjects, v_weight_sum FROM subjects WHERE course_id=v_course;
  SELECT count(*) INTO v_lessons FROM lessons l JOIN subjects s ON s.id=l.subject_id WHERE s.course_id=v_course;
  SELECT count(*) INTO v_topics FROM curriculum_topics t JOIN subjects s ON s.id=t.subject_id WHERE s.course_id=v_course;
  SELECT count(*) INTO v_questions FROM questions q JOIN subjects s ON s.id=q.subject_id WHERE s.course_id=v_course;
  SELECT count(*) INTO v_options
    FROM question_options o JOIN questions q ON q.id=o.question_id JOIN subjects s ON s.id=q.subject_id
    WHERE s.course_id=v_course;
  SELECT count(*) INTO v_sentinel FROM courses WHERE slug='sentinel-existing-course';

  IF v_subjects <> 4 THEN RAISE EXCEPTION 'subjects=%',v_subjects; END IF;
  IF v_lessons <> 59 THEN RAISE EXCEPTION 'lessons=%',v_lessons; END IF;
  IF v_topics <> 59 THEN RAISE EXCEPTION 'topics=%',v_topics; END IF;
  IF v_questions <> 1200 THEN RAISE EXCEPTION 'questions=%',v_questions; END IF;
  IF v_options <> 6000 THEN RAISE EXCEPTION 'options=%',v_options; END IF;
  IF v_weight_sum <> 100 THEN RAISE EXCEPTION 'weight sum=%',v_weight_sum; END IF;
  IF v_sentinel <> 1 THEN RAISE EXCEPTION 'sentinel changed'; END IF;
END $$;

SELECT title, exam_weight_percent
FROM subjects
WHERE course_id=(SELECT id FROM courses WHERE slug='auxiliar-administrativo-trindade-pe-2026')
ORDER BY position;
SQL

set +e
(
  cd "$API_DIR"
  DATABASE_URL="$DB_URL" go run ./cmd/content-import -file "$MANIFEST"
) >/tmp/auxiliar-repeat-import.log 2>&1
repeat_status=$?
set -e
if [ "$repeat_status" -eq 0 ]; then
  echo "ERROR: second additive import unexpectedly succeeded" >&2
  cat /tmp/auxiliar-repeat-import.log >&2
  exit 1
fi
if ! grep -q 'already exists; refusing non-additive import' /tmp/auxiliar-repeat-import.log; then
  echo "ERROR: second import failed for an unexpected reason" >&2
  cat /tmp/auxiliar-repeat-import.log >&2
  exit 1
fi

echo "PASS: isolated Auxiliar release test"
echo "  1 course / 4 subjects / 59 lessons / 59 topics / 1200 questions / 6000 options"
echo "  exam weights sum 100"
echo "  unrelated sentinel preserved"
echo "  second import refused without --replace"
