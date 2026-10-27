#!/usr/bin/env bash
set -Eeuo pipefail

# Incrementally copies one batch of original Harrison PNGs to Git LFS and pushes
# only to content/medicina-harrison-brightspace. Run from the repository root.
# Usage: bash scripts/harrison-upload-assets.sh /path/to/harrison_S 03 1
# The source root must contain imagens/parte_03/manifest.json and its PNG files.

EXPECTED_BRANCH="content/medicina-harrison-brightspace"
BATCH_SIZE=50
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Uso: $0 <pasta_extraida_harrison_S> <parte_01-20> [lote=1]" >&2
  exit 2
fi

SOURCE_ROOT="$(cd "$1" && pwd)"
PART="$2"
BATCH="${3:-1}"
if [[ ! "$PART" =~ ^[0-9]{2}$ ]] || (( 10#$PART < 1 || 10#$PART > 20 )); then
  echo "A parte deve ser dois dígitos entre 01 e 20." >&2
  exit 2
fi
if [[ ! "$BATCH" =~ ^[1-9][0-9]*$ ]]; then
  echo "O número do lote deve ser um inteiro positivo." >&2
  exit 2
fi

if [[ "$(git rev-parse --show-toplevel 2>/dev/null || true)" != "$PWD" ]]; then
  echo "Execute o script a partir da raiz do repositório clonado." >&2
  exit 2
fi
CURRENT_BRANCH="$(git branch --show-current)"
if [[ "$CURRENT_BRANCH" != "$EXPECTED_BRANCH" ]]; then
  echo "ABORTADO: branch atual '$CURRENT_BRANCH'; esperado '$EXPECTED_BRANCH'." >&2
  exit 3
fi
if ! git lfs version >/dev/null 2>&1; then
  echo "Git LFS não está instalado. Instale/configure Git LFS antes de executar." >&2
  exit 4
fi
git remote get-url origin >/dev/null 2>&1 || { echo "Remote origin não encontrado." >&2; exit 4; }

SRC_PART="$SOURCE_ROOT/imagens/parte_$PART"
MANIFEST="$SRC_PART/manifest.json"
DEST_PART="content/medicina-harrison/imagens/parte_$PART"
STATUS="docs/medicina-harrison-execution-status.md"
if [[ ! -f "$MANIFEST" ]]; then
  echo "Manifesto ausente: $MANIFEST" >&2
  exit 5
fi
[[ -f "$STATUS" ]] || { echo "Status de execução ausente: $STATUS" >&2; exit 5; }

mapfile -t ASSETS < <(find "$SRC_PART" -maxdepth 1 -type f -name '*.png' -printf '%f\n' | LC_ALL=C sort)
SOURCE_COUNT="${#ASSETS[@]}"
EXPECTED_COUNT="$(python3 - "$MANIFEST" <<'PY'
import json, sys
with open(sys.argv[1], encoding="utf-8") as f:
    d = json.load(f)
print(len(d.get("assets", [])))
PY
)"
if [[ "$SOURCE_COUNT" -ne "$EXPECTED_COUNT" ]]; then
  echo "Contagem divergente: manifesto=$EXPECTED_COUNT PNGs=$SOURCE_COUNT em $SRC_PART" >&2
  exit 6
fi
TOTAL_BATCHES=$(( (SOURCE_COUNT + BATCH_SIZE - 1) / BATCH_SIZE ))
if (( BATCH > TOTAL_BATCHES )); then
  echo "Lote $BATCH fora do intervalo. Esta parte tem $SOURCE_COUNT imagens, em $TOTAL_BATCHES lotes." >&2
  exit 2
fi
START=$(( (BATCH - 1) * BATCH_SIZE ))
END=$(( START + BATCH_SIZE ))
(( END > SOURCE_COUNT )) && END="$SOURCE_COUNT"
BATCH_ASSETS=("${ASSETS[@]:$START:$((END-START))}")
mkdir -p "$DEST_PART"

if (( BATCH == 1 )); then
  if [[ -f "$DEST_PART/manifest.json" ]]; then
    cmp -s "$MANIFEST" "$DEST_PART/manifest.json" || {
      echo "Manifesto de destino já existe e difere da fonte; não sobrescrevi." >&2
      exit 7
    }
  else
    cp "$MANIFEST" "$DEST_PART/manifest.json"
  fi
fi

COPIED=0
for name in "${BATCH_ASSETS[@]}"; do
  src="$SRC_PART/$name"
  dst="$DEST_PART/$name"
  if [[ -f "$dst" ]]; then
    cmp -s "$src" "$dst" || { echo "Arquivo de destino diverge da fonte: $dst" >&2; exit 7; }
  else
    cp -- "$src" "$dst"
    cmp -s "$src" "$dst" || { echo "Falha na verificação após cópia: $name" >&2; exit 8; }
    COPIED=$((COPIED+1))
  fi
done

git lfs install
git lfs track 'content/medicina-harrison/imagens/**/*.png' >/dev/null
git add .gitattributes "$DEST_PART"

python3 - "$STATUS" "$PART" "$BATCH" "$TOTAL_BATCHES" "$START" "$END" "$SOURCE_COUNT" "$COPIED" "${BATCH_ASSETS[0]}" "${BATCH_ASSETS[-1]}" <<'PY'
from datetime import datetime, timezone, timedelta
from pathlib import Path
import sys
(status_path, part, batch, batches, start, end, total, copied, first, last) = sys.argv[1:]
path = Path(status_path)
text = path.read_text(encoding="utf-8")
marker = "## Histórico de lotes de imagens (Git LFS)"
if marker not in text:
    text += "\n\n" + marker + "\n"
local_tz = timezone(timedelta(hours=-3))
now = datetime.now(local_tz).strftime("%Y-%m-%d %H:%M:%S UTC-03")
record = (f"\n- {now}: Parte {part}, lote {batch}/{batches}; arquivos ordenados {int(start)+1}–{end} de {total}; "
          f"{copied} PNG(s) copiados novos nesta execução; intervalo de nomes `{first}` a `{last}`. "
          f"O script compara a cópia com a fonte. Próxima execução: Parte {part}, lote {int(batch)+1}/{batches} "
          f"se o lote atual não for o último.")
text += record + "\n"
path.write_text(text, encoding="utf-8")
PY

git add "$STATUS"
if git diff --cached --quiet; then
  echo "Nenhuma mudança nova para commit. Lote pode já estar no histórico local."
  exit 0
fi
git commit -m "assets(medicina-harrison): add part $PART image batch $BATCH via LFS"
COMMIT_SHA="$(git rev-parse HEAD)"
echo "Commit local criado: $COMMIT_SHA"
echo "Enviando commit e objetos Git LFS para origin/$EXPECTED_BRANCH..."
git push origin "$EXPECTED_BRANCH"
echo "PUSH CONCLUÍDO: $COMMIT_SHA"
echo "Parte $PART: $SOURCE_COUNT imagens; lote $BATCH/$TOTAL_BATCHES; novas cópias nesta execução: $COPIED."
if (( BATCH < TOTAL_BATCHES )); then
  echo "Próximo comando: bash scripts/harrison-upload-assets.sh \"$SOURCE_ROOT\" $PART $((BATCH+1))"
else
  echo "Parte $PART concluída. Escolha a próxima parte NN e comece pelo lote 1."
fi
