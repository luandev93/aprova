#!/usr/bin/env python3
"""Load the real, previously verified staging book into a disposable copy of
production's schema. Never connects to production and never copies user rows.
SOURCE_DATABASE_URL must be the pinned staging DB; DATABASE_URL is local only.
The production schema is exported read-only separately, without production data.
"""
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]


def rehearsal(source_dsn, target_dsn):
    import psycopg
    source, target = urlparse(source_dsn), urlparse(target_dsn)
    if source.hostname != 'ep-proud-snow-bcssej8s-pooler.c-16.us-east-1.aws.neon.tech' or source.path != '/aprova_h22_staging':
        raise ValueError('only the pinned verified staging source is allowed')
    if target.hostname not in ('127.0.0.1', 'localhost') or target.path != '/aprova_prod_rehearsal':
        raise ValueError('destination must be the disposable local rehearsal DB')
    with psycopg.connect(source_dsn, options='-c default_transaction_read_only=on', connect_timeout=15) as conn:
        subjects = conn.execute("SELECT s.id,s.title,s.position FROM subjects s JOIN courses c ON c.id=s.course_id WHERE c.slug='harrison-22e-medicina' ORDER BY s.position").fetchall()
        readings = conn.execute("SELECT l.id,l.subject_id,l.title,l.position,l.content_markdown FROM lessons l JOIN subjects s ON s.id=l.subject_id JOIN courses c ON c.id=s.course_id WHERE c.slug='harrison-22e-medicina' ORDER BY s.position,l.position").fetchall()
        chapters = conn.execute("SELECT i.subject_id,i.chapter_number,i.title,i.source_pdf_page,i.source_markdown_sha256,i.editorial_status,i.body_span_verified FROM harrison22e_chapter_index i JOIN courses c ON c.id=i.course_id WHERE c.slug='harrison-22e-medicina' ORDER BY i.chapter_number").fetchall()
    if (len(subjects),len(readings),len(chapters)) != (20,20,505):
        raise ValueError('incomplete verified source')
    with psycopg.connect(target_dsn, connect_timeout=10) as conn:
        cur = conn.cursor()
        cur.execute("SELECT to_regclass('harrison22e_chapter_index')")
        if cur.fetchone()[0] is not None:
            raise ValueError('rehearsal destination must start from production schema 32 without Harrison 22E')
        for number, name in [(33,'module'),(34,'reading_positions'),(35,'chapter_index')]:
            cur.execute((ROOT / 'apps/api/db/migrations' / f'{number:06d}_harrison22e_{name}.up.sql').read_text())
        # Synthetic existing user history: no production personal data is copied.
        cur.execute("INSERT INTO modules(name,slug) VALUES('Sentinela','h22-rehearsal-sentinel') RETURNING id")
        sentinel_module = cur.fetchone()[0]
        cur.execute("INSERT INTO courses(title,slug,module_id) VALUES('Sentinela','h22-rehearsal-sentinel',%s) RETURNING id",(sentinel_module,))
        sentinel_course = cur.fetchone()[0]
        cur.execute("INSERT INTO subjects(course_id,title,position) VALUES(%s,'Sentinela',1) RETURNING id",(sentinel_course,))
        sentinel_subject = cur.fetchone()[0]
        cur.execute("INSERT INTO lessons(subject_id,title,position) VALUES(%s,'Sentinela',1) RETURNING id",(sentinel_subject,))
        sentinel_lesson = cur.fetchone()[0]
        cur.execute("INSERT INTO users(firebase_uid,email) VALUES('h22-rehearsal-sentinel','h22-rehearsal@example.invalid') RETURNING id")
        sentinel_user = cur.fetchone()[0]
        cur.execute('INSERT INTO user_module_access(user_id,module_id) VALUES(%s,%s)',(sentinel_user,sentinel_module))
        cur.execute('INSERT INTO user_lesson_progress(user_id,lesson_id) VALUES(%s,%s)',(sentinel_user,sentinel_lesson))
        def history():
            state = []
            for table in ['users','user_module_access','user_lesson_progress','user_question_attempts','purchase_orders','subscriptions']:
                cur.execute(f'SELECT row_to_json(t)::text FROM {table} t ORDER BY row_to_json(t)::text')
                state.append(cur.fetchall())
            return hashlib.sha256(json.dumps(state,default=str).encode()).hexdigest()
        before = history()
        cur.execute("SELECT c.id,c.module_id FROM courses c WHERE c.slug='harrison-22e-medicina'")
        course_id,module_id = cur.fetchone()
        def load():
            for sid,title,position in subjects:
                cur.execute('INSERT INTO subjects(id,course_id,title,position) VALUES(%s,%s,%s,%s) ON CONFLICT(id) DO NOTHING',(sid,course_id,title,position))
            for lid,sid,title,position,body in readings:
                cur.execute('INSERT INTO lessons(id,subject_id,title,position,content_markdown) VALUES(%s,%s,%s,%s,%s) ON CONFLICT(id) DO NOTHING',(lid,sid,title,position,body))
            for row in chapters:
                cur.execute('INSERT INTO harrison22e_chapter_index(course_id,subject_id,chapter_number,title,source_pdf_page,source_markdown_sha256,editorial_status,body_span_verified) VALUES(%s,%s,%s,%s,%s,%s,%s,%s) ON CONFLICT(course_id,chapter_number) DO NOTHING',(course_id,*row))
            cur.execute('SELECT l.id,l.content_markdown FROM lessons l JOIN subjects s ON s.id=l.subject_id WHERE s.course_id=%s ORDER BY l.id',(course_id,))
            actual = {str(lid):hashlib.sha256(body.encode()).hexdigest() for lid,body in cur.fetchall()}
            expected = {str(row[0]):hashlib.sha256(row[4].encode()).hexdigest() for row in readings}
            if actual != expected: raise ValueError('reading content conflict')
            cur.execute('SELECT subject_id,chapter_number,title,source_pdf_page,source_markdown_sha256,editorial_status,body_span_verified FROM harrison22e_chapter_index WHERE course_id=%s ORDER BY chapter_number',(course_id,))
            if cur.fetchall()!=chapters: raise ValueError('chapter-index conflict')
            return actual
        hashes = load()
        if history()!=before: raise ValueError('existing synthetic history changed')
        if load()!=hashes or history()!=before: raise ValueError('second load is not idempotent')
        # A conflict after partial work rolls back that work; no partial load survives.
        cur.execute('SAVEPOINT conflict_probe')
        cur.execute("UPDATE lessons SET content_markdown='Conflict probe' WHERE id=%s",(readings[0][0],))
        try:
            load()
        except ValueError:
            cur.execute('ROLLBACK TO SAVEPOINT conflict_probe')
        else:
            raise ValueError('conflict accepted')
        if load()!=hashes or history()!=before: raise ValueError('conflict rollback changed state')
        cur.execute('SELECT c.is_published,m.is_active,(SELECT count(*) FROM user_modules WHERE module_id=m.id) FROM courses c JOIN modules m ON m.id=c.module_id WHERE c.id=%s',(course_id,))
        if cur.fetchone()!=(False,False,0): raise ValueError('load accidentally released the course')
        cur.execute('INSERT INTO schema_migrations(version,dirty) VALUES(35,false)')
    return {'result':'PASS','scope':'real production schema copied read-only; real verified staging book; synthetic history only','migrations':[33,34,35],'subjects':20,'readings_sha256_verified':20,'chapters_exactly_equal':505,'load_passes':2,'conflict_rejected_and_rolled_back':True,'synthetic_history_unchanged':True,'active':False,'published':False,'grants':0,'production_writes':0,'reading_sha256':hashes}


if __name__=='__main__':
    print(json.dumps(rehearsal(os.environ['SOURCE_DATABASE_URL'],os.environ['DATABASE_URL']),indent=2))
