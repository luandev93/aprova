#!/usr/bin/env python3
"""Index chapters in user-provided ZIPs without guessing text boundaries.

Read-only: emits only TOC titles, source pages and file provenance. Never
publishes source text, images, questions, answers or user progress.
"""
from __future__ import annotations
import argparse
import csv
import hashlib
import json
import re
import zipfile
from pathlib import Path

CHAPTER = re.compile(r'^- \\*\\*Cap[ií]tulo\\s+(\\d+)\\*\\*\\s+—\\s+(.+?)\\s+_\\(p\\.\\s*(\\d+)\\)_\\s*$', re.I)
PART = re.compile(r'^Parte_(\\d\\d)\\.md$')

def export(root: Path) -> dict:
    chapters, parts = [], []
    for number in range(1,5):
        path = root / f'Harrison_22E_PTBR_parte{number}_de_4.zip'
        with zipfile.ZipFile(path) as archive:
            for name in archive.namelist():
                match = PART.fullmatch(name)
                if match is None: continue
                part = int(match.group(1))
                parts.append(part)
                raw = archive.read(name)
                in_index = False
                for line in raw.decode('utf-8-sig').splitlines():
                    if line.startswith('## Resumo da Parte'):
                        in_index = True; continue
                    if in_index and line.strip() == '---': break
                    if not in_index: continue
                    m = CHAPTER.match(line)
                    if m is None: continue
                    number_str, title, source_page = m.groups()
                    chapters.append({
                        'chapter_number': int(number_str),
                        'title_pt_br_unreviewed': re.sub(r'^\\s*'+number_str+r'\\s+', '', title).strip(),
                        'source_pdf_page': int(source_page), 'part_number':part,
                        'source_zip_number':number, 'source_markdown':name,
                        'source_markdown_sha256':hashlib.sha256(raw).hexdigest(),
                        'chapter_body_start_line':None, 'chapter_body_end_line':None,
                        'chapter_segmentation_verified':False,
                    })
    chapters.sort(key=lambda c:c['chapter_number'])
    if sorted(parts) != list(range(1,21)):
        raise ValueError('Incomplete or duplicate source parts')
    if [c['chapter_number'] for c in chapters] != list(range(1,506)):
        raise ValueError('Chapter index must be continuous 1-505')
    if any(a['source_pdf_page'] > b['source_pdf_page'] for a,b in zip(chapters, chapters[1:])):
        raise ValueError('Source page order is inconsistent')
    return {
        'schema':'aprova.harrison22e.chapter-index.v1',
        'source_edition':'22E','publishing_approved':False,
        'editorial_review_complete':False,'text_body_segmentation_verified':False,
        'chapter_count':len(chapters),'part_count':len(parts),'chapters':chapters,
    }

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root',type=Path,required=True)
    p.add_argument('--out-json',type=Path,required=True)
    p.add_argument('--out-csv',type=Path)
    a = p.parse_args()
    report = export(a.root)
    a.out_json.parent.mkdir(parents=True,exist_ok=True)
    with a.out_json.open('x',encoding='utf-8') as f:
        json.dump(report,f,indent=2,ensure_ascii=False); f.write('\\n')
    if a.out_csv:
        columns = ['chapter_number','title_pt_br_unreviewed','source_pdf_page',
                   'part_number','source_zip_number','source_markdown','chapter_segmentation_verified']
        with a.out_csv.open('x',encoding='utf-8-sig',newline='') as f:
            w = csv.DictWriter(f,fieldnames=columns,extrasaction='ignore')
            w.writeheader(); w.writerows(report['chapters'])
    print(json.dumps({'parts':report['part_count'],'chapters':report['chapter_count'],
                      'content_segmented':False,'published':False}))

if __name__ == '__main__':
    main()
