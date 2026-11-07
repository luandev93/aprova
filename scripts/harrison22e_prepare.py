#!/usr/bin/env python3
"""Auditoria incremental e staging fiel de pacotes Harrison 22E.

Nunca publica o conteúdo ou cria questões. Requer confirmação editorial
antes de qualquer segmentação de capítulos ou importação em banco.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import sys
import zipfile
from collections import Counter
from pathlib import Path, PurePosixPath

CHAPTER = re.compile(r'^- \*\*Cap[ií]tulo (\d+)\*\*\s+—\s+(.+?)\s+_\(p\.\s*(\d+)\)_\s*$', re.M | re.I)
IMAGE = re.compile(r'!\[([^\]]*)\]\(([^)]+)\)')
PART = re.compile(r'^Parte_(\d\d)\.md$')
VALID_EXTENSION = {'.md', '.png', '.txt'}


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def scan_archive(path: Path, *, extract_to: Path | None) -> dict:
    result = {'schema': 'aprova.harrison22e.source-audit.v1', 'source_edition': '22E',
              'archive_name': path.name, 'archive_sha256': digest(path.read_bytes()),
              'mode': 'editorial_staging_only_not_published',
              'chapter_segmentation': 'index_only_unverified_boundaries',
              'parts': [], 'issues': [], 'total_chapters_indexed': 0,
              'total_images': 0, 'total_images_referenced': 0}
    if not zipfile.is_zipfile(path):
        raise ValueError('o arquivo não é um ZIP válido')
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        if len(infos) > 10000 or sum(x.file_size for x in infos) > 2_000_000_000:
            raise ValueError('ZIP excede o limite de segurança')
        found = set()
        for info in infos:
            raw = info.filename
            p = PurePosixPath(raw)
            if p.is_absolute() or '..' in p.parts or '\\' in raw or raw in found:
                raise ValueError(f'entrada insegura/repetida no ZIP: {raw}')
            found.add(raw)
            if not info.is_dir() and p.suffix.lower() not in VALID_EXTENSION:
                raise ValueError(f'extensão de arquivo inesperada: {raw}')
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f'links simbólicos não são permitidos: {raw}')
        md_paths = sorted(p for p in found if PART.match(p))
        if not md_paths:
            raise ValueError('nenhum arquivo Parte_XX.md encontrado')
        for md_path in md_paths:
            part_num = PART.match(md_path).group(1)
            text = z.read(md_path).decode('utf-8-sig')
            chapters = []
            for number, title, source_page in CHAPTER.findall(text):
                number_int = int(number)
                chapters.append({'number': number_int,
                                 'title': re.sub(r'^\d+\s+', '', title).strip(),
                                 'source_pdf_page': int(source_page),
                                 'content_span_verified': False})
            image_refs = IMAGE.findall(text)
            refs = [target for _, target in image_refs]
            prefix = f'imagens_parte_{part_num}/'
            images = sorted(p for p in found if p.startswith(prefix) and p.lower().endswith('.png'))
            missing = sorted(set(refs) - found)
            unused = sorted(set(images) - set(refs))
            duplicates = [n for n, c in Counter(c['number'] for c in chapters).items() if c > 1]
            gaps = sorted(set(range(chapters[0]['number'], chapters[-1]['number'] + 1))
                          - {c['number'] for c in chapters}) if chapters else []
            for kind, values in [('missing_image', missing), ('unreferenced_image', unused),
                                 ('duplicate_chapter_number', duplicates), ('chapter_index_gap', gaps)]:
                if values:
                    result['issues'].append({'part': part_num, 'type': kind, 'items': values})
            result['parts'].append({
                'part_number': int(part_num), 'markdown_file': md_path,
                'markdown_sha256': digest(z.read(md_path)),
                'markdown_bytes': len(z.read(md_path)),
                'chapter_index': chapters, 'chapter_count': len(chapters),
                'image_count': len(images), 'image_reference_count': len(refs),
                'missing_media_count': len(missing),
                'image_files': [{'path': name, 'sha256': digest(z.read(name))} for name in images],
                'editorial_state': 'UNREVIEWED', 'questions_state': 'NONE_VERIFIED',
            })
            result['total_chapters_indexed'] += len(chapters)
            result['total_images'] += len(images)
            result['total_images_referenced'] += len(refs)
        if extract_to is not None:
            extract_to.mkdir(parents=True, exist_ok=True)
            if any(extract_to.iterdir()):
                raise ValueError('diretório de extração precisa estar vazio, para proteger revisões anteriores')
            for info in infos:
                if info.is_dir():
                    continue
                target = extract_to.joinpath(*PurePosixPath(info.filename).parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with z.open(info) as src, target.open('wb') as dst:
                    shutil.copyfileobj(src, dst)
            result['extracted_to'] = str(extract_to)
    return result


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--zip', type=Path, required=True, help='pacote Parte N de 4')
    ap.add_argument('--out', type=Path, required=True, help='pasta dos relatórios JSON')
    ap.add_argument('--extract', type=Path, help='extração opcional para uma pasta vazia')
    args = ap.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    report = scan_archive(args.zip, extract_to=args.extract)
    out_path = args.out / f'{args.zip.stem}.audit.json'
    if out_path.exists():
        raise ValueError('relatório já existe: não sobrescrever sem revisão explícita')
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print(json.dumps({'audit': str(out_path), 'chapters': report['total_chapters_indexed'],
                      'images': report['total_images'], 'issues': report['issues'],
                      'published': False}, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile, UnicodeError) as exc:
        print(f'harrison22e_prepare: {exc}', file=sys.stderr)
        sys.exit(2)
, re.M | re.I)
IMAGE = re.compile(r'!\[([^\]]*)\]\(([^)]+)\)')
PART = re.compile(r'^Parte_(\d\d)\.md$')
VALID_EXTENSION = {'.md', '.png', '.txt'}


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def scan_archive(path: Path, *, extract_to: Path | None) -> dict:
    result = {'schema': 'aprova.harrison22e.source-audit.v1', 'source_edition': '22E',
              'archive_name': path.name, 'archive_sha256': digest(path.read_bytes()),
              'mode': 'editorial_staging_only_not_published',
              'chapter_segmentation': 'index_only_unverified_boundaries',
              'parts': [], 'issues': [], 'total_chapters_indexed': 0,
              'total_images': 0, 'total_images_referenced': 0}
    if not zipfile.is_zipfile(path):
        raise ValueError('o arquivo não é um ZIP válido')
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        if len(infos) > 10000 or sum(x.file_size for x in infos) > 2_000_000_000:
            raise ValueError('ZIP excede o limite de segurança')
        found = set()
        for info in infos:
            raw = info.filename
            p = PurePosixPath(raw)
            if p.is_absolute() or '..' in p.parts or '\\' in raw or raw in found:
                raise ValueError(f'entrada insegura/repetida no ZIP: {raw}')
            found.add(raw)
            if not info.is_dir() and p.suffix.lower() not in VALID_EXTENSION:
                raise ValueError(f'extensão de arquivo inesperada: {raw}')
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f'links simbólicos não são permitidos: {raw}')
        md_paths = sorted(p for p in found if PART.match(p))
        if not md_paths:
            raise ValueError('nenhum arquivo Parte_XX.md encontrado')
        for md_path in md_paths:
            part_num = PART.match(md_path).group(1)
            text = z.read(md_path).decode('utf-8-sig')
            chapters = []
            for number, title, source_page in CHAPTER.findall(text):
                number_int = int(number)
                chapters.append({'number': number_int,
                                 'title': re.sub(r'^\d+\s+', '', title).strip(),
                                 'source_pdf_page': int(source_page),
                                 'content_span_verified': False})
            image_refs = IMAGE.findall(text)
            refs = [target for _, target in image_refs]
            prefix = f'imagens_parte_{part_num}/'
            images = sorted(p for p in found if p.startswith(prefix) and p.lower().endswith('.png'))
            missing = sorted(set(refs) - found)
            unused = sorted(set(images) - set(refs))
            duplicates = [n for n, c in Counter(c['number'] for c in chapters).items() if c > 1]
            gaps = sorted(set(range(chapters[0]['number'], chapters[-1]['number'] + 1))
                          - {c['number'] for c in chapters}) if chapters else []
            for kind, values in [('missing_image', missing), ('unreferenced_image', unused),
                                 ('duplicate_chapter_number', duplicates), ('chapter_index_gap', gaps)]:
                if values:
                    result['issues'].append({'part': part_num, 'type': kind, 'items': values})
            result['parts'].append({
                'part_number': int(part_num), 'markdown_file': md_path,
                'markdown_sha256': digest(z.read(md_path)),
                'markdown_bytes': len(z.read(md_path)),
                'chapter_index': chapters, 'chapter_count': len(chapters),
                'image_count': len(images), 'image_reference_count': len(refs),
                'missing_media_count': len(missing),
                'image_files': [{'path': name, 'sha256': digest(z.read(name))} for name in images],
                'editorial_state': 'UNREVIEWED', 'questions_state': 'NONE_VERIFIED',
            })
            result['total_chapters_indexed'] += len(chapters)
            result['total_images'] += len(images)
            result['total_images_referenced'] += len(refs)
        if extract_to is not None:
            extract_to.mkdir(parents=True, exist_ok=True)
            if any(extract_to.iterdir()):
                raise ValueError('diretório de extração precisa estar vazio, para proteger revisões anteriores')
            for info in infos:
                if info.is_dir():
                    continue
                target = extract_to.joinpath(*PurePosixPath(info.filename).parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with z.open(info) as src, target.open('wb') as dst:
                    shutil.copyfileobj(src, dst)
            result['extracted_to'] = str(extract_to)
    return result


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--zip', type=Path, required=True, help='pacote Parte N de 4')
    ap.add_argument('--out', type=Path, required=True, help='pasta dos relatórios JSON')
    ap.add_argument('--extract', type=Path, help='extração opcional para uma pasta vazia')
    args = ap.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    report = scan_archive(args.zip, extract_to=args.extract)
    out_path = args.out / f'{args.zip.stem}.audit.json'
    if out_path.exists():
        raise ValueError('relatório já existe: não sobrescrever sem revisão explícita')
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print(json.dumps({'audit': str(out_path), 'chapters': report['total_chapters_indexed'],
                      'images': report['total_images'], 'issues': report['issues'],
                      'published': False}, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile, UnicodeError) as exc:
        print(f'harrison22e_prepare: {exc}', file=sys.stderr)
        sys.exit(2)
