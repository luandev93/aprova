"""Atomic four-ZIP importer, using *only synthetic* data and disposable CI DB.

Do not run against production: the test requires an isolated database and
explicit APROVA_HARRISON22E_TEST_DB=ephemeral-ci.
"""
from __future__ import annotations
import hashlib
import json
import os
from pathlib import Path
from unittest.mock import patch
from harrison22e_prepare import scan_archive as original_scan_archive
import tempfile
import unittest
import zipfile

from harrison22e_bundle_audit import validate_bundle
from harrison22e_import_bundle_staging import audited_bundle, apply_bundle
from harrison22e_import_staging import assert_staging
from harrison22e_verify_staging import verify_staging


def synthetic_bundle(root: Path) -> Path:
    number = 1
    for pack in range(1, 5):
        with zipfile.ZipFile(root / f"Harrison_22E_PTBR_parte{pack}_de_4.zip", "w",
                             compression=zipfile.ZIP_DEFLATED) as z:
            for part in range(1, 21):
                if (part - 1) % 4 + 1 != pack:
                    continue
                chapters = []
                for _ in range(26 if part <= 5 else 25):
                    label = "Capitulo" if number == 170 else "Capítulo"
                    chapters.append(f"- **{label} {number}** — {number} Synthetic chapter {number} _(p. {number + 40})_")
                    number += 1
                images = []
                for n in range(1, 98 if part <= 6 else 97):
                    figure = f"fig_{part}-{n}_p{n + 40}.png"
                    asset = f"imagens_parte_{part:02d}/{figure}"
                    images.append(f"![FIGURA {part}-{n}]({asset})")
                    z.writestr(asset, b"\x89PNG\r\n\x1a\nsynthetic")
                body = (f"# PARTE {part:02d} — PARTE {part} LEITURA SINTÉTICA\n\n"
                        + "## Resumo da Parte\n\n" + "\n".join(chapters)
                        + "\n\n---\nConteúdo sintético de teste.\n\n"
                        + "\n\n".join(images) + "\n")
                z.writestr(f"Parte_{part:02d}.md", body)

    assert number == 506
    audit = validate_bundle(root)
    if not audit["passed"]:
        raise AssertionError("synthetic bundle construction failed: " + repr(audit["issues"]))
    ledger = {"packages": [{
        "number": entry["number"], "sha256": entry["sha256"],
        "parts": sorted(p["number"] for p in audit["parts"] if p["package"] == entry["number"]),
    } for entry in audit["packages"]]}
    path = root / "synthetic-ledger.json"
    path.write_text(json.dumps(ledger), encoding="utf8")
    return path


class BundleAtomicTest(unittest.TestCase):
    def test_preflight_and_transactional_import(self):
        if os.getenv("APROVA_HARRISON22E_TEST_DB") != "ephemeral-ci":
            self.skipTest("only in isolated GitHub Actions PostgreSQL")
        dsn = os.getenv("DATABASE_URL", "")
        assert_staging(dsn, "staging")
        import psycopg

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            ledger = synthetic_bundle(root)
            validated = audited_bundle(root, ledger)
            self.assertEqual(validated["totals"]["chapters"], 505)
            self.assertEqual(validated["totals"]["figures"], 1926)
            self.assertEqual(validated["totals"]["parts"], 20)
            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT count(*) FROM users")
                    users_before = cur.fetchone()[0]
                    cur.execute("SELECT count(*) FROM user_question_attempts")
                    attempts_before = cur.fetchone()[0]
            # Direct function calls must fail before a database connection
            # when staging target/allowlist confirmation is missing.
            before_target = os.environ.get("APROVA_IMPORT_TARGET")
            try:
                os.environ["APROVA_IMPORT_TARGET"] = "not-staging"
                with self.assertRaisesRegex(ValueError, "staging"):
                    apply_bundle(root, dsn, ledger)
            finally:
                if before_target is None:
                    os.environ.pop("APROVA_IMPORT_TARGET", None)
                else:
                    os.environ["APROVA_IMPORT_TARGET"] = before_target

            # Simulate a ZIP changing after preflight, when the first two
            # packages may already have written rows in the same transaction.
            # An internal digest mismatch MUST undo the entire transaction.
            def changed_at_third_package(path, *, extract_to):
                scan = original_scan_archive(path, extract_to=extract_to)
                if path.name == "Harrison_22E_PTBR_parte3_de_4.zip":
                    scan["archive_sha256"] = "0" * 64
                return scan

            with patch("harrison22e_import_bundle_staging.scan_archive",
                       side_effect=changed_at_third_package):
                with self.assertRaisesRegex(ValueError, "rollback integral"):
                    apply_bundle(root, dsn, ledger)
            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT count(*) FROM subjects s
                        JOIN courses c ON c.id=s.course_id
                        WHERE c.slug='harrison-22e-medicina'
                    """)
                    self.assertEqual(cur.fetchone()[0], 0,
                        "transaction left partially imported subjects")
                    cur.execute("SELECT count(*) FROM harrison22e_chapter_index")
                    self.assertEqual(cur.fetchone()[0], 0,
                        "transaction left partially imported chapters")

            inserted = apply_bundle(root, dsn, ledger)
            self.assertEqual(inserted["parts"], 20)
            self.assertEqual(inserted["readings"], 20)
            self.assertEqual(inserted["chapters_indexed_only"], 505)
            self.assertEqual(sum(len(r["inserted_parts"]) for r in inserted["archive_results"]), 20)
            self.assertEqual(sum(r["indexed_chapters"] for r in inserted["archive_results"]), 505)
            verified = verify_staging(root, ledger, dsn, "full")
            self.assertEqual(verified["status"], "PASS")
            self.assertEqual(verified["source_readings_verified"], 20)
            self.assertEqual(verified["chapters_indexed_unreviewed"], 505)
            self.assertEqual(verified["figures_verified_from_zips"], 1926)
            repeat = apply_bundle(root, dsn, ledger)
            self.assertEqual(sum(len(r["unchanged_parts"]) for r in repeat["archive_results"]), 20)
            self.assertEqual(sum(r["unchanged_chapters"] for r in repeat["archive_results"]), 505)
            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT count(*) FROM users")
                    self.assertEqual(cur.fetchone()[0], users_before)
                    cur.execute("SELECT count(*) FROM user_question_attempts")
                    self.assertEqual(cur.fetchone()[0], attempts_before)
                    cur.execute("SELECT count(*) FROM harrison22e_chapter_index WHERE body_span_verified")
                    self.assertEqual(cur.fetchone()[0], 0)

            # The original SHA ledger prevents a changed archive entering a
            # second import: rejected before any DB connection/writes.
            path = root / "Harrison_22E_PTBR_parte4_de_4.zip"
            with zipfile.ZipFile(path, "a") as z:
                z.writestr("revision-note.txt", "synthetic tampering")
            with self.assertRaisesRegex(ValueError, "hash"):
                audited_bundle(root, ledger)


if __name__ == "__main__":
    unittest.main()
