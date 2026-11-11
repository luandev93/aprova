import json
import tempfile
import unittest
from pathlib import Path

from harrison_sectionize import SCHEMA, SECTIONS, build, partition


def question(source_id):
    return {
        "source_id": source_id,
        "status": "PREPARED_QA",
        "topic": "assunto sintético",
        "statement": "Questão sintética?",
        "explanation": "Explicação sintética.",
        "options": [
            {"position": i, "body": f"Alternativa {i}", "is_correct": i == 1}
            for i in range(1, 6)
        ],
    }


def batch(items):
    return {
        "schema": SCHEMA,
        "status": "PREPARED_QA",
        "counts": {"total": len(items), "discarded": 0},
        "questions": items,
    }


class HarrisonSectionizeTests(unittest.TestCase):
    def setUp(self):
        self.expected = {s: 1 for s in SECTIONS}
        self.items = [question(f"{s}-1") for s in SECTIONS]

    def test_repartitions_by_id_not_batch_filename(self):
        result = partition([("BATCH_001_MIXED.json", batch(self.items))], self.expected)
        self.assertEqual(sum(map(len, result.values())), 10)
        self.assertEqual(result["VII"][0]["source_id"], "VII-1")

    def test_rejects_duplicate_across_batches(self):
        with self.assertRaisesRegex(ValueError, "repeated source_id"):
            partition([("a", batch(self.items)), ("b", batch([self.items[0]]))], self.expected)

    def test_rejects_missing_section_item(self):
        with self.assertRaisesRegex(ValueError, "section X"):
            partition([("a", batch(self.items[:-1]))], self.expected)

    def test_rejects_nonpending(self):
        bad = [dict(q) for q in self.items]
        bad[0]["status"] = "APPROVED"
        with self.assertRaisesRegex(ValueError, "non-pending"):
            partition([("a", batch(bad))], self.expected)

    def test_rejects_bad_counts_and_invalid_ref(self):
        bad = batch(self.items)
        bad["counts"]["discarded"] = 1
        with self.assertRaisesRegex(ValueError, "batch totals"):
            partition([("a", bad)], self.expected)
        bad = list(self.items)
        bad[0] = question("XI-1")
        with self.assertRaisesRegex(ValueError, "invalid source_id"):
            partition([("a", batch(bad))], self.expected)

    def test_build_outputs_ten_unpublished_section_batches_without_overwrite(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            src = root / "docs/pmpe-qom-clinica-geral-2026/harrison-final"
            src.mkdir(parents=True)
            profile = root / "content/pmpe-qom-clinica-geral-2026/harrisons-20th/release-profile.json"
            profile.parent.mkdir(parents=True)
            profile.write_text(json.dumps({"expected": {
                "batches": 1, "questions": 10, "sections": self.expected
            }}), encoding="utf-8")
            (src / "BATCH_001_REPAIR.json").write_text(json.dumps(batch(self.items)))
            (src / "BATCH_030_KEEP_SECTION_VI.json").write_text("THIS FILE MUST BE SKIPPED")
            target = root / "generated"
            manifest = build(root, target)
            self.assertEqual(manifest["source_question_count"], 10)
            self.assertEqual(manifest["source_batches"], 1)
            for section in SECTIONS:
                data = json.loads((target / f"SECTION_{section}.json").read_text())
                self.assertEqual(data["status"], "PREPARED_QA")
                self.assertEqual(data["counts"]["total"], 1)
            with self.assertRaises(FileExistsError):
                build(root, target)


if __name__ == "__main__":
    unittest.main()
