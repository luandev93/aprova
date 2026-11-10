"""The one-command staging runner must fail closed and never log credentials."""
from __future__ import annotations
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from harrison22e_neon_homolog import (
    DATABASE, HOST, guard_exact_destination, run,
)
from test_harrison22e_bundle_import import synthetic_bundle


class PinnedNeonStagingTest(unittest.TestCase):
    def test_only_exact_project_host_and_database_are_allowed(self):
        good = f"postgresql://stageuser:synthetic-password@{HOST}/{DATABASE}?sslmode=require"
        guard_exact_destination(good)
        forbidden = [
            good.replace(HOST, "other-project.neon.tech"),
            good.replace(DATABASE, "aprova_producao"),
            good.replace("sslmode=require", "sslmode=disable"),
            good.replace("postgresql://", "mysql://"),
            f"postgresql://stageuser:password@127.0.0.1/{DATABASE}?sslmode=require",
        ]
        for url in forbidden:
            with self.subTest(url=url.split("@")[-1]):
                with self.assertRaises(ValueError):
                    guard_exact_destination(url)

    def test_dry_run_has_no_database_calls(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            ledger = synthetic_bundle(root)
            with patch("harrison22e_neon_homolog.DEFAULT_LEDGER", ledger), \
                    patch("harrison22e_neon_homolog.apply_bundle",
                          side_effect=AssertionError("DB should never be touched")):
                result = run(root, "", apply=False)
            self.assertEqual(result["mode"], "DRY_RUN_READ_ONLY")
            self.assertEqual(result["parts"], 20)
            self.assertEqual(result["chapters"], 505)
            self.assertEqual(result["figures"], 1926)
            self.assertFalse(result["published"])


if __name__ == "__main__":
    unittest.main()
