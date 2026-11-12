#!/usr/bin/env python3
"""Read-only source-vs-API SHA-256 check for all 1,926 private PNGs.

Default samples one figure per part (20 GET requests). --all-images checks
every actual PNG. No upload, no DB write, no publication or stored token.
Only a pinned, explicitly designated staging API host may receive a token.
"""
from __future__ import annotations

import argparse
from collections import Counter
from getpass import getpass
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urlparse
from urllib.request import build_opener
import zipfile

from harrison22e_import_bundle_staging import DEFAULT_LEDGER, audited_bundle
from harrison22e_staging_api_smoke import (
    IMAGE, NoRedirects, PART_PACKAGES, ZIP_NAME, ensure_isolated_url, http_read,
)

REFERENCE = re.compile(
    r"!\[[^\]]*\]\((imagens_parte_\d{2}/fig_[A-Za-z0-9_-]+_p\d+(?:_\d+)?\.png)\)"
)
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"


def accepted_host(api_base: str, expected_host: str | None) -> str:
    api_base = ensure_isolated_url(api_base)
    host = (urlparse(api_base).hostname or "").lower()
    if host not in {"localhost", "127.0.0.1", "::1"}:
        if not expected_host or host != expected_host.strip().lower():
            raise ValueError(
                "staging hostname must equal APROVA_H22_STAGING_API_HOST exactly"
            )
    return api_base


def original_figures(root: Path, ledger: Path = DEFAULT_LEDGER) -> dict[int, list[dict]]:
    # Strongly pin each of the four original ZIP SHA-256 digests before any HTTP.
    audited = audited_bundle(root, ledger)
    if (audited["totals"]["figures"] != 1926 or
        audited["totals"]["parts"] != 20):
        raise ValueError("original media manifest is not the approved 20-part/1926-PNG corpus")

    per_part: dict[int, list[dict]] = {}
    for part in range(1, 21):
        with zipfile.ZipFile(root / (ZIP_NAME % PART_PACKAGES[part])) as archive:
            markdown_name = f"Parte_{part:02d}.md"
            markdown = archive.read(markdown_name).decode("utf-8-sig")
            referenced = REFERENCE.findall(markdown)
            prefix = f"imagens_parte_{part:02d}/"
            png_files = sorted(
                name for name in archive.namelist()
                if name.startswith(prefix) and IMAGE.fullmatch(name)
            )
            if sorted(referenced) != png_files:
                raise ValueError(f"part {part:02d}: Markdown/image references mismatch")
            if not png_files:
                raise ValueError(f"part {part:02d}: no original figures")
            items = []
            for path in png_files:
                member = archive.getinfo(path)
                if member.file_size > (8 << 20):
                    raise ValueError(f"part {part:02d}: PNG exceeds server limit")
                content = archive.read(path)
                if not content.startswith(PNG_SIGNATURE):
                    raise ValueError(f"part {part:02d}: invalid private PNG signature")
                items.append({
                    "part": part, "name": path.split("/", 1)[1],
                    "sha256": sha256(content).hexdigest(), "bytes": len(content),
                })
            per_part[part] = items
    if sum(map(len, per_part.values())) != 1926:
        raise ValueError("media inventory must total 1926 original PNGs")
    return per_part


def verify_remote_media(
    api_base: str, root: Path, token: str, *,
    expected_host: str | None, all_images: bool = False, opener=None,
    ledger: Path = DEFAULT_LEDGER,
) -> dict:
    # No token may be transmitted before source verification and host pinning.
    base = accepted_host(api_base, expected_host)
    figures = original_figures(root, ledger)
    if not token.strip():
        raise ValueError("temporary staging ADMIN token required")
    opener = opener or build_opener(NoRedirects())

    tested = 0
    size = 0
    parts = Counter()
    for part in range(1, 21):
        selection = figures[part] if all_images else figures[part][:1]
        for item in selection:
            url = (f"{base}/api/admin/harrison-22e/assets/"
                   f"{part:02d}/{item['name']}")
            body, headers = http_read(opener, url, token)
            if sha256(body).hexdigest() != item["sha256"] or len(body) != item["bytes"]:
                raise ValueError(
                    f"part {part:02d}: API PNG SHA-256 mismatch ({item['name']})"
                )
            if headers.get_content_type() != "image/png" or \
               headers.get("X-Content-Type-Options") != "nosniff":
                raise ValueError("private PNG MIME or sniff protection missing")
            cache = headers.get("Cache-Control", "").lower()
            if "no-store" not in cache or "private" not in cache:
                raise ValueError("private PNG cache headers are unsafe")
            tested += 1
            parts[part] += 1
            size += len(body)

    expected = 1926 if all_images else 20
    if tested != expected or len(parts) != 20:
        raise ValueError("staging API PNG coverage incomplete")
    return {
        "result": "PASS", "scope": "ALL_1926" if all_images else "ONE_PER_PART",
        "source_png_count": 1926, "api_png_sha256_verified": tested,
        "parts_covered": len(parts), "api_bytes_verified": size,
        "api_host": urlparse(base).hostname,
        "production_accessed": False, "write_operations": 0,
        "original_zip_files_modified": False, "credentials_reported": False,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--api-base", required=True,
                        help="HTTPS staging API URL, or HTTP localhost")
    parser.add_argument("--all-images", action="store_true",
                        help="verify SHA-256 for all 1926 original private PNGs")
    parser.add_argument("--ledger", type=Path, default=DEFAULT_LEDGER)
    parser.add_argument("--out", type=Path,
                        help="create new safe JSON report (never overwrite)")
    args = parser.parse_args()
    token = os.getenv("APROVA_STAGING_ADMIN_TOKEN", "").strip()
    if not token and sys.stdin.isatty():
        token = getpass("Temporary staging Firebase admin token (hidden): ").strip()
    result = verify_remote_media(
        args.api_base, args.root, token,
        expected_host=os.getenv("APROVA_H22_STAGING_API_HOST"),
        all_images=args.all_images, ledger=args.ledger,
    )
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("x", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile) as exc:
        print("private media staging verification:", exc, file=sys.stderr)
        sys.exit(2)
