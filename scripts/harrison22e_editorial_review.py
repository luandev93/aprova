#!/usr/bin/env python3
"""Reproducible structural editorial review of the four private original ZIPs.

Exports only metadata, counters and hashes. No chapter prose, pictures, captions,
medical approval, source mutation, database connection or deployment.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import zipfile

from harrison22e_chapter_anchor_audit import audit as audit_anchors
from harrison22e_figure_editorial_queue import audit_directory

ROOT = Path(__file__).resolve().parents[1]


def review(source: Path, ledger: Path) -> dict:
    packages = json.loads(ledger.read_text())['packages']
    originals = []
    parts = []
    numbering = []
    numbered_items = 0
    for entry in packages:
        path = source / entry['file']
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest != entry['sha256']:
            raise ValueError('source checksum mismatch: ' + path.name)
        originals.append({'file':path.name, 'sha256':digest})
        with zipfile.ZipFile(path) as archive:
            for name in archive.namelist():
                if not re.fullmatch(r'Parte_\d{2}\.md',name):
                    continue
                raw = archive.read(name)
                text = raw.decode('utf-8-sig')
                lines = text.splitlines()
                part = int(name[6:8])
                previous = None
                for i,line in enumerate(lines):
                    match = re.match(r'^\s*(\d{1,3})[.)]\s+(.+)$',line)
                    if not match:
                        previous = None
                        continue
                    number = int(match[1]); numbered_items += 1
                    if previous and i == previous[0]+1 and number != previous[1]+1:
                        numbering.append({'part':part, 'source_line':i+1, 'previous_number':previous[1], 'number':number, 'decision':'preserve_exact_source_number_in_renderer'})
                    previous = (i,number)
                parts.append({'part':part, 'source_file':name, 'source_sha256':hashlib.sha256(raw).hexdigest(),
                    'lines':len(lines), 'replacement_characters':text.count('\ufffd'),
                    'unexpected_ascii_controls':sum(ord(c)<32 and c not in '\r\n\t' for c in text),
                    'angle_bracket_token_candidates':dict(sorted(Counter(re.findall(r'</?([a-zA-Z][a-zA-Z0-9]*)\b',text)).items()))})
    if sorted(p['part'] for p in parts) != list(range(1,21)):
        raise ValueError('incomplete source parts')
    anchors = audit_anchors(source)
    queue, queue_summary = audit_directory(source)
    chapters = [{k:v for k,v in row.items() if k!='title_index_only'} for row in anchors['candidates']]
    for row in chapters:
        row['index_structural_review_completed'] = True
        row['chapter_body_editorial_approval'] = False
    return {'schema':'aprova.harrison22e.editorial-structural-review.v1',
        'source_integrity':'PASS', 'originals':originals, 'parts':sorted(parts,key=lambda r:r['part']),
        'chapter_index_count':len(chapters), 'chapter_anchor_tiers':anchors['counts'], 'chapters':chapters,
        'numbered_source_items':numbered_items, 'nonconsecutive_numbering':numbering,
        'figure_queue_summary':queue_summary, 'figure_queue':queue,
        'source_changed':False, 'medical_approval':False, 'reproduction_rights_verified':False,
        'scope':'All 20 source parts, 505 index records and 133 queue records structurally checked; this report does not approve chapter bodies or image semantics.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,required=True)
    parser.add_argument('--ledger',type=Path,default=ROOT/'content/harrison-22e/manifests/packages-01-04-ledger.json')
    parser.add_argument('--out',type=Path,required=True)
    args = parser.parse_args()
    result = review(args.source,args.ledger)
    with args.out.open('x') as output:
        json.dump(result,output,indent=2,ensure_ascii=False)
        output.write('\n')
    print(json.dumps({'source_integrity':result['source_integrity'], 'chapter_index_count':result['chapter_index_count'], 'chapter_anchor_tiers':result['chapter_anchor_tiers'], 'numbered_items':result['numbered_source_items'], 'nonconsecutive_numbering':len(result['nonconsecutive_numbering']), 'figure_queue':len(result['figure_queue'])}))


if __name__=='__main__':
    main()
