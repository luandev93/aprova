#!/usr/bin/env bash
# Ensaio de importação isolado do manifesto do curso.
#
# Usa um PostgreSQL descartável já inicializado (não usa produção) e o
# importador oficial do APROVA. Requer: psql, content-import compilado.
#
# Variáveis:
#   PGHOST, PGPORT, PGUSER  — cluster isolado
#   DB                      — banco do ensaio (padrão: aprova_at)
#   MIGRATIONS              — pasta de migrations (inclui a 000029)
#   MANIFEST                — manifesto schema v3
#   IMPORTER                — binário content-import
set -euo pipefail

DB="${DB:-aprova_at}"
MIGRATIONS="${MIGRATIONS:?defina MIGRATIONS}"
MANIFEST="${MANIFEST:?defina MANIFEST}"
IMPORTER="${IMPORTER:?defina IMPORTER}"
OUT="${OUT:-validacao}"
LOG="$OUT/ensaio-importacao.log"

mkdir -p "$OUT"
: > "$LOG"

echo "== banco isolado ==" | tee -a "$LOG"
psql -d postgres -c "DROP DATABASE IF EXISTS $DB;" >>"$LOG" 2>&1
psql -d postgres -c "CREATE DATABASE $DB;" >>"$LOG" 2>&1

echo "== migrations ==" | tee -a "$LOG"
for f in $(ls "$MIGRATIONS"/*.up.sql | sort); do
  echo "  $(basename "$f")" | tee -a "$LOG"
  psql -v ON_ERROR_STOP=1 -d "$DB" -q -f "$f" >>"$LOG" 2>&1
done

echo "== dry-run ==" | tee -a "$LOG"
DRY=$("$IMPORTER" -dry-run -file "$MANIFEST" 2>&1)
echo "$DRY" | tee -a "$LOG"

echo "== importação ==" | tee -a "$LOG"
FULL=$(DATABASE_URL="postgresql://${PGUSER}@${PGHOST}:${PGPORT}/${DB}?sslmode=disable" \
  "$IMPORTER" -file "$MANIFEST" 2>&1)
echo "$FULL" | tee -a "$LOG"

echo "== invariantes ==" | tee -a "$LOG"
psql -d "$DB" -At -F'|' -c "
SELECT 'courses', count(*) FROM courses
UNION ALL SELECT 'subjects', count(*) FROM subjects
UNION ALL SELECT 'lessons', count(*) FROM lessons
UNION ALL SELECT 'questions', count(*) FROM questions
UNION ALL SELECT 'options', count(*) FROM question_options
UNION ALL SELECT 'topics', count(*) FROM curriculum_topics
UNION ALL SELECT 'sources', count(*) FROM question_sources
UNION ALL SELECT 'sem_uma_correta', count(*) FROM (
  SELECT question_id FROM question_options GROUP BY question_id HAVING sum(is_correct::int) <> 1
) x
UNION ALL SELECT 'sem_aula', count(*) FROM questions q
  LEFT JOIN lesson_questions lq ON lq.question_id = q.id WHERE lq.question_id IS NULL
UNION ALL SELECT 'gabarito_sem_topico', count(*) FROM questions q
  LEFT JOIN question_topics qt ON qt.question_id = q.id WHERE qt.question_id IS NULL;
" | tee -a "$LOG"

psql -d "$DB" -At -F'|' -c "
SELECT 'aulas_com_carrossel', count(*) FROM (
  SELECT lesson_id FROM lesson_questions GROUP BY lesson_id
) x
UNION ALL SELECT 'min_questoes_aula', min(n) FROM (
  SELECT lesson_id, count(*) n FROM lesson_questions GROUP BY lesson_id
) y
UNION ALL SELECT 'max_questoes_aula', max(n) FROM (
  SELECT lesson_id, count(*) n FROM lesson_questions GROUP BY lesson_id
) z;
" | tee -a "$LOG"

echo "== fim ==" | tee -a "$LOG"
