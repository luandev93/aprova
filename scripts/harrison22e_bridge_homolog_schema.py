#!/usr/bin/env python3
"""One-time, atomic bridge for the historical Harrison-only staging database.

Never run against production. Fresh databases use migrations 1–35 normally.
Reads DATABASE_URL; stdout contains only fingerprints and counts.
"""
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import urlparse

HOST = 'ep-proud-snow-bcssej8s-pooler.c-16.us-east-1.aws.neon.tech'
NAME = 'aprova_h22_staging'
ROOT = Path(__file__).resolve().parents[1]


def fingerprint(cur):
    out = {}
    for name, query in {
        'readings': "SELECT l.id,md5(l.content_markdown) FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug='harrison-22e-medicina' ORDER BY l.id",
        'chapters': 'SELECT * FROM harrison22e_chapter_index ORDER BY course_id,chapter_number',
        'positions': 'SELECT * FROM harrison22e_reading_positions ORDER BY user_id,lesson_id',
        'progress': 'SELECT * FROM user_lesson_progress ORDER BY user_id,lesson_id',
    }.items():
        cur.execute(query)
        rows = cur.fetchall()
        out[name] = {'count': len(rows), 'sha256': hashlib.sha256(json.dumps(rows, default=str).encode()).hexdigest()}
    return out


def bridge(dsn):
    import psycopg
    parsed = urlparse(dsn)
    if os.environ.get('APROVA_IMPORT_TARGET') != 'staging' or parsed.hostname != HOST or parsed.path != '/' + NAME:
        raise ValueError('only the pinned historical Harrison staging database is allowed')
    with psycopg.connect(dsn, connect_timeout=20) as conn:
        with conn.cursor() as cur:
            cur.execute('SELECT pg_advisory_xact_lock(220035)')
            cur.execute('SELECT version,dirty FROM schema_migrations FOR UPDATE')
            if cur.fetchall() != [(31, False)]:
                raise ValueError('expected historical clean Harrison schema 31')
            cur.execute("SELECT relkind FROM pg_class WHERE oid='user_modules'::regclass")
            if cur.fetchone() != ('r',):
                raise ValueError('expected historical assignment table, not production authorization view')
            before = fingerprint(cur)
            if before['readings']['count'] != 20 or before['chapters']['count'] != 505:
                raise ValueError('unexpected source inventory')
            cur.execute("SELECT c.is_published,m.is_active FROM courses c JOIN modules m ON m.id=c.module_id WHERE c.slug='harrison-22e-medicina'")
            if cur.fetchone() != (False, False):
                raise ValueError('staging must be unpublished and inactive before bridge')
            migrations = ['000028_auxiliar_administrativo_module', '000029_billing_legal_access', '000030_quick_quiz_state', '000032_harrison_admin_release']
            for name in migrations:
                cur.execute((ROOT / 'apps/api/db/migrations' / (name+'.up.sql')).read_text())
            # Historical staging dropped this default; current production preserves it.
            cur.execute("ALTER TABLE questions ALTER COLUMN difficulty SET DEFAULT 'MEDIO'")
            after = fingerprint(cur)
            if after != before:
                raise ValueError('source/progress invariant changed; transaction rolled back')
            cur.execute('UPDATE schema_migrations SET version=35,dirty=false')
    return {'result': 'PASS', 'scope': 'historical_staging_only', 'from':31, 'to':35, 'fingerprints_unchanged': before, 'production_accessed':False}


if __name__ == '__main__':
    print(json.dumps(bridge(os.environ['DATABASE_URL']), indent=2))
