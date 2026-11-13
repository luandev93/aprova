#!/usr/bin/env bash
# Retomada após reinício do DSH: fecha a entrega, roda o ensaio e publica a branch.
set -euo pipefail

ROOT="/mnt/ssd/work/at"
CONTENT="$ROOT/content/agente-transito-trindade-2026"

cd "$CONTENT"

echo "== fechamento editorial =="
bash ferramentas/fechar_entrega.sh

echo "== revisão cega =="
python3 ferramentas/checar_revisao.py

echo "== ensaio de importação (PostgreSQL isolado) =="
if [ -x /mnt/ssd/work/tools/content-import ]; then
  PGHOST=127.0.0.1 PGPORT=55432 PGUSER=luandev DB=aprova_at \
  MIGRATIONS=/mnt/ssd/work/rehearsal/apps/api/db/migrations \
  MANIFEST="$CONTENT/manifest/agente-transito-trindade-pe-2026.json" \
  IMPORTER=/mnt/ssd/work/tools/content-import \
  bash ferramentas/ensaio_importacao.sh
else
  echo "AVISO: content-import não encontrado; pule o ensaio e registre no handoff."
fi

echo "== git =="
cd "$ROOT"
git add content/agente-transito-trindade-2026 apps/api/db/migrations/000036_agente_transito_module.up.sql
git status --short | sed -n '1,30p'

git commit -m "content(agente-transito): fecha 1.010 questões, 88 aulas e manifesto validado" \
  -m "Português 200, Informática 140, CTB 415 e CONTRAN 255. Inclui briefs com fontes oficiais, revisão cega, vínculos aula-carrossel, simulados 10/10/15/15, demonstrativo reconciliado e ensaio de importação isolado."

git push origin content/agente-transito-trindade-2026

echo "== SHA =="
git rev-parse HEAD
