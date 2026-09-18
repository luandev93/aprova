#!/usr/bin/env python3
"""Auditoria editorial de bancos de questões APROVA (schema v3).

Uso:
  python3 scripts/audit_question_bank.py content/farmaceutico-trindade-pe-2026-v3.json content

O segundo argumento é o diretório usado para comparar questões de outros cursos.
Retorna código 1 quando encontra bloqueio editorial.
"""
from __future__ import annotations

import hashlib
import json
import re
import statistics
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

LETTERS = "ABCDE"
TARGET_MIN = 0.18
TARGET_MAX = 0.22
SAME_MIN = 0.14
SAME_MAX = 0.26
MAX_STREAK = 3
LENGTH_RATIO_LIMIT = 1.80


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFKD", value.casefold())
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", " ", value).strip()


def fingerprint(question: dict) -> str:
    statement = normalize(question.get("statement", ""))
    options = sorted(normalize(o.get("body", "")) for o in question.get("options", []))
    payload = statement + "\n" + "\n".join(options)
    return hashlib.sha256(payload.encode()).hexdigest()


def iter_questions(doc: dict):
    course = doc.get("course", {}).get("slug", "")
    for subject in doc.get("subjects", []):
        for lesson in subject.get("lessons", []):
            for index, question in enumerate(lesson.get("questions", []), 1):
                yield {
                    "course": course,
                    "subject": subject.get("title", ""),
                    "lesson": lesson.get("title", ""),
                    "index": index,
                    "question": question,
                }


def correct_position(question: dict) -> int | None:
    correct = [o.get("position") for o in question.get("options", []) if o.get("is_correct")]
    return correct[0] if len(correct) == 1 and correct[0] in range(1, 6) else None


def longest_streak(values: list[int]) -> int:
    best = current = 0
    previous = None
    for value in values:
        current = current + 1 if value == previous else 1
        best = max(best, current)
        previous = value
    return best


def periodic(values: list[int]) -> bool:
    if len(values) < 12:
        return False
    for period in range(2, 6):
        matches = sum(values[i] == values[i - period] for i in range(period, len(values)))
        if matches / (len(values) - period) >= 0.80:
            return True
    return False


def length_giveaway(question: dict) -> bool:
    options = question.get("options", [])
    correct = [o for o in options if o.get("is_correct")]
    if len(options) != 5 or len(correct) != 1:
        return False
    lengths = [max(1, len(normalize(o.get("body", "")))) for o in options]
    correct_len = max(1, len(normalize(correct[0].get("body", ""))))
    wrong_median = statistics.median(
        max(1, len(normalize(o.get("body", "")))) for o in options if not o.get("is_correct")
    )
    return correct_len / wrong_median > LENGTH_RATIO_LIMIT


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def audit(target: Path, content_dir: Path) -> list[str]:
    errors: list[str] = []
    target_doc = load_json(target)
    target_rows = list(iter_questions(target_doc))
    target_course = target_doc.get("course", {}).get("slug", target.stem)

    if not target_rows:
        return ["Banco alvo não contém questões."]

    seen_target: dict[str, str] = {}
    for row in target_rows:
        q = row["question"]
        label = f'{row["subject"]} / {row["lesson"]} / questão {row["index"]}'
        pos = correct_position(q)
        if len(q.get("options", [])) != 5:
            errors.append(f"{label}: deve possuir exatamente cinco alternativas.")
        if pos is None:
            errors.append(f"{label}: deve possuir exatamente uma alternativa correta.")
        if not q.get("statement") or not q.get("explanation"):
            errors.append(f"{label}: enunciado e explicação são obrigatórios.")
        if q.get("difficulty") not in {"FACIL", "MEDIO", "DIFICIL"}:
            errors.append(f"{label}: dificuldade inválida.")
        if not q.get("topic_keys"):
            errors.append(f"{label}: topic_keys vazio.")
        fp = fingerprint(q)
        if fp in seen_target:
            errors.append(f"{label}: duplicada dentro do curso; primeira ocorrência em {seen_target[fp]}.")
        else:
            seen_target[fp] = label
        if length_giveaway(q):
            errors.append(f"{label}: alternativa correta excede {LENGTH_RATIO_LIMIT:.2f}x a mediana das incorretas.")

    other_fingerprints: dict[str, list[str]] = defaultdict(list)
    for path in sorted(content_dir.glob("*v3.json")):
        if path.resolve() == target.resolve():
            continue
        try:
            doc = load_json(path)
        except (OSError, json.JSONDecodeError):
            continue
        other_course = doc.get("course", {}).get("slug", path.stem)
        if other_course == target_course:
            continue
        for row in iter_questions(doc):
            other_fingerprints[fingerprint(row["question"])].append(
                f'{other_course} / {row["subject"]} / {row["lesson"]} / questão {row["index"]}'
            )

    for row in target_rows:
        fp = fingerprint(row["question"])
        if fp in other_fingerprints:
            label = f'{row["subject"]} / {row["lesson"]} / questão {row["index"]}'
            errors.append(f"{label}: reaproveitamento literal entre cursos: {other_fingerprints[fp][0]}.")

    by_subject: dict[str, list[int]] = defaultdict(list)
    for row in target_rows:
        pos = correct_position(row["question"])
        if pos is not None:
            by_subject[row["subject"]].append(pos)

    for subject, values in by_subject.items():
        total = len(values)
        counts = Counter(values)
        for position in range(1, 6):
            share = counts[position] / total
            if share < TARGET_MIN or share > TARGET_MAX:
                errors.append(
                    f"{subject}: alternativa {LETTERS[position - 1]} em {share:.1%}; "
                    f"faixa permitida {TARGET_MIN:.0%}–{TARGET_MAX:.0%}."
                )
        if len(values) > 1:
            same = sum(a == b for a, b in zip(values, values[1:])) / (len(values) - 1)
            if same < SAME_MIN or same > SAME_MAX:
                errors.append(
                    f"{subject}: repetição da letra anterior em {same:.1%}; "
                    f"faixa natural exigida {SAME_MIN:.0%}–{SAME_MAX:.0%}."
                )
        streak = longest_streak(values)
        if streak > MAX_STREAK:
            errors.append(f"{subject}: sequência de {streak} gabaritos iguais; máximo {MAX_STREAK}.")
        if periodic(values):
            errors.append(f"{subject}: padrão periódico de gabarito detectado.")

    return errors


def main() -> int:
    if len(sys.argv) not in {2, 3}:
        print("Uso: audit_question_bank.py ARQUIVO_V3 [DIRETORIO_CONTENT]", file=sys.stderr)
        return 2
    target = Path(sys.argv[1])
    content_dir = Path(sys.argv[2]) if len(sys.argv) == 3 else target.parent
    errors = audit(target, content_dir)
    if errors:
        print(f"FALHA EDITORIAL: {len(errors)} bloqueio(s)")
        for error in errors:
            print(f"- {error}")
        return 1
    total = sum(1 for _ in iter_questions(load_json(target)))
    print(f"APROVADO: {total} questões; sem bloqueios editoriais.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
