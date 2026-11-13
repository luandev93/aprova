#!/usr/bin/env bash
# Ensaio de importação isolado do manifesto do curso.
#
# Usa um PostgreSQL descartável já inicializado (não usa produção) e o
# importador oficial do APROVA. Requer: psql, content-import compilado.
#
# Variáveis:
#   PGHOST, PGPORT, PGUSER  — cluster isolado
#   DB                      — banco do ensaio (padrão: aprova_at)
#   MIGRATIONS              — pasta de migrations (inclui a migration do curso, 000036 no schema vivo)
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

SLUG="${SLUG:-agente-transito-trindade-pe-2026}"
GIT_SHA="${GIT_SHA:-$(git rev-parse HEAD)}"
MANIFEST_SHA256="$(sha256sum "$MANIFEST" | cut -d' ' -f1)"
IMPORTER_SHA="${IMPORTER_SHA:-n/d}"
URL="postgresql://${PGUSER}@${PGHOST}:${PGPORT}/${DB}?sslmode=disable"

echo "== identificação ==" | tee -a "$LOG"
echo "data_utc|$(date -u +%Y-%m-%dT%H:%M:%SZ)" | tee -a "$LOG"
echo "sha_conteudo|$GIT_SHA" | tee -a "$LOG"
echo "manifesto|$(basename "$MANIFEST")" | tee -a "$LOG"
echo "manifesto_sha256|$MANIFEST_SHA256" | tee -a "$LOG"
echo "importador_sha|$IMPORTER_SHA" | tee -a "$LOG"
echo "postgres|$(psql -d postgres -Atc 'show server_version')" | tee -a "$LOG"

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

echo "== curso, módulo e pesos ==" | tee -a "$LOG"
psql -d "$DB" -At -F'|' -c "
SELECT 'is_published', c.is_published::text FROM courses c WHERE c.slug = '$SLUG'
UNION ALL SELECT 'modulo', coalesce(m.slug, 'SEM MODULO') FROM courses c LEFT JOIN modules m ON m.id = c.module_id WHERE c.slug = '$SLUG'
UNION ALL SELECT 'questoes_distintas_no_curso', count(DISTINCT lq.question_id)::text FROM courses c JOIN subjects s ON s.course_id = c.id JOIN lessons l ON l.subject_id = s.id JOIN lesson_questions lq ON lq.lesson_id = l.id WHERE c.slug = '$SLUG'
UNION ALL SELECT 'questoes_sem_5_alternativas', count(*)::text FROM (SELECT question_id FROM question_options GROUP BY question_id HAVING count(*) <> 5) x;
" | tee -a "$LOG"
psql -d "$DB" -At -F'|' -c "
SELECT 'peso', s.title, s.exam_weight_percent, count(DISTINCT l.id), count(DISTINCT lq.question_id)
FROM courses c JOIN subjects s ON s.course_id = c.id JOIN lessons l ON l.subject_id = s.id
JOIN lesson_questions lq ON lq.lesson_id = l.id WHERE c.slug = '$SLUG' GROUP BY s.title, s.exam_weight_percent, s.position ORDER BY s.position;
" | tee -a "$LOG"

echo "== distribuição do simulado completo de 50 questões pelos pesos ==" | tee -a "$LOG"
DIST=$(psql -d "$DB" -At -c "
SELECT string_agg(round(s.exam_weight_percent / t.total * 50)::int::text, '/' ORDER BY s.position)
FROM courses c JOIN subjects s ON s.course_id = c.id
CROSS JOIN (SELECT sum(s2.exam_weight_percent) total FROM courses c2 JOIN subjects s2 ON s2.course_id = c2.id WHERE c2.slug = '$SLUG') t
WHERE c.slug = '$SLUG';")
echo "distribuicao|$DIST" | tee -a "$LOG"
if [ "$DIST" != "10/10/15/15" ]; then echo "FALHA: distribuição diferente de 10/10/15/15" | tee -a "$LOG"; exit 1; fi

contagem() {
  psql -d "$DB" -At -F'|' -c "SELECT (SELECT count(*) FROM courses), (SELECT count(*) FROM subjects), (SELECT count(*) FROM lessons), (SELECT count(*) FROM questions), (SELECT count(*) FROM question_options), (SELECT count(*) FROM lesson_questions);"
}

echo "== migration do curso reaplicada (idempotência) ==" | tee -a "$LOG"
ANTES=$(contagem)
psql -v ON_ERROR_STOP=1 -d "$DB" -q -f "$MIGRATIONS/000036_agente_transito_module.up.sql" >>"$LOG" 2>&1 && echo "reaplicada sem erro" | tee -a "$LOG"

echo "== segunda importação, sem -replace ==" | tee -a "$LOG"
set +e
SEGUNDA=$(DATABASE_URL="$URL" "$IMPORTER" -file "$MANIFEST" 2>&1)
RC=$?
set -e
echo "$SEGUNDA" | tee -a "$LOG"
echo "codigo_de_saida|$RC" | tee -a "$LOG"
DEPOIS=$(contagem)
echo "contagem_antes|$ANTES" | tee -a "$LOG"
echo "contagem_depois|$DEPOIS" | tee -a "$LOG"
if [ "$RC" -eq 0 ]; then echo "FALHA: a segunda importação não foi recusada" | tee -a "$LOG"; exit 1; fi
if [ "$ANTES" != "$DEPOIS" ]; then echo "FALHA: a segunda tentativa alterou as contagens" | tee -a "$LOG"; exit 1; fi
echo "duplicatas|0 (segunda tentativa recusada; contagens inalteradas)" | tee -a "$LOG"
psql -d "$DB" -At -F'|' -c "SELECT 'is_published_apos_segunda_tentativa', is_published::text FROM courses WHERE slug = '$SLUG';" | tee -a "$LOG"

echo "== fim ==" | tee -a "$LOG"
