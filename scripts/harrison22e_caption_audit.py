#!/usr/bin/env python3
"""Find figure links without an exact, bold-caption match in source Markdown.

Strict text-pattern triage only; does not claim that the caption is missing
or that the linked figure is semantically correct. No DB or deployment.
"""
from __future__ import annotations
import argparse
import csv
from pathlib import Path
import re
import zipfile

FIGURE = re.compile(r'!\[FIGURA\s+([^\]]+)\]\(([^)]+)\)')
ARCHIVE_NAMES = [f'Harrison_22E_PTBR_parte{i}_de_4.zip' for i in range(1, 5)]


def audit(root: Path) -> list[dict]:
    cases = []
    for archive_name in ARCHIVE_NAMES:
        with zipfile.ZipFile(root / archive_name) as z:
            for name in z.namelist():
                if not name.endswith('.md'):
                    continue
                body = z.read(name).decode('utf-8-sig')
                for match in FIGURE.finditer(body):
                    label, image_path = match.groups()
                    expected = re.compile(r'\*\*FIGURA\s+' + re.escape(label) + r'\b', re.I)
                    if not expected.search(body):
                        cases.append({
                            'package': archive_name, 'markdown': name,
                            'figure': label, 'image': image_path,
                            'finding': 'no_exact_bold_caption_match',
                        })
    return cases


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    if args.out.exists():
        raise ValueError('Não sobrescrever relatório anterior: ' + str(args.out))
    rows = audit(args.root)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open('x', newline='', encoding='utf-8') as dst:
        writer = csv.DictWriter(dst, fieldnames=['package','markdown','figure','image','finding'])
        writer.writeheader()
        writer.writerows(rows)
    print(f'Casos que exigem revisão de legendas: {len(rows)}; auditoria estrita, não comprova ausência de legenda')


if __name__ == '__main__':
    main()
