#!/usr/bin/env python3
"""Testes de scripts/audit_antipadrao.py. Uso: python3 scripts/test_audit_antipadrao.py"""
from __future__ import annotations

import json
import random
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audit_antipadrao as aa  # noqa: E402


def question(statement: str, bodies: list[str], correct: int, explanation: str = "Explicação própria da questão.") -> dict:
    return {
        "statement": statement,
        "explanation": explanation,
        "difficulty": "MEDIO",
        "topic_keys": ["t-01"],
        "options": [{"body": b, "is_correct": i == correct, "position": i + 1} for i, b in enumerate(bodies)],
    }


def manifest(questions: list[dict], slug: str = "curso-teste", lesson_text: str = "Teoria.") -> dict:
    return {
        "schema_version": 3,
        "course": {"slug": slug, "title": "Teste"},
        "subjects": [{"title": "Disciplina", "position": 1, "lessons": [
            {"title": "Aula 1", "position": 1, "content_markdown": lesson_text, "questions": questions}
        ]}],
    }


def codes(findings: aa.Findings, level: str | None = None) -> set[str]:
    return {f["code"] for f in findings.items if level is None or f["level"] == level}


LONG = "Considerando o atendimento de urgência em unidade de pequeno porte do sertão, com recursos limitados e necessidade de regulação, " * 2


class CalibrationConfig(unittest.TestCase):
    def test_default_mean_floor_remains_450(self):
        rows = [{"course": "outro-curso", "question": {}}]
        self.assertEqual(aa.calibration_for(rows)["mean_min"], 450)

    def test_medico_exu_uses_specific_mean_floor(self):
        rows = [{"course": "medico-plantonista-exu-pe-2026", "question": {}}]
        self.assertEqual(aa.calibration_for(rows)["mean_min"], 400)


class SequenceMetrics(unittest.TestCase):
    def test_perfect_blocks_detected(self):
        values = [1, 2, 3, 4, 5] * 20
        m = aa.letter_sequence_metrics(values)
        self.assertEqual(m["perfect_blocks"], 1.0)
        self.assertTrue(m["periodic"])

    def test_random_sequence_is_clean(self):
        rng = random.Random(7)
        values = [rng.randint(1, 5) for _ in range(500)]
        m = aa.letter_sequence_metrics(values)
        self.assertLess(m["perfect_blocks"], 0.15)
        self.assertLess(m["max_lag"], 0.30)
        self.assertEqual(m["transitions"], 25)


class ItemCues(unittest.TestCase):
    def test_longest_correct(self):
        q = question(LONG, ["curta", "curta b", "curta c", "curta d", "alternativa correta muito mais longa que todas"], 4)
        self.assertTrue(aa.extreme_length_position(q, longest=True))
        self.assertGreater(aa.item_length_ratio(q), aa.MAX_ITEM_LENGTH_RATIO)

    def test_numeric_rank(self):
        q = question(LONG, ["10 mg", "5 mg", "20 mg", "1 mg", "2,5 mg"], 0)
        self.assertEqual(aa.numeric_rank(q), 4)
        self.assertEqual(aa.parse_number("1.000 mL"), 1000.0)
        self.assertEqual(aa.parse_number("0,5 mg/kg"), 0.5)

    def test_multi_item_predictor_and_order(self):
        stmt = LONG + "\n\nI. primeira\nII. segunda\nIII. terceira\n\nAssinale a alternativa correta."
        q = question(stmt, ["I, apenas.", "I e II, apenas.", "I e III, apenas.", "II e III, apenas.", "I, II e III."], 4)
        self.assertTrue(aa.is_multi_item(q))
        hit, ascending = aa.multi_item_signals(q)
        self.assertTrue(hit)
        self.assertTrue(ascending)

    def test_combination_options_are_not_recycled_distractors(self):
        self.assertTrue(aa.is_combination("I e III, apenas."))
        self.assertTrue(aa.is_combination("I, II, III e IV."))
        self.assertFalse(aa.is_combination("I e III tratam de choque."))

    def test_opposite_pair(self):
        q = question(LONG, ["A pressão aumenta na fase inicial.", "A pressão diminui na fase inicial.", "x", "y", "z"], 0)
        self.assertTrue(aa.has_opposite_pair(q))
        q2 = question(LONG, ["A conduta é indicada.", "A conduta não é indicada.", "x", "y", "z"], 0)
        self.assertTrue(aa.has_opposite_pair(q2))

    def test_letter_reference_only_uppercase_letter(self):
        self.assertTrue(aa.LETTER_REFERENCE.search("Por isso a alternativa C está correta."))
        self.assertTrue(aa.LETTER_REFERENCE.search("A letra B descreve a conduta."))
        self.assertIsNone(aa.LETTER_REFERENCE.search("A alternativa é correta porque descreve a conduta."))
        self.assertIsNone(aa.LETTER_REFERENCE.search("A alternativa Enfatiza"))


class Integration(unittest.TestCase):
    def run_audit(self, doc: dict, others: dict | None = None):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "alvo-v3.json"
            target.write_text(json.dumps(doc, ensure_ascii=False))
            if others:
                (Path(tmp) / "outro-v3.json").write_text(json.dumps(others, ensure_ascii=False))
            return aa.audit(target, Path(tmp), None)

    def test_item_level_blocks(self):
        qs = [
            question("Curto demais.", ["a1 texto", "b1 texto", "c1 texto", "d1 texto", "Todas as anteriores."], 0),
            question(LONG + " Sr. João chega à unidade.", ["a2 texto", "b2 texto", "c2 texto", "d2 texto", "e2 texto"], 1,
                     explanation="Vale ressaltar que a alternativa B está correta."),
        ]
        findings, _ = self.run_audit(manifest(qs))
        self.assertTrue({"CALIBRACAO", "V10", "V11", "P2", "P3"} <= codes(findings, aa.BLOCK))

    def test_small_bank_stats_are_warnings(self):
        qs = [question(LONG + f" Caso {i}.", [f"op{i} a", f"op{i} b", f"op{i} c", f"op{i} d", f"op{i} e"], 0) for i in range(10)]
        findings, _ = self.run_audit(manifest(qs))
        v1 = [f for f in findings.items if f["code"] == "V1" and "letra A" in f["message"]]
        self.assertTrue(v1)
        self.assertTrue(all(f["level"] == aa.WARN for f in v1))

    def test_near_duplicate_against_other_course(self):
        base = LONG + " Descreva a conduta inicial diante de hipotensão refratária após reposição volêmica adequada."
        target = manifest([question(base, ["a", "b", "c", "d", "e"], 0)])
        other = manifest([question(base + " Considere o protocolo.", ["v", "w", "x", "y", "z"], 2)], slug="outro-curso")
        findings, metrics = self.run_audit(target, other)
        self.assertIn("P4", codes(findings, aa.BLOCK))
        self.assertEqual(metrics["compared_against"], 1)

    def test_distractor_reuse(self):
        qs = [question(LONG + f" Situação distinta número {i} com detalhes próprios.", [f"certa {i}", "distrator reciclado", f"x{i}", f"y{i}", f"z{i}"], 0) for i in range(3)]
        findings, _ = self.run_audit(manifest(qs))
        self.assertIn("P5", codes(findings, aa.BLOCK))


if __name__ == "__main__":
    unittest.main(verbosity=2)
