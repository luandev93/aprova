#!/usr/bin/env python3
"""Read-only smoke test for isolated APROVA Harrison 22E API staging.

- Never contacts production: only localhost or hosts clearly marked staging/
  homolog; HTTPS is mandatory off localhost, and redirects are disabled.
- Needs a temporary Firebase ADMIN ID token in APROVA_STAGING_ADMIN_TOKEN;
  never prints or stores it.
- Checks 20 real private readings, 505 unsegmented chapter index entries and
  one authenticated PNG asset per original part.
- Does not publish, grant students, write to DB or modify ZIPs.
"""
from __future__ import annotations

import argparse
from getpass import getpass
import json
import os
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile

ZIP_NAME = "Harrison_22E_PTBR_parte%d_de_4.zip"
PART_PACKAGES = {
    1:1, 5:1, 7:1, 15:1, 17:1,
    3:2, 6:2, 12:2, 14:2, 20:2,
    2:3, 8:3, 9:3, 13:3, 16:3, 18:3, 19:3,
    4:4, 10:4, 11:4,
}
IMAGE = re.compile(r"^imagens_parte_(\d{2})/(fig_[A-Za-z0-9_-]+_p\d+(?:_\d+)?\.png)$")


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, msg, headers, newurl):
        raise ValueError("refusing redirect from isolated staging host")


def ensure_isolated_url(api_base: str) -> str:
    parsed = urlparse(api_base.strip())
    hostname = (parsed.hostname or "").lower()
    local = hostname in ("localhost", "127.0.0.1", "::1")
    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError("API address must not include credentials, queries or fragments")
    if not hostname or (parsed.scheme != "https" and not (local and parsed.scheme == "http")):
        raise ValueError("only HTTPS staging or local HTTP endpoints are allowed")
    if not local and not any(word in hostname for word in ("staging", "homolog")):
        raise ValueError("hostname is not explicitly identified as isolated staging")
    if parsed.path not in ("", "/"):
        raise ValueError("API address must be the origin, without a path")
    return api_base.rstrip("/")


def first_image_for_part(root: Path, part: int) -> str:
    package = root / (ZIP_NAME % PART_PACKAGES[part])
    with zipfile.ZipFile(package) as archive:
        prefix = f"imagens_parte_{part:02d}/"
        images = sorted(name[len(prefix):] for name in archive.namelist()
                        if name.startswith(prefix) and IMAGE.fullmatch(name))
        if not images:
            raise ValueError(f"part {part:02d} has no source PNGs")
        return images[0]


def http_read(opener, url: str, token: str | None, *, expect: int = 200):
    request = Request(url, headers={
        "Accept": "application/json, image/png",
        **({"Authorization": f"Bearer {token}"} if token is not None else {}),
    }, method="GET")
    try:
        with opener.open(request, timeout=15) as response:
            status = response.status
            headers = response.headers
            data = response.read(10 * 1024 * 1024)
    except HTTPError as e:
        status = e.code
        headers = e.headers
        data = b""
    except URLError as e:
        raise ValueError("staging API connection failed") from e
    if status != expect:
        raise ValueError(f"unexpected HTTP status {status} (expected {expect}) at {url.split('?')[0]}")
    return data, headers


def run(api_base: str, root: Path, token: str, *, opener=None,
        all_chapters: bool = False) -> dict:
    base = ensure_isolated_url(api_base)
    if not token.strip():
        raise ValueError("APROVA_STAGING_ADMIN_TOKEN required")
    if set(PART_PACKAGES) != set(range(1, 21)):
        raise ValueError("source part mapping incomplete")
    opener = opener or build_opener(NoRedirects())

    health, _ = http_read(opener, base + "/health", None)
    try:
        status = json.loads(health)["status"]
    except (ValueError, KeyError) as e:
        raise ValueError("staging health is not a valid health response") from e
    if status != "ok":
        raise ValueError("staging health status is not ok")

    # Auth MUST remain mandatory even for an unpublished course.
    http_read(opener, base + "/api/admin/harrison-22e/", None, expect=401)

    catalog_bytes, headers = http_read(
        opener, base + "/api/admin/harrison-22e/", token)
    catalog = json.loads(catalog_bytes)
    if catalog.get("course_published") is not False or catalog.get("module_active") is not False:
        raise ValueError("course must remain inactive and unpublished in staging")
    parts = catalog.get("parts", [])
    if len(parts) != 20 or [part.get("position") for part in parts] != list(range(1, 21)):
        raise ValueError("expected exactly 20 ordered source parts")
    chapters = [c for p in parts for c in p.get("chapter_index", [])]
    if len(chapters) != 505 or sorted(c.get("number") for c in chapters) != list(range(1, 506)):
        raise ValueError("expected 505 unique source chapter references")
    if any(c.get("body_verified") is not False for c in chapters):
        raise ValueError("unreviewed chapter bodies must not be marked verified")

    reading_pages = 0
    media_checked = 0
    chapter_jumps = 0
    for part in parts:
        number = part["position"]
        lessons = part.get("lessons", [])
        if len(lessons) != 1:
            raise ValueError(f"part {number:02d}: expected one complete reading")
        lesson = lessons[0]["id"]
        prefix = base + "/api/admin/harrison-22e"
        data, headers = http_read(
            opener, prefix + f"/lessons/{lesson}?page=0", token)
        detail = json.loads(data)
        if (detail.get("id") != lesson or detail.get("total_pages", 0) < 1
            or not isinstance(detail.get("content_markdown"), str)
            or not detail["content_markdown"]):
            raise ValueError(f"part {number:02d}: invalid first reading page")
        if "no-store" not in headers.get("Cache-Control", ""):
            raise ValueError("private reading is missing no-store cache header")
        reading_pages += 1

        image = first_image_for_part(root, number)
        png, media_headers = http_read(
            opener, prefix + f"/assets/{number:02d}/{image}", token)
        if png[:8] != b"\x89PNG\r\n\x1a\n":
            raise ValueError(f"part {number:02d}: invalid original PNG response")
        if media_headers.get_content_type() != "image/png":
            raise ValueError("private asset must return image/png")
        if "private" not in media_headers.get("Cache-Control", "") or \
           "no-store" not in media_headers.get("Cache-Control", ""):
            raise ValueError("private image cache control missing")
        if media_headers.get("X-Content-Type-Options") != "nosniff":
            raise ValueError("private image must prohibit content sniffing")
        media_checked += 1

        # Sample one jump per part by default; with all_chapters every indexed
        # chapter number must resolve through the administrative jump route.
        if all_chapters:
            targets = [ref["number"] for ref in part["chapter_index"]]
        else:
            targets = [part["chapter_index"][0]["number"]]
        for chapter in targets:
            jump, _ = http_read(
                opener, prefix + f"/lessons/{lesson}?chapter={chapter}", token)
            jump = json.loads(jump)
            if jump.get("approximate") is not True or jump.get("page", -1) < 0:
                raise ValueError(
                    f"part {number:02d}: invalid chapter reference jump for chapter {chapter}"
                )
            chapter_jumps += 1

    return {
        "status": "PASS",
        "environment": "ISOLATED_STAGING_ONLY",
        "source_parts": 20,
        "chapters_indexed": 505,
        "chapter_bodies_approved": 0,
        "readings_sampled": reading_pages,
        "private_images_sampled": media_checked,
        "chapter_jumps_sampled": chapter_jumps,
        "chapter_jump_mode": "ALL_INDEXED" if all_chapters else "ONE_PER_PART",
        "publication": False,
        "production_accessed": False,
        "credentials_exported": False,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api-base", required=True,
                        help="HTTPS host including staging or homolog, or localhost")
    parser.add_argument("--root", type=Path, required=True,
                        help="private folder containing all four original ZIPs")
    parser.add_argument("--out", type=Path, help="exclusive output report JSON")
    parser.add_argument(
        "--all-chapters", action="store_true",
        help="jump through all 505 indexed chapter numbers instead of one per part",
    )
    args = parser.parse_args()
    token = os.getenv("APROVA_STAGING_ADMIN_TOKEN", "").strip()
    if not token and sys.stdin.isatty():
        token = getpass("Token temporário do administrador Firebase de homologação: ").strip()
    result = run(args.api_base, args.root, token, all_chapters=args.all_chapters)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("x", encoding="utf8") as output:
            json.dump(result, output, ensure_ascii=False, indent=2)
            output.write("\n")
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile, json.JSONDecodeError) as error:
        print("Harrison 22E isolated staging smoke test:", error, file=sys.stderr)
        sys.exit(2)
