#!/usr/bin/env python3
"""Verify real Harrison 22E source in a dedicated staging PostgreSQL.

Read-only queries. Requires all four *private original ZIPs* and the pinned
source ledger. Never prints a password, patient data, or textbook content.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import zipfile

from harrison22e_import_bundle_staging import DEFAULT_LEDGER, audited_bundle
from harrison22e_import_staging import assert_staging

COURSE = "harrison-22e-medicina"
MODULE = "harrison-22e"


def expected_source(root: Path, ledger: Path):
    audited = audited_bundle(root, ledger)
    parts, chapters, source_hashes = {}, {}, {}
    for package_no in range(1, 5):
        archive = root / f"Harrison_22E_PTBR_parte{package_no}_de_4.zip"
        with zipfile.ZipFile(archive) as z:
            for part in audited["parts"]:
                if part["package"] != package_no:
                    continue
                number = part["number"]
                filename = f"Parte_{number:02d}.md"
                raw = z.read(filename)
                body = raw.decode("utf-8-sig")
                heading = body.splitlines()[0].lstrip("# ").strip()
                title = f"Parte {number:02d} — " + re.sub(
                    r"^PARTE \d+\s+—\s+PARTE \d+\s+", "", heading, flags=re.I,
                )
                parts[number] = title
                source_hashes[number] = hashlib.sha256(body.encode("utf-8")).hexdigest()
                for line in body.splitlines():
                    m = re.match(r"^- \*\*Cap[ií]tulo (\d+)\*\*\s+—\s+(.+?)\s+_\(p\.\s*(\d+)\)_\s*$", line, re.I)
                    if m is not None:
                        ch, text, page = m.groups()
                        chapters[int(ch)] = (
                            number,
                            re.sub(r"^\d+\s+", "", text).strip(),
                            int(page),
                            hashlib.sha256(raw).hexdigest(),
                        )
    if sorted(parts) != list(range(1, 21)) or sorted(chapters) != list(range(1, 506)):
        raise ValueError("incomplete or duplicated source inventory")
    return parts, chapters, source_hashes, audited


def verify_staging(root: Path, ledger: Path, dsn: str, expect: str) -> dict:
    assert_staging(dsn, "staging")
    parts, chapters, source_hashes, audit = expected_source(root, ledger)
    try:
        import psycopg
    except ImportError as exc:
        raise ValueError('install "psycopg[binary]" before checking staging') from exc
    with psycopg.connect(dsn, connect_timeout=10) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT version,dirty FROM schema_migrations")
            versions = cur.fetchall()
            if versions != [(37, False)]:
                raise ValueError(f"unexpected or dirty database schema version: {versions}")
            cur.execute("""
                SELECT c.id, c.is_published, m.is_active
                FROM courses c JOIN modules m ON m.id=c.module_id
                WHERE c.slug=%s AND m.slug=%s
            """, (COURSE, MODULE))
            course = cur.fetchone()
            if not course or course[1:] != (False, False):
                raise ValueError("Harrison course is not in the inactive/unpublished state")
            course_id = course[0]

            cur.execute("SELECT id,position,title FROM subjects WHERE course_id=%s ORDER BY position", (course_id,))
            subjects = cur.fetchall()
            if len(subjects) != 20:
                raise ValueError(f"expected 20 source parts, got {len(subjects)}")
            subject_by_id = {sid: position for sid, position, title in subjects}
            for _, position, title in subjects:
                if title != parts[position]:
                    raise ValueError(f"part {position} title disagrees with original ZIP")

            cur.execute("""
                SELECT chapter_number,subject_id,title,source_pdf_page,
                       source_markdown_sha256,editorial_status,body_span_verified
                FROM harrison22e_chapter_index WHERE course_id=%s ORDER BY chapter_number
            """, (course_id,))
            index = cur.fetchall()
            if len(index) != 505:
                raise ValueError(f"expected 505 chapter entries, got {len(index)}")
            for number, sid, title, page, digest, status, verified in index:
                if subject_by_id.get(sid) is None or (
                    subject_by_id[sid], title, page, digest
                ) != chapters[number] or status != "UNREVIEWED" or verified:
                    raise ValueError(f"chapter {number} differs from source or is prematurely marked reviewed")

            cur.execute("""
                SELECT l.subject_id,l.title,l.content_markdown
                FROM lessons l JOIN subjects s ON s.id=l.subject_id
                WHERE s.course_id=%s
            """, (course_id,))
            lessons = cur.fetchall()
            target = 20 if expect == "full" else 0
            if len(lessons) != target:
                raise ValueError(f"expected {target} source readings, found {len(lessons)}")
            seen = set()
            for subject_id, title, markdown in lessons:
                number = subject_by_id[subject_id]
                if number in seen:
                    raise ValueError(f"duplicate reading for part {number}")
                seen.add(number)
                if title != f"Leitura integral — Parte {number:02d}" or (
                    hashlib.sha256(markdown.encode("utf-8")).hexdigest() != source_hashes[number]
                ):
                    raise ValueError(f"part {number} content hash differs from original source")
            for table in ("users", "user_modules", "user_lesson_progress",
                          "user_question_attempts", "questions", "lesson_questions"):
                cur.execute(f"SELECT count(*) FROM {table}")
                if cur.fetchone()[0] != 0:
                    raise ValueError(f"unexpected existing data in isolated staging: {table}")

    return {
        "status": "PASS",
        "environment": "ISOLATED_NEON_STAGING",
        "postgres_schema_version": 37,
        "original_zip_count": 4,
        "parts": len(parts),
        "source_readings_verified": len(lessons),
        "chapters_indexed_unreviewed": len(chapters),
        "figures_verified_from_zips": audit["totals"]["figures"],
        "published": False,
        "module_active": False,
        "student_records_modified": 0,
        "medical_or_editorial_approval": False,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, required=True)
    ap.add_argument("--ledger", type=Path, default=DEFAULT_LEDGER)
    ap.add_argument("--expect", choices=["index", "full"], default="full")
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()
    report = verify_staging(a.root, a.ledger, os.getenv("DATABASE_URL", ""), a.expect)
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        with a.out.open("x", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(json.dumps(report, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile) as err:
        print("harrison22e_verify_staging:", err, file=sys.stderr)
        sys.exit(2)
