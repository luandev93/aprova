#!/usr/bin/env python3
"""Valida as quatro remessas do Harrison 22E sem conectar ao banco."""
from __future__ import annotations

import argparse
from collections import Counter
import json
from pathlib import Path
import re
import sys
import zipfile
from harrison22e_prepare import scan_archive

PACKAGE_NAMES = [f'Harrison_22E_PTBR_parte{i}_de_4.zip' for i in range(1, 5)]
PNG_MAGIC = bytes.fromhex('89504e470d0a1a0a')


def validate_bundle(root: Path) -> dict:
    result = {
        'schema': 'aprova.harrison22e.bundle-audit.v1',
        'mode': 'NO_DB_READ_ONLY', 'published': False,
        'chapter_spans_verified': False, 'parts': [], 'packages': [], 'issues': [],
    }
    numbers, chapters, media = [], [], []
    for package_no, filename in enumerate(PACKAGE_NAMES, start=1):
        path = root / filename
        if not path.is_file():
            raise ValueError('pacote não encontrado: ' + filename)
        audit = scan_archive(path, extract_to=None)
        result['packages'].append({
            'number': package_no, 'filename': filename,
            'sha256': audit['archive_sha256'],
            'chapter_count': audit['total_chapters_indexed'],
            'figure_count': audit['total_images'],
        })
        for issue in audit['issues']:
            result['issues'].append({'package': package_no, **issue})
        with zipfile.ZipFile(path) as z:
            for part in audit['parts']:
                number = part['part_number']
                numbers.append(number)
                text = z.read(part['markdown_file']).decode('utf-8-sig')
                heading = text.splitlines()[0]
                title = re.sub(r'^#\s*PARTE\s+\d+\s+—\s+PARTE\s+\d+\s+',
                               '', heading, flags=re.I)
                result['parts'].append({
                    'number': number, 'title': title, 'package': package_no,
                    'markdown_sha256': part['markdown_sha256'],
                    'first_chapter': part['chapter_index'][0]['number'],
                    'last_chapter': part['chapter_index'][-1]['number'],
                    'chapter_count': part['chapter_count'],
                    'figure_count': part['image_count'],
                })
                chapters.extend(c['number'] for c in part['chapter_index'])
                for image in part['image_files']:
                    media.append(image['path'])
                    with z.open(image['path']) as src:
                        if src.read(len(PNG_MAGIC)) != PNG_MAGIC:
                            result['issues'].append({'type': 'invalid_png', 'path': image['path']})
    for kind, values in [('duplicate_part', numbers),
                         ('duplicate_chapter', chapters),
                         ('duplicate_image_name', media)]:
        duplicates = sorted(v for v, amount in Counter(values).items() if amount > 1)
        if duplicates:
            result['issues'].append({'type': kind, 'items': duplicates})
    for kind, actual, expected in [
        ('missing_parts', numbers, range(1, 21)),
        ('missing_chapters', chapters, range(1, 506)),
    ]:
        missing = sorted(set(expected) - set(actual))
        unexpected = sorted(set(actual) - set(expected))
        if missing or unexpected:
            result['issues'].append({
                'type': kind, 'missing': missing, 'unexpected': unexpected,
            })
    result['parts'].sort(key=lambda p: p['number'])
    result['totals'] = {
        'packages': len(result['packages']), 'parts': len(numbers),
        'chapters': len(chapters), 'figures': len(media),
    }
    result['passed'] = not result['issues'] and result['totals'] == {
        'packages': 4, 'parts': 20, 'chapters': 505, 'figures': 1926,
    }
    return result


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', type=Path, required=True)
    ap.add_argument('--out', type=Path)
    args = ap.parse_args()
    result = validate_bundle(args.root)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open('x', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
            f.write('\n')
    print(json.dumps({
        'passed': result['passed'], 'totals': result['totals'],
        'issues': result['issues'], 'published': False,
    }, ensure_ascii=False))
    return 0 if result['passed'] else 2


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile, UnicodeError) as e:
        print('harrison22e_bundle_audit:', e, file=sys.stderr)
        sys.exit(2)
