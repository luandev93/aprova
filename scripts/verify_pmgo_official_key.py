#!/usr/bin/env python3
"""Validate the PMGO 2022 Clínica Geral staging key against the recorded official final key.

This is an editorial integrity check only. It does not publish, approve or import questions.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / "docs/pmpe-qom-clinica-geral-2026"
STAGING = ROOT / "content/pmpe-qom-clinica-geral-2026/staging"
KEY_FILE = STAGING / "sources/pmgo-2022-final-key.json"
REFS_FILE = DOC / "past-question-references.json"
CANONICAL_PREFIX = "PMGO-2022-CG-T01-Q"


def read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    key = read(KEY_FILE)
    assert key["source_id"] == "SRC-006"
    assert key["version"] == "FINAL"
    assert key["primary_verified"] is True
    assert key["canonical_booklet"] == "1"

    answers = key["booklets"]["1"]["answers"]
    assert len(answers) == 50
    symbols = {}
    for item in answers:
        number = int(item["question_number"])
        symbol = item["symbol"]
        assert 1 <= number <= 50
        assert symbol in {"A", "B", "C", "D", "E", "X"}
        assert number not in symbols
        symbols[number] = symbol
    assert set(symbols) == set(range(1, 51))

    annulled = {n for n, symbol in symbols.items() if symbol == "X"}
    assert annulled == set(key["annulled_question_numbers_canonical"])
    assert annulled == {24, 25, 28}

    refs = read(REFS_FILE)["references"]
    pmgo_refs = [r for r in refs if r.get("id", "").startswith(CANONICAL_PREFIX)]
    assert len(pmgo_refs) == 50
    for ref in pmgo_refs:
        number = int(ref["id"][-3:])
        assert ref["answer_key_symbol"] == symbols[number], (number, ref["answer_key_symbol"], symbols[number])
        assert ref["answer_key_version"] == "FINAL"
        assert bool(ref["annulled"]) == (symbols[number] == "X")

    medical = list(range(11, 51))
    usable = [number for number in medical if symbols[number] != "X"]
    assert len(medical) == 40
    assert len(usable) == key["usable_medical_questions_canonical"] == 37

    print("PMGO official final key verified: 50/50 matched; medical 40 total, 37 usable, 3 annulled; 0 published.")


if __name__ == "__main__":
    main()
