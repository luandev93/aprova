#!/usr/bin/env python3
"""Revisão de correspondência estrita entre figura e legenda, sem mover imagens.

Trabalha apenas com metadados (identificação de parte/figura, linha, tipo de
contexto). Ausência de legenda no padrão estrito NÃO significa imagem órfã.
Não altera ZIPs, Markdown, banco, curso nem histórico de alunos.
"""
from __future__ import annotations

import argparse
from collections import Counter
import csv
import json
from pathlib import Path
import re
import zipfile

IMAGE = re.compile(r'!\[FIGURA\s+([^\]]+)\]\(([^)]+)\)', re.I)
PACKAGES = tuple(f'Harrison_22E_PTBR_parte{i}_de_4.zip' for i in range(1, 5))


def classify_following(lines: list[str]) -> str:
    if not lines:
        return 'sem_texto_posterior_na_janela'
    first = lines[0].strip()
    if first.startswith('!['):
        return 'outra_imagem_em_sequencia'
    if len(first) >= 80:
        return 'texto_corrido_apos_figura'
    return 'marcador_ou_texto_curto_apos_figura'


def audit(root: Path) -> tuple[list[dict], dict]:
    records = []
    inspected = 0
    for name in PACKAGES:
        with zipfile.ZipFile(root / name) as archive:
            for filename in archive.namelist():
                if not re.fullmatch(r'Parte_\d{2}\.md', filename):
                    continue
                text = archive.read(filename).decode('utf-8-sig')
                lines = text.splitlines()
                for match in IMAGE.finditer(text):
                    inspected += 1
                    label, image_path = match.groups()
                    pattern = re.compile(r'\*\*FIGURA\s+' + re.escape(label) + r'\b', re.I)
                    if pattern.search(text):
                        continue
                    line_index = text.count('\n', 0, match.start())
                    after = [v.strip() for v in lines[line_index+1:line_index+14] if v.strip()]
                    records.append({
                        'package': name, 'source': filename, 'figure': label,
                        'image': image_path, 'markdown_line': line_index+1,
                        'next_content_type': classify_following(after),
                        'strict_caption_match': False,
                        'needs_editorial_verification': True,
                    })
    counts = Counter(r['next_content_type'] for r in records)
    summary = {
        'schema': 'aprova.harrison22e.caption-triage.v2',
        'source_figures_inspected': inspected,
        'strict_caption_matches': inspected-len(records),
        'needs_manual_review': len(records),
        'categories': dict(sorted(counts.items())),
        'notes': 'Only exact **FIGURA X** matches are counted. No claim of missing captions.',
        'published': False,
    }
    return records, summary


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', required=True, type=Path)
    ap.add_argument('--out', required=True, type=Path)
    ap.add_argument('--summary', type=Path)
    args = ap.parse_args()
    rows, summary = audit(args.root)
    if args.out.exists() or (args.summary and args.summary.exists()):
        raise ValueError('relatório existente não pode ser substituído automaticamente')
    args.out.parent.mkdir(parents=True, exist_ok=True)
    columns = ['package','source','figure','image','markdown_line',
               'next_content_type','strict_caption_match','needs_editorial_verification']
    with args.out.open('x', newline='', encoding='utf-8-sig') as dest:
        writer = csv.DictWriter(dest, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)
    if args.summary:
        args.summary.parent.mkdir(parents=True, exist_ok=True)
        with args.summary.open('x', encoding='utf-8') as dest:
            json.dump(summary, dest, indent=2, ensure_ascii=False)
            dest.write('\n')
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == '__main__':
    main()
