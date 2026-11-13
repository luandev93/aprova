#!/usr/bin/env bash
# Impressão digital (contagem + md5 das linhas) de TODAS as tabelas base do schema public
# que a importação não escreve: alunos, acessos, tentativas, progresso, simulados, cobrança etc.
# Rodar antes e depois da importação e comparar com diff. Somente leitura.
# Uso: PGHOST=... PGPORT=... PGUSER=... DB=nome ./snapshot_tabelas.sh > antes.txt
set -euo pipefail
DB="${DB:?defina DB}"
# Tabelas que o importador escreve (e o módulo/migrations do curso).
EXCLUIR="'courses','subjects','curriculum_topics','lessons','lesson_topics','questions','lesson_questions','question_topics','question_options','question_sources','modules','schema_migrations'"
psql -d "$DB" -At -c "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' AND table_name NOT IN ($EXCLUIR) ORDER BY 1" |
while read -r t; do
  printf '%s|' "$t"
  psql -d "$DB" -At -c "SELECT count(*) || '|' || coalesce(md5(string_agg(x::text, '' ORDER BY x::text)), '-') FROM \"$t\" x"
done
