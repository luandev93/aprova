#!/usr/bin/env python3
"""Find candidate starts of Harrison 22E chapters, without segmenting sources.

This is an editorial triage, not approval of any chapter boundary. Writes only
chapter metadata, source line offsets, hashes of heading lines and confidence.
Requires: pip install rapidfuzz. Source ZIPs stay unmodified and private.
"""
from __future__ import annotations
import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
import unicodedata
import zipfile
from rapidfuzz import fuzz

TOC = re.compile(r'^- \*\*Cap[ií]tulo (\d+)\*\*\s+—\s+(.+?)\s+_\(p\.\s*(\d+)\)_\s*$',re.I)
PREFIX = re.compile(r'^\s*(?:#{1,3}\s*)?(?:cap[ií]tulo\s*)?(\d{1,3})(?:\s+|$)',re.I)
PART = re.compile(r'^Parte_(\d\d)\.md$')

def normal(value: str) -> str:
    value=unicodedata.normalize('NFKD',value).encode('ascii','ignore').decode().lower()
    return ' '.join(re.sub(r'[^a-z0-9]+',' ',value).split())

def heading_score(title: str, lines: list[str], i: int, number: int):
    target=normal(title)
    parts=[]
    options=[]
    for n in range(3):
        if i+n>=len(lines) or (n and not lines[i+n].strip()): break
        parts.append(lines[i+n].strip())
        source=normal(' '.join(parts))
        source=re.sub(r'^(?:capitulo\s*)?'+str(number)+r'\s+','',source)
        if len(source)<4:continue
        value=0.75*fuzz.token_set_ratio(target,source)+0.25*fuzz.ratio(target,source)
        options.append(value)
    return round(max(options,default=0),2)

def audit(root: Path) -> dict:
    rows=[]
    parts_seen=set()
    for package in range(1,5):
        archive=root/f'Harrison_22E_PTBR_parte{package}_de_4.zip'
        with zipfile.ZipFile(archive) as z:
            for name in z.namelist():
                match=PART.fullmatch(name)
                if not match:continue
                part=int(match[1])
                if part in parts_seen:raise ValueError('duplicate part '+name)
                parts_seen.add(part)
                lines=z.read(name).decode('utf-8-sig').splitlines()
                try:
                    divider=next(i for i,l in enumerate(lines) if l.strip()=='---')
                except StopIteration:
                    raise ValueError('missing TOC separator: '+name)
                toc=[]
                for line in lines[:divider]:
                    m=TOC.match(line.strip())
                    if m:
                        number,title,page=m.groups()
                        title=re.sub(r'^\s*'+number+r'\s+','',title).strip()
                        toc.append((int(number),title,int(page)))
                allowed={number for number,_,_ in toc}
                by_number={number:[] for number in allowed}
                titles={number:title for number,title,_ in toc}
                for i in range(divider+1,len(lines)):
                    m=PREFIX.match(lines[i])
                    if not m:continue
                    number=int(m[1])
                    if number not in allowed:continue
                    score=heading_score(titles[number],lines,i,number)
                    if score<=0:continue
                    by_number[number].append((score,i+1,hashlib.sha256(lines[i].encode()).hexdigest()))
                for number,title,page in toc:
                    candidates=sorted(by_number[number],key=lambda c:(-c[0],c[1]))
                    best=candidates[0] if candidates else (0,None,None)
                    second=candidates[1][0] if len(candidates)>1 else None
                    score=best[0]
                    # A unique short numbered heading immediately after a
                    # paragraph break can be offered for editorial inspection
                    # even when its title was shortened by PDF extraction.
                    fallback=False
                    if 35<=score<70 and len(candidates)==1 and best[1]:
                        line_index=best[1]-1
                        heading=lines[line_index].strip()
                        prior=lines[line_index-1].strip() if line_index else ''
                        following=(lines[line_index+1].strip()
                                   if line_index+1<len(lines) else '')
                        fallback=(len(heading)<100 and not prior and
                                  (not following or following.startswith('**')) and
                                  bool(re.match(r'^'+str(number)+r'\s+[A-Za-zÀ-ÿ]',heading)))
                    tier=('HIGH_CANDIDATE' if score>=85 and
                          (second is None or score-second>=5) else
                          'REVIEW_CANDIDATE' if score>=70 else
                          'NUMBERED_HEADER_REVIEW' if fallback else 'NOT_LOCATED')
                    rows.append({
                        'chapter_number':number,'part_number':part,
                        'source_zip_number':package,'source_markdown':name,
                        'title_index_only':title,'source_pdf_page':page,
                        'candidate_start_line':best[1] if score>=70 or fallback else None,
                        'candidate_score':score,
                        'other_numeric_candidates':len(candidates)-1 if candidates else 0,
                        'candidate_first_line_sha256':best[2] if score>=70 or fallback else None,
                        'tier':tier,'body_boundary_verified':False,'published':False,
                    })
    rows.sort(key=lambda v:v['chapter_number'])
    if parts_seen!=set(range(1,21)) or [r['chapter_number'] for r in rows]!=list(range(1,506)):
        raise ValueError('incomplete original 20-part / 505-chapter index')
    for part in range(1,21):
        candidate=[r for r in rows if r['part_number']==part and r['candidate_start_line'] is not None]
        for previous,current in zip(candidate,candidate[1:]):
            if current['candidate_start_line']<=previous['candidate_start_line']:
                for rec in (previous,current):
                    rec['tier']='REVIEW_ORDER_CONFLICT'
                    rec['candidate_start_line']=None
                    rec['body_boundary_verified']=False
    return {
        'schema':'aprova.harrison22e.chapter-anchor-candidates.v1',
        'source_parts':20,'chapters_indexed':505,'source_files_unchanged':True,
        'chapter_bodies_split':False,'published':False,
        'counts':dict(sorted(Counter(r['tier'] for r in rows).items())),
        'review_by_part':{str(p):sum(1 for r in rows if r['part_number']==p
                                    and r['tier']!='HIGH_CANDIDATE') for p in range(1,21)},
        'candidates':rows,
    }

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,required=True)
    parser.add_argument('--out-json',type=Path,required=True)
    parser.add_argument('--out-csv',type=Path,required=True)
    args=parser.parse_args()
    for output in (args.out_json,args.out_csv):
        if output.exists():raise ValueError('refuse overwrite: '+str(output))
    report=audit(args.root)
    args.out_json.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with args.out_csv.open('x',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(report['candidates'][0]))
        writer.writeheader()
        writer.writerows(report['candidates'])
    print(json.dumps(report['counts'],ensure_ascii=False))

if __name__=='__main__':
    main()
