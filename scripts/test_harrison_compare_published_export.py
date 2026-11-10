import csv
import json
import tempfile
import unittest
from pathlib import Path

import harrison_compare_published_export as compare


class PublishedExportComparatorTests(unittest.TestCase):
    def _write_export(self, data):
        tmp = tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", newline="", delete=False)
        self.addCleanup(lambda: Path(tmp.name).unlink(missing_ok=True))
        with tmp:
            writer = csv.writer(tmp)
            for row in data:
                writer.writerow([json.dumps(row, ensure_ascii=False)])
        return Path(tmp.name)

    def _question(self, question_id, statement, explanation, correct_position=1):
        return {
            "question_id": question_id,
            "course_title": "Curso publicado de teste",
            "course_slug": "curso-teste",
            "subject_title": "Clínica Médica",
            "topic": "cefaleia thunderclap",
            "statement": statement,
            "explanation": explanation,
            "options": [
                {"body": "TC de crânio sem contraste.", "is_correct": correct_position == 1, "position": 1},
                {"body": "EEG.", "is_correct": correct_position == 2, "position": 2},
                {"body": "Radiografia simples.", "is_correct": False, "position": 3},
                {"body": "Alta sem investigação.", "is_correct": False, "position": 4},
                {"body": "Nenhum exame.", "is_correct": False, "position": 5},
            ],
        }

    def _harrison(self, statement, explanation):
        item = self._question("not-used", statement, explanation)
        item["source_id"] = "I-31"
        item.pop("question_id")
        item.pop("course_title")
        item.pop("course_slug")
        item.pop("subject_title")
        return item

    def test_read_export_csv_and_find_exact_match(self):
        statement = "Adulto neurologicamente íntegro apresenta cefaleia thunderclap. Qual exame inicial?"
        explanation = "Realizar TC de crânio sem contraste."
        export_path = self._write_export([self._question("db-q-001", statement, explanation)])
        published = compare.read_published_export(export_path)
        harrison = [self._harrison(statement, explanation)]
        report = compare.compare_corpora(harrison, published, "a" * 64)

        self.assertEqual(report["summary"]["published_question_count"], 1)
        self.assertEqual(report["summary"]["exact_statement_pairs"], 1)
        self.assertEqual(report["summary"]["exact_statement_plus_options_pairs"], 1)
        self.assertEqual(report["summary"]["exact_full_text_pairs"], 1)
        self.assertEqual(report["exact_pairs"][0]["harrison_source_id"], "I-31")
        self.assertEqual(report["exact_pairs"][0]["published_question_id"], "db-q-001")

    def test_detect_answer_key_conflict_when_text_is_identical(self):
        statement = "Adulto com cefaleia. Qual exame inicial?"
        explanation = "TC sem contraste."
        published = [self._question("db-q-002", statement, explanation, correct_position=2)]
        harrison = [self._harrison(statement, explanation)]

        report = compare.compare_corpora(harrison, published, "b" * 64)
        self.assertEqual(report["summary"]["answer_key_conflict_pairs"], 1)
        self.assertTrue(report["exact_pairs"][0]["answer_key_conflict_despite_exact_stem_and_options"])

    def test_empty_export_is_rejected(self):
        export_path = self._write_export([])
        with self.assertRaises(RuntimeError):
            compare.read_published_export(export_path)


if __name__ == "__main__":
    unittest.main()
