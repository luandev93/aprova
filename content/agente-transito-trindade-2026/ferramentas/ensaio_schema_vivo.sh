#!/usr/bin/env bash
# Ensaio de importação no schema do release VIVO (migrations 000001-000035 + 000036 do curso),
# com o importador desse release e o manifesto de produção (sem exam_weight_percent).
# Banco ISOLADO e descartável; nunca aponta para produção.
#
# Variáveis: PGHOST PGPORT PGUSER; DB (padrão aprova_live); MIGRATIONS (pasta com as
# *.up.sql de 000001 a 000036); MANIFEST (manifesto .producao.json); IMPORTER (binário
# content-import compilado do release vivo); OUT (pasta do log).
set -euo pipefail
DB="${DB:-aprova_live}"
MIGRATIONS="${MIGRATIONS:?defina MIGRATIONS}"
MANIFEST="${MANIFEST:?defina MANIFEST}"
IMPORTER="${IMPORTER:?defina IMPORTER}"
OUT="${OUT:-validacao}"
HERE="$(cd "$(dirname "$0")" && pwd)"
SLUG=agente-transito-trindade-pe-2026
LOG="$OUT/ensaio-schema-vivo.log"
URL="postgresql://${PGUSER}@${PGHOST}:${PGPORT}/${DB}?sslmode=disable"
mkdir -p "$OUT"; : > "$LOG"
say() { echo "$*" | tee -a "$LOG"; }
falha() { say "FALHA: $*"; exit 1; }
q() { psql -d "$DB" -At -F'|' -c "$1"; }

say "== identificacao =="
say "data_utc|$(date -u +%Y-%m-%dT%H:%M:%SZ)"
say "sha_conteudo|$(git rev-parse HEAD)"
say "manifesto|$(basename "$MANIFEST")"
say "manifesto_sha256|$(sha256sum "$MANIFEST" | cut -d' ' -f1)"
say "migrations|$(ls "$MIGRATIONS"/*.up.sql | wc -l) arquivos; ultima $(basename "$(ls "$MIGRATIONS"/*.up.sql | sort | tail -1)")"

say "== banco isolado e migrations =="
psql -d postgres -qc "DROP DATABASE IF EXISTS $DB" -c "CREATE DATABASE $DB" 2>&1 | grep -v NOTICE || true
for f in $(ls "$MIGRATIONS"/*.up.sql | sort); do psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$f" >>"$LOG" 2>&1 || falha "migration $(basename "$f")"; done
say "migrations aplicadas sem erro"

say "== o manifesto COMPLETO deve ser recusado pelo importador vivo (documenta a restricao) =="
COMPLETO="$(dirname "$MANIFEST")/agente-transito-trindade-pe-2026.json"
if [ -f "$COMPLETO" ]; then "$IMPORTER" -dry-run -file "$COMPLETO" 2>&1 | tail -1 | tee -a "$LOG" || true; fi

say "== alunos de teste e snapshot antes =="
psql -v ON_ERROR_STOP=1 -q -d "$DB" -c "INSERT INTO users (firebase_uid,email,display_name) VALUES ('aluno-seed','seed@example.invalid','Seed')" \
  -c "INSERT INTO user_module_access (user_id,module_id) SELECT u.id,m.id FROM users u, modules m WHERE u.firebase_uid='aluno-seed' AND m.slug='auxiliar-administrativo'"
DB="$DB" "$HERE/snapshot_tabelas.sh" > "$OUT/.snap_antes.txt"
say "tabelas_no_snapshot|$(wc -l < "$OUT/.snap_antes.txt")"

say "== dry-run e importacao (importador vivo) =="
"$IMPORTER" -dry-run -file "$MANIFEST" 2>&1 | tee -a "$LOG"
DATABASE_URL="$URL" "$IMPORTER" -file "$MANIFEST" 2>&1 | tee -a "$LOG"

say "== pesos antes do pos-passo (esperado: vazios) =="
q "SELECT s.title, coalesce(s.exam_weight_percent::text,'NULL') FROM subjects s JOIN courses c ON c.id=s.course_id WHERE c.slug='$SLUG' ORDER BY s.position" | tee -a "$LOG"
say "== pos_importacao_pesos.sql =="
psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$HERE/pos_importacao_pesos.sql" >>"$LOG" 2>&1 || falha "pos_importacao_pesos.sql"
DIST=$(q "SELECT string_agg(round(s.exam_weight_percent / t.total * 50)::int::text, '/' ORDER BY s.position) FROM courses c JOIN subjects s ON s.course_id=c.id CROSS JOIN (SELECT sum(s2.exam_weight_percent) total FROM subjects s2 JOIN courses c2 ON c2.id=s2.course_id WHERE c2.slug='$SLUG') t WHERE c.slug='$SLUG'")
say "distribuicao_simulado_50|$DIST"; [ "$DIST" = "10/10/15/15" ] || falha "distribuicao diferente de 10/10/15/15"

say "== invariantes =="
q "SELECT 'curso_publicado', c.is_published::text FROM courses c WHERE c.slug='$SLUG'" | tee -a "$LOG"
q "SELECT 'modulo', coalesce((SELECT slug FROM modules m WHERE m.id=c.module_id),'SEM MODULO') FROM courses c WHERE c.slug='$SLUG'" | tee -a "$LOG"
q "SELECT 'disciplinas|aulas|questoes|opcoes', (SELECT count(*) FROM subjects s WHERE s.course_id=c.id)||'|'||(SELECT count(*) FROM lessons l JOIN subjects s ON s.id=l.subject_id WHERE s.course_id=c.id)||'|'||(SELECT count(DISTINCT lq.question_id) FROM lesson_questions lq JOIN lessons l ON l.id=lq.lesson_id JOIN subjects s ON s.id=l.subject_id WHERE s.course_id=c.id)||'|'||(SELECT count(*) FROM question_options o JOIN questions qq ON qq.id=o.question_id JOIN subjects s ON s.id=qq.subject_id WHERE s.course_id=c.id) FROM courses c WHERE c.slug='$SLUG'" | tee -a "$LOG"
BAD=$(q "SELECT count(*) FROM (SELECT o.question_id FROM question_options o JOIN questions qq ON qq.id=o.question_id JOIN subjects s ON s.id=qq.subject_id JOIN courses c ON c.id=s.course_id AND c.slug='$SLUG' GROUP BY o.question_id HAVING sum(o.is_correct::int)<>1 OR count(*)<>5) x")
say "questoes_sem_uma_correta_ou_sem_5_alt|$BAD"; [ "$BAD" = 0 ] || falha "questoes invalidas"
[ "$(q "SELECT is_published::text FROM courses WHERE slug='$SLUG'")" = "false" ] || falha "curso nao esta despublicado"

say "== alunos e demais tabelas: antes x depois =="
DB="$DB" "$HERE/snapshot_tabelas.sh" > "$OUT/.snap_depois.txt"
diff "$OUT/.snap_antes.txt" "$OUT/.snap_depois.txt" >>"$LOG" && say "tabelas_nao_escritas|IDENTICAS" || falha "tabelas de alunos ou outros cursos mudaram"
rm -f "$OUT/.snap_antes.txt" "$OUT/.snap_depois.txt"

say "== segunda importacao (sem --replace) =="
set +e; SEG=$(DATABASE_URL="$URL" "$IMPORTER" -file "$MANIFEST" 2>&1); RC=$?; set -e
say "$SEG"; say "codigo_de_saida|$RC"
[ "$(q "SELECT count(*) FROM courses WHERE slug='$SLUG'")" = 1 ] || falha "curso duplicado"
echo "$SEG" | grep -qi "already exists" || falha "segunda importacao nao foi recusada"
[ "$(q "SELECT count(*) FROM questions")" = 1010 ] || falha "contagem de questoes mudou"
say "duplicatas|0"
say "== fim: PASS =="
