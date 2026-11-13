#!/usr/bin/env bash
# Fecha a entrega: valida lotes, monta manifesto, confere vínculos, gera
# simulados e demonstrativo. O ensaio de importação é executado à parte
# (ferramentas/ensaio_importacao.sh) para manter o PostgreSQL isolado.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== 1. validação dos lotes =="
python3 ferramentas/validar_lotes.py

echo "== 2. manifesto, aulas e vínculos =="
python3 ferramentas/montar_manifesto.py

echo "== 3. conferência aula–carrossel =="
python3 ferramentas/conferir_vinculos.py

echo "== 4. simulados =="
python3 ferramentas/gerar_simulados.py

echo "== 5. demonstrativo =="
python3 ferramentas/gerar_demonstrativo.py

echo "== entrega fechada =="
