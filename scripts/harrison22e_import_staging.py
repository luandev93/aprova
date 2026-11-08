#!/usr/bin/env python3
"""Importa leitura integral em curso Harrison 22E *não publicado*, somente staging.

O índice dos capítulos é conservado pelo auditor, mas os limites dos
capítulos no corpo de Markdown ainda precisam de revisão humana.
Não inventa itens avaliativos, não concede acessos e não publica.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
import re
import sys
import urllib.parse
import zipfile
from pathlib import Path
from harrison22e_prepare import scan_archive

COURSE_SLUG = 'harrison-22e-medicina'
MODULE_SLUG = 'harrison-22e'


def csv_set(name: str) -> set[str]:
    return {x.strip().lower() for x in os.getenv(name, '').split(',') if x.strip()}


def assert_staging(dsn: str, target: str) -> None:
    if target != 'staging' or os.getenv('APROVA_IMPORT_TARGET') != 'staging':
        raise ValueError('escrita exige --target staging e APROVA_IMPORT_TARGET=staging')
    u = urllib.parse.urlparse(dsn)
    host, db = (u.hostname or '').lower(), u.path.lstrip('/').lower()
    if u.scheme not in ('postgres', 'postgresql') or not host or not db:
        raise ValueError('DATABASE_URL PostgreSQL inválida')
    if any(x in host for x in ('production', 'prod-db', 'aprova-db')):
        raise ValueError('host com assinatura de produção')
    if host not in csv_set('APROVA_STAGING_DATABASE_HOSTS') or db not in csv_set('APROVA_STAGING_DATABASE_NAMES'):
        raise ValueError('host/nome do banco não estão na allowlist explícita de staging')
    if host in csv_set('APROVA_PRODUCTION_DATABASE_HOSTS'):
        raise ValueError('host encontra-se na denylist de produção')


def import_parts(dsn: str, parts: list[dict], z: zipfile.ZipFile) -> dict:
    try:
        import psycopg
    except ImportError as exc:
        raise ValueError('instale psycopg com: pip install "psycopg[binary]"') from exc
    stats = {'inserted_parts': [], 'unchanged_parts': [], 'indexed_chapters': 0, 'unchanged_chapters': 0, 'course_published': False}
    with psycopg.connect(dsn, connect_timeout=10) as conn:
        with conn.transaction():
            with conn.cursor() as cur:
                cur.execute('''SELECT c.id, c.is_published, m.is_active
                               FROM courses c JOIN modules m ON m.id=c.module_id
                               WHERE c.slug=%s AND m.slug=%s FOR UPDATE OF c''',
                            (COURSE_SLUG, MODULE_SLUG))
                row = cur.fetchone()
                if row is None:
                    raise ValueError('módulo/curso ainda não existem: aplique migrations até 000031 em staging')
                course_id, published, active = row
                if published or active:
                    raise ValueError('recusando escrita: curso publicado ou módulo ativo')
                for part in parts:
                    num = part['part_number']
                    filename = part['markdown_file']
                    raw = z.read(filename)
                    if hashlib.sha256(raw).hexdigest() != part['markdown_sha256']:
                        raise ValueError(f'hash divergente do Markdown {filename}')
                    markdown = raw.decode('utf-8-sig')
                    heading = markdown.splitlines()[0].lstrip('# ').strip()
                    title = f'Parte {num:02d} — ' + re.sub(r'^PARTE \d+\s+—\s+PARTE \d+\s+', '', heading, flags=re.I)
                    cur.execute('SELECT id, title FROM subjects WHERE course_id=%s AND position=%s FOR UPDATE',
                                (course_id, num))
                    existing = cur.fetchone()
                    if existing:
                        subject_id, old_title = existing
                        if old_title != title:
                            raise ValueError(f'conflito editorial na Parte {num}: título divergente')
                    else:
                        cur.execute('INSERT INTO subjects(course_id,title,position) VALUES (%s,%s,%s) RETURNING id',
                                    (course_id, title, num))
                        subject_id = cur.fetchone()[0]
                    cur.execute('SELECT id, content_markdown FROM lessons WHERE subject_id=%s AND position=1 FOR UPDATE',
                                (subject_id,))
                    existing_lesson = cur.fetchone()
                    if existing_lesson:
                        if existing_lesson[1] != markdown:
                            raise ValueError(f'conflito editorial na Parte {num}: conteúdo já existe e difere; sem sobrescrita')
                        stats['unchanged_parts'].append(num)
                    else:
                        cur.execute('''INSERT INTO lessons(subject_id,title,content_markdown,position)
                                       VALUES (%s,%s,%s,1)''',
                                    (subject_id, f'Leitura integral — Parte {num:02d}', markdown))
                        stats['inserted_parts'].append(num)
                    # Table of contents is independent of the unreviewed body.
                    # Never claim these 505 index entries are segmented lessons.
                    for entry in part['chapter_index']:
                        chapter_number = entry['number']
                        title_in_source = entry['title']
                        source_page = entry['source_pdf_page']
                        cur.execute('''SELECT subject_id, title, source_pdf_page,
                                              source_markdown_sha256, body_span_verified
                                       FROM harrison22e_chapter_index
                                       WHERE course_id=%s AND chapter_number=%s FOR UPDATE''',
                                    (course_id, chapter_number))
                        found = cur.fetchone()
                        if found:
                            prior_subject, prior_title, prior_page, prior_sha, span_verified = found
                            if (prior_subject != subject_id or prior_title != title_in_source or
                                prior_page != source_page or prior_sha != part['markdown_sha256']):
                                raise ValueError(
                                    f'conflito no índice do capítulo {chapter_number}: nunca substituir revisão automaticamente'
                                )
                            stats['unchanged_chapters'] += 1
                        else:
                            cur.execute('''INSERT INTO harrison22e_chapter_index
                                (course_id, subject_id, chapter_number, title,
                                 source_pdf_page, source_markdown_sha256, body_span_verified)
                                VALUES (%s,%s,%s,%s,%s,%s,false)''',
                                (course_id, subject_id, chapter_number,
                                 title_in_source, source_page, part['markdown_sha256']))
                            stats['indexed_chapters'] += 1
    return stats


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--zip', type=Path, required=True)
    ap.add_argument('--apply', action='store_true', help='sem a flag, somente dry-run e zero conexões')
    ap.add_argument('--target', default='none', choices=['none', 'staging'])
    args = ap.parse_args()
    report = scan_archive(args.zip, extract_to=None)
    if any(issue['type'] in ('missing_image','duplicate_chapter_number') for issue in report['issues']):
        raise ValueError('pacote tem inconsistência estrutural; importação recusada')
    result = {'mode': 'DRY_RUN_NO_DATABASE_CONNECTION',
              'parts': [p['part_number'] for p in report['parts']],
              'chapters_index_only': report['total_chapters_indexed'],
              'figures_staged_separately': report['total_images'],
              'question_count_created': 0, 'published': False}
    if args.apply:
        dsn = os.getenv('DATABASE_URL', '')
        assert_staging(dsn, args.target)
        with zipfile.ZipFile(args.zip) as z:
            stats = import_parts(dsn, report['parts'], z)
        result.update(stats)
        result['mode'] = 'STAGING_UNPUBLISHED_INSERT'
    elif args.target not in ('none', 'staging'):
        raise ValueError('target inválido')
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile) as exc:
        print(f'harrison22e_import_staging: {exc}', file=sys.stderr)
        sys.exit(2)
