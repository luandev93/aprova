#!/usr/bin/env python3
from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CAL_DIR = ROOT / "content" / "auxiliar-administrativo-trindade-2026"
CAL_FILES = sorted(CAL_DIR.glob("calibracao-lote-001-*.json"))

MAIN = [
    ROOT / "content" / "acs-trindade-pe-2026-v3.json",
    ROOT / "content" / "agente-endemias-trindade-pe-2026-v3.json",
    ROOT / "content" / "enfermeiro-trindade-pe-2026-v3.json",
    ROOT / "content" / "farmaceutico-trindade-pe-2026-v3.json",
    ROOT / "content" / "tecnico-enfermagem-trindade-pe-2026-v3.json",
    ROOT / "content" / "professor-i-anos-iniciais-trindade-pe-2026-v3.json",
    ROOT / "content" / "guarda-civil-municipal-trindade-pe-2026-v3.json",
]
CHALLENGE = sorted((ROOT / "content" / "desafio-simulado").glob("*.json"))

JACCARD_LIMIT = 0.55


def load(path: Path):
    with path.open(encoding="utf-8") as fh:
        return json.load(fh)


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = text.lower()
    text = re.sub(r"[^\w]+", " ", text, flags=re.UNICODE)
    return " ".join(text.split())


def tokens(text: str) -> set[str]:
    return set(normalize(text).split())


def jaccard(a: set[str], b: set[str]) -> float:
    union = a | b
    return len(a & b) / len(union) if union else 0.0


def question_full(q: dict) -> str:
    return q["statement"] + " " + " ".join(o["body"] for o in q.get("options", []))


def iter_manifest_questions(obj):
    for subject in obj.get("subjects", []):
        for lesson in subject.get("lessons", []):
            yield from lesson.get("questions", [])
        yield from subject.get("questions", [])


def iter_nested_questions(obj):
    if isinstance(obj, list):
        for value in obj:
            yield from iter_nested_questions(value)
        return
    if not isinstance(obj, dict):
        return
    if isinstance(obj.get("statement"), str) and isinstance(obj.get("options"), list):
        yield obj
        return
    for value in obj.values():
        yield from iter_nested_questions(value)


def fail(msg: str):
    print(f"FAIL: {msg}", file=sys.stderr)
    raise SystemExit(1)


if not CAL_FILES:
    fail("no calibration files found")

cal = []
for path in CAL_FILES:
    obj = load(path)
    if obj.get("importable") is not False:
        fail(f"{path.name}: calibration artifact must be importable=false")
    subject = obj.get("subject", "")
    for q in obj.get("questions", []):
        cal.append((path.name, subject, q))

if len(cal) != 40:
    fail(f"expected 40 calibration questions, found {len(cal)}")

ids = [q["id"] for _, _, q in cal]
if len(ids) != len(set(ids)):
    fail("duplicate calibration question id")

answers = []
difficulty = Counter()
topic_keys = set()
correct_lengths = []
wrong_lengths = []
normalized_new = {}

for filename, subject, q in cal:
    opts = q.get("options", [])
    if len(opts) != 5:
        fail(f"{q['id']}: expected 5 options")
    if [o.get("position") for o in opts] != [1, 2, 3, 4, 5]:
        fail(f"{q['id']}: option positions must be 1..5")
    if len({normalize(o.get("body", "")) for o in opts}) != 5:
        fail(f"{q['id']}: duplicate option body")
    correct = [i for i, o in enumerate(opts) if o.get("is_correct")]
    if len(correct) != 1:
        fail(f"{q['id']}: expected exactly one correct option")
    if q.get("review_status") != "PENDENTE":
        fail(f"{q['id']}: calibration review_status must remain PENDENTE")
    if q.get("source", {}).get("source_type") != "INEDITA_APROVA_VALIDADA":
        fail(f"{q['id']}: unexpected source_type")

    answer = "ABCDE"[correct[0]]
    answers.append(answer)
    difficulty[q.get("difficulty", "")] += 1
    topic_keys.update(q.get("topic_keys", []))

    c = opts[correct[0]]["body"]
    correct_lengths.append(len(c))
    for i, option in enumerate(opts):
        if i != correct[0]:
            wrong_lengths.append(len(option["body"]))

    key = normalize(q["statement"])
    if key in normalized_new:
        fail(f"duplicate normalized statement: {normalized_new[key]} and {q['id']}")
    normalized_new[key] = q["id"]

expected_answers = Counter({"A": 8, "B": 8, "C": 8, "D": 8, "E": 8})
if Counter(answers) != expected_answers:
    fail(f"answer distribution differs from calibration target: {Counter(answers)}")

expected_difficulty = Counter({"FACIL": 12, "MEDIO": 16, "DIFICIL": 12})
if difficulty != expected_difficulty:
    fail(f"difficulty distribution differs from 30/40/30 sample: {difficulty}")

max_run = 1
run = 1
for prev, current in zip(answers, answers[1:]):
    if current == prev:
        run += 1
        max_run = max(max_run, run)
    else:
        run = 1
if max_run > 2:
    fail(f"answer key has run >2: {max_run}")

old = []
for path in MAIN:
    if not path.exists():
        fail(f"missing main manifest: {path}")
    for q in iter_manifest_questions(load(path)):
        old.append((str(path.relative_to(ROOT)), q))

for path in CHALLENGE:
    for q in iter_nested_questions(load(path)):
        old.append((str(path.relative_to(ROOT)), q))

exact = []
lexical = []
for filename, subject, q in cal:
    new_norm = normalize(q["statement"])
    new_s = tokens(q["statement"])
    new_f = tokens(question_full(q))
    best_statement = (0.0, "", "")
    best_full = (0.0, "", "")
    for old_path, oq in old:
        old_norm = normalize(oq["statement"])
        if new_norm == old_norm:
            exact.append((q["id"], old_path))
        s = jaccard(new_s, tokens(oq["statement"]))
        f = jaccard(new_f, tokens(question_full(oq)))
        if s > best_statement[0]:
            best_statement = (s, old_path, oq["statement"])
        if f > best_full[0]:
            best_full = (f, old_path, oq["statement"])
    if best_statement[0] >= JACCARD_LIMIT or best_full[0] >= JACCARD_LIMIT:
        lexical.append((q["id"], best_statement, best_full))

if exact:
    fail(f"exact normalized overlap with existing bank: {exact[:10]}")
if lexical:
    fail(f"lexical overlap >= {JACCARD_LIMIT}: {lexical[:10]}")

avg_correct = sum(correct_lengths) / len(correct_lengths)
avg_wrong = sum(wrong_lengths) / len(wrong_lengths)
length_ratio = avg_correct / avg_wrong

for _, _, q in cal:
    opts = q["options"]
    correct = next(o for o in opts if o["is_correct"])
    wrong = [o for o in opts if not o["is_correct"]]
    avg = sum(len(o["body"]) for o in wrong) / len(wrong)
    ratio = len(correct["body"]) / avg
    if ratio < 0.60 or ratio > 1.65:
        fail(f"{q['id']}: correct-option length ratio {ratio:.2f} outside calibration guard")

print("PASS")
print(f"questions={len(cal)}")
print(f"topic_keys_touched={len(topic_keys)}")
print(f"difficulty={dict(difficulty)}")
print(f"answers={dict(Counter(answers))}")
print(f"answer_sequence={''.join(answers)}")
print(f"max_same_letter_run={max_run}")
print(f"correct_avg_chars={avg_correct:.1f}")
print(f"distractor_avg_chars={avg_wrong:.1f}")
print(f"correct_to_distractor_ratio={length_ratio:.2f}")
print(f"existing_questions_compared={len(old)}")
print(f"jaccard_limit={JACCARD_LIMIT}")
