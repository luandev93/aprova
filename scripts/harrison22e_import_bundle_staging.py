#!/usr/bin/env python3
"""Atomic four-archive Harrison 22E staging importer.

Always validate the full source bundle and the pinned SHA-256 ledger *before*
opening a DB connection. An --apply run uses a single PostgreSQL transaction
for all four ZIPs. The course remains inactive/unpublished, and no student
progress, users, grades, or question data are modified.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import zipfile
from pathlib import Path

from harrison22e_bundle_audit import PACKAGE_NAMES, validate_bundle
from harrison22e_import_staging import assert_staging, import_parts_with_cursor
from harrison22e_prepare import scan_archive

DEFAULT_LEDGER = (Path(__file__).resolve().parent.parent /
                  "content/harrison-22e/manifests/packages-01-04-ledger.json")


def audited_bundle(root: Path, ledger_path: Path) -> dict:
    source = validate_bundle(root)
    if not source["passed"]:
        raise ValueError("pacotes não passaram na auditoria: " + repr(source["issues"]))
    ledger = json.loads(ledger_path.read_text(encoding="utf-8"))
    expected = {int(p["number"]): (p["sha256"], sorted(p["parts"])) for p in ledger["packages"]}
    if sorted(expected) != [1, 2, 3, 4]:
        raise ValueError("manifesto dos quatro pacotes inválido")
    for entry in source["packages"]:
        number = entry["number"]
        want_sha, want_parts = expected[number]
        observed_parts = sorted(p["number"] for p in source["parts"] if p["package"] == number)
        if entry["sha256"] != want_sha or observed_parts != want_parts:
            raise ValueError(f"pacote {number}: hash ou relação de partes difere do inventário aprovado")
    return source


def apply_bundle(root: Path, dsn: str, ledger_path: Path = DEFAULT_LEDGER) -> dict:
    """Fail closed for direct Python calls too; never rely on CLI guards alone."""
    # Protect against direct use of apply_bundle() by another caller.
    # Validate destination, source integrity and pinned provenance BEFORE
    # a PostgreSQL connection or any possible write operation.
    assert_staging(dsn, "staging")
    source = audited_bundle(root, ledger_path)
    expected_hashes = {entry["number"]: entry["sha256"] for entry in source["packages"]}
    try:
        import psycopg
    except ImportError as exc:
        raise ValueError('instale psycopg com: pip install "psycopg[binary]"') from exc

    results = []
    with psycopg.connect(dsn, connect_timeout=10) as conn:
        with conn.transaction():
            with conn.cursor() as cur:
                for index, name in enumerate(PACKAGE_NAMES, start=1):
                    path = root / name
                    info = scan_archive(path, extract_to=None)
                    # If the mounted source changes after the preflight, fail
                    # inside the transaction and roll back all four parts.
                    if info["archive_sha256"] != expected_hashes[index]:
                        raise ValueError(f"pacote {index} mudou após o preflight; rollback integral")
                    with zipfile.ZipFile(path) as archive:
                        result = import_parts_with_cursor(cur, info["parts"], archive)
                    results.append({"archive": name, **result})
                cur.execute("""
                    SELECT
                        (SELECT count(*) FROM subjects s JOIN courses c
                         ON c.id=s.course_id WHERE c.slug='harrison-22e-medicina'),
                        (SELECT count(*) FROM lessons l JOIN subjects s ON s.id=l.subject_id
                         JOIN courses c ON c.id=s.course_id
                         WHERE c.slug='harrison-22e-medicina'),
                        (SELECT count(*) FROM harrison22e_chapter_index i
                         JOIN courses c ON c.id=i.course_id
                         WHERE c.slug='harrison-22e-medicina'),
                        (SELECT count(*) FROM courses c JOIN modules m ON m.id=c.module_id
                         WHERE c.slug='harrison-22e-medicina'
                           AND c.is_published=false AND m.is_active=false)
                """)
                parts, readings, chapters, unpublished = cur.fetchone()
                if (parts, readings, chapters, unpublished) != (20, 20, 505, 1):
                    raise ValueError(
                        "integridade do módulo inválida: esperado 20 partes, "
                        "20 leituras, 505 capítulos indexados e curso inativo"
                    )
    return {
        "mode": "ATOMIC_STAGING_ONLY",
        "archive_results": results,
        "parts": parts, "readings": readings,
        "chapters_indexed_only": chapters,
        "questions_created": 0, "published": False,
        "transaction_committed": True,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, required=True, help="pasta privada com os quatro ZIPs")
    ap.add_argument("--ledger", type=Path, default=DEFAULT_LEDGER)
    ap.add_argument("--target", choices=["none", "staging"], default="none")
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    report = audited_bundle(args.root, args.ledger)
    if args.apply:
        dsn = os.environ.get("DATABASE_URL", "")
        assert_staging(dsn, args.target)
        result = apply_bundle(args.root, dsn, args.ledger)
    else:
        result = {
            "mode": "DRY_RUN_NO_DATABASE",
            "parts": report["totals"]["parts"],
            "chapters_indexed_only": report["totals"]["chapters"],
            "figures_verified": report["totals"]["figures"],
            "published": False, "transaction_committed": False,
        }
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as exc:
        print("harrison22e_import_bundle_staging:", exc, file=sys.stderr)
        sys.exit(2)
