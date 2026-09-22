#!/usr/bin/env bash
set -euo pipefail

# Runs contentimport integration tests against a disposable PostgreSQL 16.
# Never points at production and never reads DATABASE_URL from the caller.
# Requirements: docker, go, bash.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
API_DIR="$ROOT_DIR/apps/api"
MIGRATIONS_DIR="$API_DIR/db/migrations"

CONTAINER="${CONTAINER:-aprova-contentimport-test}"
PORT="${PORT:-55432}"
DB_USER="aprova"
DB_PASS="aprova"
DB_NAME="aprova"

cleanup() {
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
}
trap cleanup EXIT

cleanup

docker run -d --rm   --name "$CONTAINER"   -e POSTGRES_USER="$DB_USER"   -e POSTGRES_PASSWORD="$DB_PASS"   -e POSTGRES_DB="$DB_NAME"   -p "127.0.0.1:$PORT:5432"   postgres:16 >/dev/null

for _ in $(seq 1 60); do
  if docker exec "$CONTAINER" pg_isready -U "$DB_USER" -d "$DB_NAME" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

docker exec "$CONTAINER" pg_isready -U "$DB_USER" -d "$DB_NAME" >/dev/null

echo "Applying migrations to disposable PostgreSQL..."
for migration in "$MIGRATIONS_DIR"/*.up.sql; do
  echo "  $(basename "$migration")"
  docker exec -i "$CONTAINER" psql     -v ON_ERROR_STOP=1     -U "$DB_USER"     -d "$DB_NAME" < "$migration" >/dev/null
done

TEST_DATABASE_URL="postgresql://$DB_USER:$DB_PASS@127.0.0.1:$PORT/$DB_NAME?sslmode=disable"

echo "Running contentimport tests..."
(
  cd "$API_DIR"
  DATABASE_URL="$TEST_DATABASE_URL" go test ./internal/contentimport -count=1 -v
)

echo "Checking migration-sensitive invariants..."
docker exec -i "$CONTAINER" psql   -v ON_ERROR_STOP=1   -U "$DB_USER"   -d "$DB_NAME" <<'SQL'
SELECT
  to_regclass('public.question_sources') IS NOT NULL AS question_sources_exists,
  to_regclass('public.curriculum_topics') IS NOT NULL AS curriculum_topics_exists,
  to_regclass('public.mock_exam_questions') IS NOT NULL AS mock_exam_questions_exists;

SELECT column_name
FROM information_schema.columns
WHERE table_schema='public'
  AND table_name='questions'
  AND column_name IN ('source_id','difficulty','review_status','is_active')
ORDER BY column_name;
SQL

echo "Isolated contentimport test suite completed successfully."
