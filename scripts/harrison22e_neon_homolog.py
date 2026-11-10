#!/usr/bin/env python3
"""One-command, guarded Harrison 22E import into this exact Neon staging DB.

Never uses production. The original four ZIPs stay on the operator's machine;
only 20 private Markdown readings and 505 chapter metadata rows are imported.
No images are copied to public storage, and the course is never published.
"""
from __future__ import annotations

import argparse
from getpass import getpass
import json
import os
from pathlib import Path
import sys
from urllib.parse import parse_qs, urlparse

from harrison22e_import_bundle_staging import (
    DEFAULT_LEDGER, audited_bundle, apply_bundle,
)
from harrison22e_import_staging import assert_staging
from harrison22e_verify_staging import verify_staging

PROJECT_ID = "tiny-bonus-39356939"
HOST = "ep-proud-snow-bcssej8s-pooler.c-16.us-east-1.aws.neon.tech"
DATABASE = "aprova_h22_staging"


def guard_exact_destination(dsn: str) -> None:
    u = urlparse(dsn)
    if u.scheme not in ("postgres", "postgresql"):
        raise ValueError("expected a PostgreSQL connection string")
    if (u.hostname or "").lower() != HOST or u.path.lstrip("/") != DATABASE:
        raise ValueError(
            "connection was refused: it is not the dedicated APROVA Harrison 22E staging endpoint"
        )
    ssl = parse_qs(u.query).get("sslmode", [None])[0]
    if ssl not in ("require", "verify-full", "verify-ca"):
        raise ValueError("the Neon connection string must require TLS (sslmode=require)")
    if not u.username or not u.password:
        raise ValueError("the connection string must contain a valid staging role and password")


def run(root: Path, dsn: str, *, apply: bool = False) -> dict:
    audited = audited_bundle(root, DEFAULT_LEDGER)
    if not apply:
        return {
            "mode": "DRY_RUN_READ_ONLY",
            "source_zips": 4,
            "parts": audited["totals"]["parts"],
            "chapters": audited["totals"]["chapters"],
            "figures": audited["totals"]["figures"],
            "published": False,
        }
    guard_exact_destination(dsn)
    os.environ["APROVA_IMPORT_TARGET"] = "staging"
    os.environ["APROVA_STAGING_DATABASE_HOSTS"] = HOST
    os.environ["APROVA_STAGING_DATABASE_NAMES"] = DATABASE
    os.environ["APROVA_PRODUCTION_DATABASE_HOSTS"] = "aprova-db"
    assert_staging(dsn, "staging")
    import_result = apply_bundle(root, dsn, DEFAULT_LEDGER)
    verified = verify_staging(root, DEFAULT_LEDGER, dsn, "full")
    return {
        "mode": "ATOMIC_STAGING_SOURCE_IMPORT_AND_VERIFY",
        "neon_project_id": PROJECT_ID,
        "source_zips": 4,
        "inserted_readings": sum(len(p["inserted_parts"]) for p in import_result["archive_results"]),
        "unchanged_readings": sum(len(p["unchanged_parts"]) for p in import_result["archive_results"]),
        "inserted_chapter_metadata": sum(p["indexed_chapters"] for p in import_result["archive_results"]),
        "existing_chapter_metadata": sum(p["unchanged_chapters"] for p in import_result["archive_results"]),
        "verification": verified,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True,
                        help="private folder containing all four original ZIPs")
    parser.add_argument("--apply", action="store_true",
                        help="actually import into the pinned, isolated staging database")
    parser.add_argument("--out", type=Path, help="write an exclusive, non-sensitive JSON report")
    args = parser.parse_args()
    dsn = ""
    if args.apply:
        # Credentials are never written to disk, stdout, logs, or GitHub.
        dsn = os.environ.get("DATABASE_URL", "").strip() or getpass(
            "Cole a connection string de homologação do Neon (entrada oculta): "
        ).strip()
    result = run(args.root, dsn, apply=args.apply)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("x", encoding="utf-8") as handle:
            json.dump(result, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError) as error:
        print(f"APROVA Harrison 22E staging: {error}", file=sys.stderr)
        sys.exit(2)
