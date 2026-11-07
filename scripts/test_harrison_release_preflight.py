"""Integration-style synthetic tests; no database, deploy or network required."""
import importlib.util
import json
import tempfile
import unittest
from copy import deepcopy
from pathlib import Path

SCRIPT = Path(__file__).with_name("harrison_release_preflight.py")
spec = importlib.util.spec_from_file_location("harrison_release_preflight", SCRIPT)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class HarrisonPreflightTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.profile = json.loads((SCRIPT.parents[1] / module.PROFILE_PATH).read_text())
        self.directory = self.root / self.profile["source_of_truth"]["batches_dir"]
        self.directory.mkdir(parents=True)
        (self.directory / self.profile["source_of_truth"]["superseded_batch"]).write_text("{}")
        keys = [(section, n) for section, total in module.CANONICAL_SECTIONS.items() for n in range(1, total + 1)]
        for idx in range(module.EXPECTED_BATCHES):
            selected = keys[idx::module.EXPECTED_BATCHES]
            questions = [
                {
                    "source_id": f"{section}-{n}",
                    "topic": f"Topic {n}",
                    "statement": f"Clinical scenario {section} {n}?",
                    "explanation": "Synthetic explanation",
                    "status": "PREPARED_QA",
                    "options": [
                        {"body": f"Option {i}", "position": i, "is_correct": i == 1}
                        for i in range(1, 6)
                    ],
                }
                for section, n in selected
            ]
            file = self.directory / f"BATCH_{idx + 1:03}_TEST.json"
            file.write_text(json.dumps({
                "schema": module.EXPECTED_SCHEMA,
                "batch": str(idx),
                "status": "PREPARED_QA",
                "counts": {"total": len(questions), "discarded": 0},
                "questions": questions,
            }))
        audit = self.root / self.profile["source_of_truth"]["figure_audit"]
        audit.parent.mkdir(parents=True, exist_ok=True)
        audit.write_text("\n".join(
            f"| I | \x60FIGURE I-{i}\x60 | \x60I-{i}\x60 | \x60TEXT_SUBSTITUTE_VALIDATED\x60 |"
            for i in range(1, module.EXPECTED_FIGURES + 1)
        ))

        media_map_file = self.root / self.profile["source_of_truth"]["figure_media_map"]
        media_map_file.parent.mkdir(parents=True, exist_ok=True)
        media_map_file.write_text(json.dumps({
            "schema": "aprova.harrison20th.figure-map.v1",
            "edition": "20th Edition",
            "course_slug": "pmpe-qom-clinica-geral-2026",
            "figures": [
                {
                    "section": "I",
                    "source_label": f"FIGURE I-{i}",
                    "question_source_id": f"I-{i}",
                    "status": "TEXT_SUBSTITUTE_VALIDATED",
                    "display_mode": "text_substitute",
                    "asset_path": None,
                }
                for i in range(1, module.EXPECTED_FIGURES + 1)
            ],
        }))

    def tearDown(self):
        self.temp.cleanup()

    def test_canonical_inventory_passes_structurally_but_never_publishes(self):
        report = module.scan(self.root, self.profile)
        self.assertEqual(report["structural_status"], "PASS", report["problems"][:5])
        self.assertEqual(report["source_ids"], 1281)
        self.assertEqual(report["figure_references_checked"], 119)
        self.assertEqual(report["media_map_references"], 119)
        self.assertEqual(report["physical_figure_assets"], 0)
        self.assertFalse(report["publication_approved"])

    def test_missing_source_id_fails(self):
        file = next(self.directory.glob("BATCH_001*.json"))
        data = json.loads(file.read_text())
        data["questions"].pop()
        data["counts"]["total"] -= 1
        file.write_text(json.dumps(data))
        report = module.scan(self.root, self.profile)
        self.assertEqual(report["structural_status"], "FAIL")
        self.assertTrue(any("missing source IDs" in err for err in report["problems"]))

    def test_unknown_external_or_missing_image_is_rejected(self):
        file = next(self.directory.glob("BATCH_001*.json"))
        data = json.loads(file.read_text())
        data["questions"][0]["image_path"] = "https://example.com/missing.png"
        file.write_text(json.dumps(data))
        report = module.scan(self.root, self.profile)
        self.assertEqual(report["structural_status"], "FAIL")
        self.assertIn("https://example.com/missing.png", report["unresolved_image_paths"])

    def test_missing_media_map_is_rejected(self):
        media_map = self.root / self.profile["source_of_truth"]["figure_media_map"]
        media_map.unlink()
        report = module.scan(self.root, self.profile)
        self.assertEqual(report["structural_status"], "FAIL")
        self.assertTrue(any("media map" in err.lower() for err in report["problems"]))

    def test_missing_publication_gate_can_never_approve(self):
        profile = deepcopy(self.profile)
        profile["publication_gates"] = {"publication_authorized": True}
        profile["course_access_verified"] = True
        report = module.scan(self.root, profile)
        self.assertEqual(report["structural_status"], "FAIL")
        self.assertFalse(report["publication_approved"])

    def test_wrong_edition_and_public_visibility_are_rejected(self):
        profile = deepcopy(self.profile)
        profile["source_edition"] = "22nd Edition"
        profile["student_visible"] = True
        report = module.scan(self.root, profile)
        self.assertEqual(report["structural_status"], "FAIL")
        self.assertTrue(any("Wrong Harrison edition" in err for err in report["problems"]))


if __name__ == "__main__":
    unittest.main()
