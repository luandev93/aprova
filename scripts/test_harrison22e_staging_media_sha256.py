"""Full 1,926-source-PNG test using synthetic private ZIPs and fake HTTP."""
from __future__ import annotations

from email.message import Message
from pathlib import Path
from unittest.mock import patch
from urllib.parse import urlsplit
import tempfile
import unittest
import zipfile

from harrison22e_staging_media_sha256 import (
    accepted_host, verify_remote_media, original_figures
)
from harrison22e_staging_api_smoke import PART_PACKAGES, ZIP_NAME
from test_harrison22e_real_scale import PART_INDEX


class FakeResponse:
    def __init__(self, content: bytes, *, bad: bool = False):
        self.status = 200
        self.data = content + (b"corrupt" if bad else b"")
        self.headers = Message()
        self.headers["Content-Type"] = "image/png"
        self.headers["Cache-Control"] = "private, no-store"
        self.headers["X-Content-Type-Options"] = "nosniff"

    def read(self, size: int) -> bytes:
        return self.data[:size]

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class FakeMediaAPI:
    def __init__(self, body_by_path: dict[str, bytes], corrupt: str = ""):
        self.body_by_path = body_by_path
        self.corrupt = corrupt
        self.visits = 0

    def open(self, request, timeout):
        path = urlsplit(request.full_url).path
        assert request.get_header("Authorization") == "Bearer synthetic-admin"
        assert request.get_method() == "GET"
        self.visits += 1
        assert path in self.body_by_path, f"unexpected media path {path}"
        return FakeResponse(self.body_by_path[path], bad=(path == self.corrupt))


def make_media_fixture(root: Path) -> dict[str, bytes]:
    body_by_path = {}
    for package in range(1, 5):
        with zipfile.ZipFile(root / (ZIP_NAME % package), "w") as archive:
            for part in range(1, 21):
                if PART_PACKAGES[part] != package:
                    continue
                image_count = PART_INDEX[part][2]
                refs = []
                for i in range(1, image_count + 1):
                    filename = f"fig_{part}-{i}_p{i+40}.png"
                    member = f"imagens_parte_{part:02d}/{filename}"
                    data = b"\x89PNG\r\n\x1a\n" + f"synthetic:{part}:{i}".encode()
                    archive.writestr(member, data)
                    refs.append(f"![FIGURA {part}-{i}]({member})")
                    body_by_path[
                        f"/api/admin/harrison-22e/assets/{part:02d}/{filename}"
                    ] = data
                archive.writestr(f"Parte_{part:02d}.md",
                                 f"# Part {part} synthetic only\n" + "\n".join(refs))
    assert len(body_by_path) == 1926
    return body_by_path


class PrivateMediaAuditTest(unittest.TestCase):
    def test_exact_staging_host_required(self):
        self.assertEqual(
            accepted_host("https://api-staging.example.org", "api-staging.example.org"),
            "https://api-staging.example.org"
        )
        for address, allowed in (
            ("https://api-staging.example.org", None),
            ("https://api-staging.example.org", "other-staging.example.org"),
            ("https://staging.malicious.example", "api-staging.example.org"),
            ("https://real-production.run.app", "real-production.run.app"),
            ("http://api-staging.example.org", "api-staging.example.org"),
        ):
            with self.subTest(address=address, allowed=allowed):
                with self.assertRaises(ValueError):
                    accepted_host(address, allowed)

    def test_one_per_part_then_all_1926_have_exact_sha(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            contents = make_media_fixture(root)
            with patch("harrison22e_staging_media_sha256.audited_bundle",
                       return_value={"totals": {"parts": 20, "figures": 1926}}):
                inv = original_figures(root)
                self.assertEqual(sum(map(len, inv.values())), 1926)
                api = FakeMediaAPI(contents)
                sample = verify_remote_media(
                    "https://api-staging.example.org", root, "synthetic-admin",
                    expected_host="api-staging.example.org", opener=api)
                self.assertEqual(sample["api_png_sha256_verified"], 20)
                self.assertEqual(api.visits, 20)
                all_api = FakeMediaAPI(contents)
                full = verify_remote_media(
                    "https://api-staging.example.org", root, "synthetic-admin",
                    expected_host="api-staging.example.org", opener=all_api,
                    all_images=True)
                self.assertEqual(full["api_png_sha256_verified"], 1926)
                self.assertEqual(full["parts_covered"], 20)
                self.assertEqual(all_api.visits, 1926)
                self.assertEqual(full["write_operations"], 0)

    def test_one_corrupted_png_must_fail(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            contents = make_media_fixture(root)
            first = sorted(contents)[0]
            with patch("harrison22e_staging_media_sha256.audited_bundle",
                       return_value={"totals": {"parts": 20, "figures": 1926}}):
                with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                    verify_remote_media(
                        "https://api-staging.example.org", root, "synthetic-admin",
                        expected_host="api-staging.example.org",
                        opener=FakeMediaAPI(contents, corrupt=first),
                        all_images=True)


if __name__ == "__main__":
    unittest.main()
