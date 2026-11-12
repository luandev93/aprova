"""Synthetic-only smoke-test runner regression. No Firebase credentials needed."""
from __future__ import annotations

from email.message import Message
import json
from pathlib import Path
import re
import tempfile
import unittest
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit

from harrison22e_staging_api_smoke import PART_PACKAGES, ZIP_NAME, ensure_isolated_url, run
import zipfile


def headers(**values):
    message = Message()
    for key, value in values.items():
        message[key.replace("_", "-")] = value
    return message


class DummyResponse:
    def __init__(self, data: bytes, h):
        self.data = data
        self.status = 200
        self.headers = h

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self, limit):
        return self.data[:limit]


class FakeStagingAPI:
    def __init__(self):
        self.requests = []
        self.chapter_jumps = []
        self.catalog = {"course_published": False, "module_active": False, "parts": []}
        chapter = 1
        counts = [26] * 5 + [25] * 15
        # Schema indexes run 1–505, while test fixture part ordering is
        # synthetic; the smoke only checks each part's own first chapter.
        for part in range(1, 21):
            refs = [{"number": n, "body_verified": False}
                    for n in range(chapter, chapter+counts[part-1])]
            chapter += counts[part-1]
            self.catalog["parts"].append({
                "position": part, "lessons": [{"id": f"lesson-{part:02d}"}],
                "chapter_index": refs,
            })

    def open(self, request, timeout):
        url = request.full_url
        parsed = urlsplit(url)
        path = parsed.path
        auth = request.get_header("Authorization")
        self.requests.append((path, auth))
        if path == "/health":
            return DummyResponse(b'{"status":"ok"}', headers(Content_Type="application/json"))
        if not auth:
            raise HTTPError(url, 401, "synthetic unauthenticated", Message(), None)
        if auth != "Bearer synthetic-private-admin-token":
            raise AssertionError("unexpected authentication header")
        if path == "/api/admin/harrison-22e/":
            return DummyResponse(json.dumps(self.catalog).encode(),
                                 headers(Content_Type="application/json"))
        if re.match(r"^/api/admin/harrison-22e/lessons/lesson-\d\d$", path):
            lesson = path.rsplit("/", 1)[-1]
            query = parse_qs(parsed.query)
            if "chapter" in query:
                self.chapter_jumps.append(int(query["chapter"][0]))
                return DummyResponse(b'{"page":0,"approximate":true}',
                                     headers(Content_Type="application/json"))
            return DummyResponse(json.dumps({
                "id": lesson, "total_pages": 1, "content_markdown": "Synthetic source"
            }).encode(), headers(Content_Type="application/json",
                                 Cache_Control="private, no-store"))
        if re.match(r"^/api/admin/harrison-22e/assets/\d\d/fig_", path):
            return DummyResponse(b"\x89PNG\r\n\x1a\nsynthetic-private-png",
                                 headers(Content_Type="image/png",
                                         Cache_Control="private, no-store",
                                         X_Content_Type_Options="nosniff"))
        raise AssertionError("unexpected API endpoint: " + path)


class PrivateAPISmokeTest(unittest.TestCase):
    def test_refuse_production_and_redirect_locations(self):
        for url in (
            "https://aprova-web-abc.run.app",
            "https://api.example.org",
            "http://my-staging.example.org",
            "https://homolog.example.org/api",
            "https://username:password@homolog.example.org",
        ):
            with self.subTest(url=url):
                with self.assertRaises(ValueError):
                    ensure_isolated_url(url)
        self.assertEqual(
            ensure_isolated_url("https://api-staging.example.org/"),
            "https://api-staging.example.org"
        )

    def test_full_20_part_admin_smoke_with_synthetic_pngs(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            # Real source ZIP packages are intentionally NON-SEQUENTIAL. A
            # canonical synthetic media fixture verifies the actual mapping.
            for package in range(1, 5):
                with zipfile.ZipFile(root / (ZIP_NAME % package), "w") as archive:
                    for part, assigned in PART_PACKAGES.items():
                        if assigned != package:
                            continue
                        archive.writestr(
                            f"imagens_parte_{part:02d}/fig_{part}-1_p42.png",
                            b"\x89PNG\r\n\x1a\nsynthetic-private-figure"
                        )
            fake = FakeStagingAPI()
            report = run("https://api-staging.example.org", root,
                         "synthetic-private-admin-token", opener=fake)
            self.assertEqual(report["status"], "PASS")
            self.assertEqual(report["readings_sampled"], 20)
            self.assertEqual(report["private_images_sampled"], 20)
            self.assertEqual(report["chapter_jumps_sampled"], 20)
            self.assertEqual(report["chapter_jump_mode"], "ONE_PER_PART")
            self.assertEqual(len(fake.chapter_jumps), 20)
            self.assertFalse(report["publication"])
            self.assertGreaterEqual(len(fake.requests), 63)
            self.assertEqual(
                sum(1 for path, auth in fake.requests
                    if path.startswith("/api/") and not auth),
                1, "exactly one deliberate unauthorized request"
            )

    def test_all_chapters_jumps_every_indexed_number(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for package in range(1, 5):
                with zipfile.ZipFile(root / (ZIP_NAME % package), "w") as archive:
                    for part, assigned in PART_PACKAGES.items():
                        if assigned != package:
                            continue
                        archive.writestr(
                            f"imagens_parte_{part:02d}/fig_{part}-1_p42.png",
                            b"\x89PNG\r\n\x1a\nsynthetic-private-figure"
                        )
            fake = FakeStagingAPI()
            report = run("https://api-staging.example.org", root,
                         "synthetic-private-admin-token", opener=fake,
                         all_chapters=True)
            self.assertEqual(report["status"], "PASS")
            self.assertEqual(report["chapter_jumps_sampled"], 505)
            self.assertEqual(report["chapter_jump_mode"], "ALL_INDEXED")
            # Every indexed number 1..505 must be requested exactly once.
            self.assertEqual(sorted(fake.chapter_jumps), list(range(1, 506)))


if __name__ == "__main__":
    unittest.main()
