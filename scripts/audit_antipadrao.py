#!/usr/bin/env python3
"""Auditoria antivício e antipadrão de bancos APROVA (schema v3).

Implementa as travas V1–V11 e P1–P6/P8 de docs/medico-plantonista-exu-2026-plano.md §6.

Uso:
  python3 scripts/audit_antipadrao.py MANIFESTO_V3 [--content-dir content]
      [--authoring-dir DIR] [--json SAIDA]

Retorna 1 quando há ao menos um BLOQUEIO. Travas estatísticas só bloqueiam a
partir de MIN_STAT_N questões no escopo; abaixo disso viram AVISO.
"""
from __future__ import annotations

import argparse
import json
import re
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from audit_question_bank import (  # noqa: E402
    correct_position,
    load_json,
    longest_streak,
    normalize,
    periodic,
)

LETTERS = "ABCDE"
MIN_STAT_N = 50
BLOCK, WARN = "BLOQUEIO", "AVISO"

LETTER_SHARE = (0.18, 0.22)
ADJACENT_REPEAT = (0.14, 0.26)
MAX_STREAK = 3
MAX_PERFECT_BLOCKS = 0.15
MAX_LAG_COINCIDENCE = 0.30
MIN_TRANSITION_TYPES = 20
MAX_LONGEST_SHARE = 0.28
MAX_SHORTEST_SHARE = 0.28
MAX_ITEM_LENGTH_RATIO = 1.5
MIN_ABSOLUTE_RATIO = 0.60
MAX_HEDGE_RATIO = 1.6
MAX_ECHO_SHARE = 0.30
MAX_MIDDLE_NUMERIC_SHARE = 0.40
CHI2_CRITICAL_DF4 = 9.488
MAX_MULTI_ITEM_PREDICTOR = 0.35
MAX_MULTI_ITEM_ASCENDING = 0.50
MAX_OPPOSITE_PAIR_SHARE = 0.15
MIN_STATEMENT_CHARS = 120
MAX_OPENING_SHARE = 0.02
MAX_EXPLANATION_OPENING_SHARE = 0.03
NEAR_DUP_JACCARD = 0.80
SHINGLE = 5
MAX_DISTRACTOR_REUSE = 2
MAX_SCENARIO_REUSE = 2
LESSON_COPY_WORDS = 12
CALIBRATION = {"mean_min": 450, "over300_min": 0.60, "multi_min": 0.18, "multi_max": 0.28, "incorrect_max": 0.05}
COURSE_CALIBRATION = {
    # Três cadernos médicos IGEDUC medidos no plano §5.2 mostram perfil bimodal:
    # Altos/Jati longos e Salgueiro curto. Mantém 450 como padrão global e
    # aplica 400 somente ao curso Médico Plantonista Exu.
    "medico-plantonista-exu-pe-2026": {"mean_min": 400},
}

BANNED_OPTIONS = re.compile(r"\b(todas as (alternativas|anteriores|afirmativas acima)|nenhuma das (alternativas|anteriores))\b")
LETTER_REFERENCE = re.compile(r"\b(?i:alternativa|op[çc][ãa]o|letra|item)\s+\(?[A-E](?![\wÀ-ú])")
CRUTCHES = [
    "e fundamental", "vale ressaltar", "nesse contexto", "neste contexto", "desempenha papel crucial",
    "desempenha um papel crucial", "de forma holistica", "abordagem multifacetada", "e importante destacar",
    "e importante ressaltar", "cabe destacar", "vale destacar", "no cenario atual",
]
HONORIFIC_NAME = re.compile(r"\b(Sr|Sra|Srta|Dona|Seu|Dr|Dra)\.?\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+")
ABSOLUTES = re.compile(r"\b(sempre|nunca|jamais|exclusivamente|somente|unicamente|obrigatoriamente|em qualquer (caso|hipotese|situacao)|em nenhum(a)? (caso|hipotese|situacao))\b")
HEDGES = re.compile(r"\b(em regra|geralmente|normalmente|frequentemente|preferencialmente|pode|podem|habitualmente|usualmente)\b")
ASKS_INCORRECT = re.compile(r"\b(incorreta|errada|exceto|nao e correto|falsa)\b")
ROMAN = re.compile(r"\b(IV|V|I{1,3})\b")
ROMAN_VALUE = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5}
LEADING_NUMBER = re.compile(r"^\s*[-+]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|^\s*[-+]?\d+(?:[.,]\d+)?")
ANTONYMS = [
    ("aumenta", "diminui"), ("aumento", "reducao"), ("elevacao", "reducao"), ("maior", "menor"),
    ("acima", "abaixo"), ("permitido", "proibido"), ("permitida", "proibida"),
    ("obrigatorio", "facultativo"), ("obrigatoria", "facultativa"), ("positivo", "negativo"),
    ("presente", "ausente"), ("indicado", "contraindicado"), ("indicada", "contraindicada"),
]
STOPWORDS = set(
    "para pela pelo pelos pelas como mais menos sobre entre quando onde cada essa esse esta este "
    "isso aquele aquela seus suas deve devem pode podem sendo sera caso considerando assinale "
    "alternativa correta incorreta acordo conforme segundo qual quais cujo cuja paciente".split()
)


class Findings:
    def __init__(self) -> None:
        self.items: list[dict] = []

    def add(self, level: str, code: str, scope: str, message: str) -> None:
        self.items.append({"level": level, "code": code, "scope": scope, "message": message})

    def stat(self, n: int, code: str, scope: str, message: str) -> None:
        self.add(BLOCK if n >= MIN_STAT_N else WARN, code, scope, message)

    @property
    def blocks(self) -> list[dict]:
        return [f for f in self.items if f["level"] == BLOCK]


def words(text: str) -> list[str]:
    return normalize(text).split()


def is_multi_item(question: dict) -> bool:
    statement = question.get("statement", "")
    return bool(re.search(r"(^|\n)\s*I[.)]\s", statement) and re.search(r"(^|\n)\s*II[.)]\s", statement))


def asks_incorrect(question: dict) -> bool:
    return bool(ASKS_INCORRECT.search(normalize(question.get("statement", ""))))


def ordered_options(question: dict) -> list[dict]:
    return sorted(question.get("options", []), key=lambda o: o.get("position", 0))


def letter_sequence_metrics(values: list[int]) -> dict:
    n = len(values)
    counts = Counter(values)
    adjacent = sum(a == b for a, b in zip(values, values[1:])) / (n - 1) if n > 1 else 0.0
    blocks = [values[i:i + 5] for i in range(0, n - n % 5, 5)]
    perfect = sum(1 for b in blocks if sorted(b) == [1, 2, 3, 4, 5]) / len(blocks) if blocks else 0.0
    lags = {}
    for d in range(2, 9):
        if n > d:
            lags[d] = sum(values[i] == values[i - d] for i in range(d, n)) / (n - d)
    transitions = len({(a, b) for a, b in zip(values, values[1:])})
    return {
        "n": n,
        "share": {LETTERS[p - 1]: counts[p] / n for p in range(1, 6)} if n else {},
        "adjacent": adjacent,
        "streak": longest_streak(values),
        "periodic": periodic(values),
        "perfect_blocks": perfect,
        "max_lag": max(lags.values()) if lags else 0.0,
        "transitions": transitions,
    }


def extreme_length_position(question: dict, longest: bool) -> bool:
    options = ordered_options(question)
    lengths = [len(normalize(o["body"])) for o in options]
    target = max(lengths) if longest else min(lengths)
    if lengths.count(target) != 1:
        return False
    return options[lengths.index(target)].get("is_correct", False)


def item_length_ratio(question: dict) -> float:
    options = question["options"]
    correct = next(len(normalize(o["body"])) for o in options if o.get("is_correct"))
    wrong = [max(1, len(normalize(o["body"]))) for o in options if not o.get("is_correct")]
    return correct / statistics.mean(wrong)


def content_tokens(text: str) -> set[str]:
    return {w for w in words(text) if len(w) >= 4 and w not in STOPWORDS}


def echo_is_correct(question: dict) -> bool:
    stem = content_tokens(question["statement"])
    if not stem:
        return False
    options = ordered_options(question)
    overlaps = [len(stem & content_tokens(o["body"])) / max(1, len(content_tokens(o["body"]))) for o in options]
    best = max(overlaps)
    if best == 0 or overlaps.count(best) != 1:
        return False
    return options[overlaps.index(best)].get("is_correct", False)


def parse_number(body: str) -> float | None:
    match = LEADING_NUMBER.match(body)
    if not match:
        return None
    raw = match.group(0).strip()
    if re.fullmatch(r"[-+]?\d{1,3}(?:\.\d{3})+(?:,\d+)?", raw):
        raw = raw.replace(".", "")
    return float(raw.replace(",", "."))


def numeric_rank(question: dict) -> int | None:
    options = ordered_options(question)
    values = [parse_number(o["body"]) for o in options]
    if any(v is None for v in values) or len(set(values)) != 5:
        return None
    correct = next(v for v, o in zip(values, options) if o.get("is_correct"))
    return sorted(values).index(correct) + 1


COMBINATION_WORDS = {"i", "ii", "iii", "iv", "v", "e", "apenas", "somente", "todas", "as", "afirmativas", "itens"}


def is_combination(body: str) -> bool:
    tokens = words(body)
    return bool(tokens) and set(tokens) <= COMBINATION_WORDS


def roman_set(body: str) -> tuple[int, ...]:
    return tuple(sorted({ROMAN_VALUE[m] for m in ROMAN.findall(body)}))


def multi_item_signals(question: dict) -> tuple[bool | None, bool]:
    options = ordered_options(question)
    sets = [roman_set(o["body"]) for o in options]
    if not all(sets):
        return None, False
    freq = Counter(n for s in sets for n in s)
    scores = [sum(freq[n] for n in s) for s in sets]
    best = max(scores)
    predicted = scores.index(best) if scores.count(best) == 1 else None
    hit = None if predicted is None else options[predicted].get("is_correct", False)
    ascending = sets == sorted(sets) or sets == sorted(sets, key=lambda s: (len(s), s))
    return hit, ascending


def canonical_polarity(body: str) -> str:
    tokens = [t for t in words(body) if t != "nao"]
    mapping = {}
    for i, (a, b) in enumerate(ANTONYMS):
        mapping[a] = mapping[b] = f"<ant{i}>"
    return " ".join(mapping.get(t, t) for t in tokens)


def has_opposite_pair(question: dict) -> bool:
    bodies = [o["body"] for o in question["options"]]
    seen: dict[str, str] = {}
    for body in bodies:
        key = canonical_polarity(body)
        norm = normalize(body)
        if key in seen and seen[key] != norm:
            return True
        seen.setdefault(key, norm)
    return False


def shingles(text: str) -> set[str]:
    tokens = words(text)
    if len(tokens) < SHINGLE:
        return {" ".join(tokens)} if tokens else set()
    return {" ".join(tokens[i:i + SHINGLE]) for i in range(len(tokens) - SHINGLE + 1)}


def collect(doc: dict, course: str) -> list[dict]:
    rows = []
    for subject in doc.get("subjects", []):
        for lesson in subject.get("lessons", []):
            for index, question in enumerate(lesson.get("questions", []), 1):
                rows.append({
                    "course": course,
                    "subject": subject.get("title", ""),
                    "lesson": lesson.get("title", ""),
                    "lesson_text": lesson.get("content_markdown", ""),
                    "label": f'{subject.get("title", "")} / {lesson.get("title", "")} / questão {index}',
                    "question": question,
                })
    return rows


def check_items(rows: list[dict], f: Findings) -> list[dict]:
    valid = []
    for row in rows:
        q, label = row["question"], row["label"]
        options = q.get("options", [])
        if len(options) != 5 or correct_position(q) is None:
            f.add(BLOCK, "ESTRUTURA", label, "precisa de 5 alternativas e exatamente uma correta.")
            continue
        valid.append(row)
        statement = q.get("statement", "")
        texts = [statement, q.get("explanation", "")] + [o["body"] for o in options]
        if len(statement) < MIN_STATEMENT_CHARS:
            f.add(BLOCK, "CALIBRACAO", label, f"enunciado com {len(statement)} caracteres (mínimo {MIN_STATEMENT_CHARS}).")
        if not is_multi_item(q):
            ratio = item_length_ratio(q)
            if ratio > MAX_ITEM_LENGTH_RATIO:
                f.add(BLOCK, "V2", label, f"correta com {ratio:.2f}× o comprimento médio das erradas (máx. {MAX_ITEM_LENGTH_RATIO}).")
        if any(BANNED_OPTIONS.search(normalize(o["body"])) for o in options):
            f.add(BLOCK, "V10", label, "alternativa do tipo 'todas/nenhuma das anteriores'.")
        if any(LETTER_REFERENCE.search(t) for t in texts[1:]):
            f.add(BLOCK, "V11", label, "texto cita letra de alternativa; a posição é atribuída depois da redação.")
        crutch = sorted({c for t in texts for c in CRUTCHES if re.search(rf"\b{c}\b", normalize(t))})
        if crutch:
            f.add(BLOCK, "P2", label, f"frase-muleta: {', '.join(crutch)}.")
        if statement.count("—") > 1:
            f.add(WARN, "P2", label, f"{statement.count('—')} travessões no enunciado.")
        if any(HONORIFIC_NAME.search(t) for t in texts):
            f.add(BLOCK, "P3", label, "nome próprio de paciente; use descrição (ex.: 'homem de 58 anos').")
    return valid


def check_sequences(rows: list[dict], f: Findings) -> None:
    by_subject: dict[str, list[int]] = defaultdict(list)
    for row in rows:
        by_subject[row["subject"]].append(correct_position(row["question"]))
    for subject, values in by_subject.items():
        m = letter_sequence_metrics(values)
        n = m["n"]
        for letter, share in m["share"].items():
            if not LETTER_SHARE[0] <= share <= LETTER_SHARE[1]:
                f.stat(n, "V1", subject, f"letra {letter} em {share:.1%} (faixa {LETTER_SHARE[0]:.0%}–{LETTER_SHARE[1]:.0%}).")
        if n > 1 and not ADJACENT_REPEAT[0] <= m["adjacent"] <= ADJACENT_REPEAT[1]:
            f.stat(n, "V1", subject, f"repetição da letra anterior em {m['adjacent']:.1%} (faixa 14%–26%).")
        if m["streak"] > MAX_STREAK:
            f.add(BLOCK, "V1", subject, f"sequência de {m['streak']} gabaritos iguais (máx. {MAX_STREAK}).")
        if m["periodic"]:
            f.add(BLOCK, "V1", subject, "padrão periódico de gabarito.")
        if m["perfect_blocks"] > MAX_PERFECT_BLOCKS:
            f.stat(n, "V1", subject, f"{m['perfect_blocks']:.1%} dos blocos de 5 contêm exatamente A–E (máx. 15%).")
        if m["max_lag"] > MAX_LAG_COINCIDENCE:
            f.stat(n, "V1", subject, f"coincidência por defasagem de {m['max_lag']:.1%} (máx. 30%).")
        if n >= 100 and m["transitions"] < MIN_TRANSITION_TYPES:
            f.add(BLOCK, "V1", subject, f"{m['transitions']} de 25 tipos de transição entre letras (mín. {MIN_TRANSITION_TYPES}).")


def check_cues(rows: list[dict], f: Findings) -> None:
    by_subject: dict[str, list[dict]] = defaultdict(list)
    for row in rows:
        if not is_multi_item(row["question"]):
            by_subject[row["subject"]].append(row["question"])
    for subject, questions in by_subject.items():
        n = len(questions)
        if not n:
            continue
        longest = sum(extreme_length_position(q, True) for q in questions) / n
        shortest = sum(extreme_length_position(q, False) for q in questions) / n
        echo = sum(echo_is_correct(q) for q in questions) / n
        if longest > MAX_LONGEST_SHARE:
            f.stat(n, "V2", subject, f"correta é a mais longa em {longest:.1%} (máx. {MAX_LONGEST_SHARE:.0%}; acaso 20%).")
        if shortest > MAX_SHORTEST_SHARE:
            f.stat(n, "V3", subject, f"correta é a mais curta em {shortest:.1%} (máx. {MAX_SHORTEST_SHARE:.0%}).")
        if echo > MAX_ECHO_SHARE:
            f.stat(n, "V6", subject, f"correta é a que mais repete o enunciado em {echo:.1%} (máx. {MAX_ECHO_SHARE:.0%}).")
        correct = [normalize(o["body"]) for q in questions for o in q["options"] if o.get("is_correct")]
        wrong = [normalize(o["body"]) for q in questions for o in q["options"] if not o.get("is_correct")]
        abs_c = sum(bool(ABSOLUTES.search(t)) for t in correct) / len(correct)
        abs_w = sum(bool(ABSOLUTES.search(t)) for t in wrong) / len(wrong)
        if abs_w >= 0.05 and abs_c < MIN_ABSOLUTE_RATIO * abs_w:
            f.stat(n, "V4", subject, f"termos absolutos em {abs_c:.1%} das corretas e {abs_w:.1%} das erradas.")
        hed_c = sum(bool(HEDGES.search(t)) for t in correct) / len(correct)
        hed_w = sum(bool(HEDGES.search(t)) for t in wrong) / len(wrong)
        if hed_c >= 0.05 and hed_c > MAX_HEDGE_RATIO * max(hed_w, 0.01):
            f.stat(n, "V5", subject, f"ressalvas em {hed_c:.1%} das corretas e {hed_w:.1%} das erradas.")
        opposite = sum(has_opposite_pair(q) for q in questions) / n
        if opposite > MAX_OPPOSITE_PAIR_SHARE:
            f.stat(n, "V9", subject, f"{opposite:.1%} das questões com par de alternativas opostas (máx. 15%).")


def check_numeric_and_multi(rows: list[dict], f: Findings) -> None:
    ranks = [r for r in (numeric_rank(row["question"]) for row in rows) if r is not None]
    if len(ranks) >= 10:
        counts = Counter(ranks)
        middle = counts[3] / len(ranks)
        if middle > MAX_MIDDLE_NUMERIC_SHARE:
            f.add(BLOCK, "V7", "banco", f"correta é o valor do meio em {middle:.1%} das questões numéricas.")
        expected = len(ranks) / 5
        chi2 = sum((counts[r] - expected) ** 2 / expected for r in range(1, 6))
        if len(ranks) >= 15 and chi2 > CHI2_CRITICAL_DF4:
            f.add(BLOCK, "V7", "banco", f"posição ordinal da correta não uniforme (χ²={chi2:.1f} > {CHI2_CRITICAL_DF4}).")
    signals = [multi_item_signals(row["question"]) for row in rows if is_multi_item(row["question"])]
    hits = [h for h, _ in signals if h is not None]
    if len(signals) >= 10:
        accuracy = sum(hits) / len(signals)
        if accuracy > MAX_MULTI_ITEM_PREDICTOR:
            f.add(BLOCK, "V8", "banco", f"o item romano mais frequente prevê o gabarito em {accuracy:.1%} das multi-item.")
        ascending = sum(a for _, a in signals) / len(signals)
        if ascending > MAX_MULTI_ITEM_ASCENDING:
            f.add(BLOCK, "V8", "banco", f"combinações em ordem crescente em {ascending:.1%} das multi-item.")


def calibration_for(rows: list[dict]) -> dict:
    calibration = dict(CALIBRATION)
    if rows:
        calibration.update(COURSE_CALIBRATION.get(rows[0].get("course", ""), {}))
    return calibration


def check_calibration(rows: list[dict], f: Findings) -> dict:
    calibration = calibration_for(rows)
    questions = [row["question"] for row in rows]
    n = len(questions)
    lengths = [len(q["statement"]) for q in questions]
    metrics = {
        "n": n,
        "statement_mean": statistics.mean(lengths),
        "over300": sum(x > 300 for x in lengths) / n,
        "multi_item": sum(is_multi_item(q) for q in questions) / n,
        "asks_incorrect": sum(asks_incorrect(q) for q in questions) / n,
        "difficulty": dict(Counter(q.get("difficulty") for q in questions)),
    }
    level = BLOCK if n >= 100 else WARN
    if metrics["statement_mean"] < calibration["mean_min"]:
        f.add(level, "CALIBRACAO", "banco", f"enunciado médio de {metrics['statement_mean']:.0f} caracteres (mín. {calibration['mean_min']:.0f}).")
    if metrics["over300"] < calibration["over300_min"]:
        f.add(level, "CALIBRACAO", "banco", f"{metrics['over300']:.1%} dos enunciados acima de 300 caracteres (mín. 60%).")
    if not calibration["multi_min"] <= metrics["multi_item"] <= calibration["multi_max"]:
        f.add(level, "CALIBRACAO", "banco", f"multi-item em {metrics['multi_item']:.1%} (faixa 18%–28%).")
    if metrics["asks_incorrect"] > calibration["incorrect_max"]:
        f.add(level, "CALIBRACAO", "banco", f"pede a incorreta em {metrics['asks_incorrect']:.1%} (máx. 5%).")
    return metrics


def check_templates(rows: list[dict], f: Findings) -> None:
    n = len(rows)
    for field, size, share, code in (("statement", 6, MAX_OPENING_SHARE, "P1"), ("explanation", 8, MAX_EXPLANATION_OPENING_SHARE, "P6")):
        openings = Counter(" ".join(words(row["question"].get(field, ""))[:size]) for row in rows)
        limit = max(2 if code == "P1" else 3, share * n)
        for opening, count in openings.items():
            if opening and count > limit:
                f.stat(n, code, "banco", f"{count} textos de {field} abrem com '{opening}' (limite {limit:.0f}).")
    distractors = Counter(
        normalize(o["body"]) for row in rows for o in row["question"]["options"]
        if not o.get("is_correct") and not is_combination(o["body"])
    )
    for body, count in distractors.items():
        if count > MAX_DISTRACTOR_REUSE:
            f.add(BLOCK, "P5", "banco", f"distrator repetido {count}×: '{body[:80]}'.")
    for row in rows:
        lesson = " ".join(words(row["lesson_text"]))
        correct = next(o["body"] for o in row["question"]["options"] if o.get("is_correct"))
        tokens = words(correct)
        for i in range(len(tokens) - LESSON_COPY_WORDS + 1):
            if " ".join(tokens[i:i + LESSON_COPY_WORDS]) in lesson:
                f.add(WARN, "P8", row["label"], f"correta copia {LESSON_COPY_WORDS}+ palavras seguidas da aula.")
                break


def check_near_duplicates(rows: list[dict], others: list[dict], f: Findings) -> None:
    corpus = rows + others
    sets = [shingles(row["question"].get("statement", "")) for row in corpus]
    df = Counter(s for sh in sets for s in sh)
    rare_cut = max(50, len(corpus) // 50)
    index: dict[str, list[int]] = defaultdict(list)
    for i, sh in enumerate(sets):
        for s in sh:
            if df[s] <= rare_cut:
                index[s].append(i)
    for i in range(len(rows)):
        candidates = Counter(j for s in sets[i] if df[s] <= rare_cut for j in index[s] if j != i)
        for j in candidates:
            if j < i:
                continue
            a, b = sets[i], sets[j]
            jaccard = len(a & b) / len(a | b) if a | b else 0.0
            if jaccard >= NEAR_DUP_JACCARD:
                other = corpus[j]
                where = other["label"] if j < len(rows) else f'{other["course"]} / {other["label"]}'
                f.add(BLOCK, "P4", rows[i]["label"], f"quase-duplicata (Jaccard {jaccard:.2f}) de {where}.")


def check_scenarios(authoring_dir: Path, f: Findings) -> None:
    tuples: Counter = Counter()
    for path in sorted(authoring_dir.glob("*.json")):
        for q in load_json(path).get("questions", []):
            scenario = q.get("scenario")
            if scenario:
                tuples[(scenario.get("age"), normalize(str(scenario.get("sex", ""))), normalize(str(scenario.get("complaint", ""))))] += 1
    for key, count in tuples.items():
        if count > MAX_SCENARIO_REUSE:
            f.add(BLOCK, "P3", "banco", f"cenário (idade, sexo, queixa) {key} repetido {count}×.")


def load_others(content_dir: Path, target: Path, course: str) -> list[dict]:
    others = []
    for path in sorted(content_dir.glob("*v3.json")):
        if path.resolve() == target.resolve():
            continue
        try:
            doc = load_json(path)
        except (OSError, json.JSONDecodeError):
            continue
        slug = doc.get("course", {}).get("slug", path.stem)
        if slug != course:
            others.extend(collect(doc, slug))
    return others


def audit(target: Path, content_dir: Path | None, authoring_dir: Path | None) -> tuple[Findings, dict]:
    f = Findings()
    doc = load_json(target)
    course = doc.get("course", {}).get("slug", target.stem)
    rows = check_items(collect(doc, course), f)
    if not rows:
        f.add(BLOCK, "ESTRUTURA", "banco", "nenhuma questão válida.")
        return f, {}
    check_sequences(rows, f)
    check_cues(rows, f)
    check_numeric_and_multi(rows, f)
    metrics = check_calibration(rows, f)
    check_templates(rows, f)
    others = load_others(content_dir, target, course) if content_dir else []
    check_near_duplicates(rows, others, f)
    if authoring_dir:
        check_scenarios(authoring_dir, f)
    metrics["compared_against"] = len(others)
    return f, metrics


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--content-dir", type=Path)
    parser.add_argument("--authoring-dir", type=Path)
    parser.add_argument("--json", type=Path)
    args = parser.parse_args()
    findings, metrics = audit(args.manifest, args.content_dir, args.authoring_dir)
    if args.json:
        args.json.write_text(json.dumps({"metrics": metrics, "findings": findings.items}, ensure_ascii=False, indent=2) + "\n")
    by_code = Counter((i["level"], i["code"]) for i in findings.items)
    print(json.dumps(metrics, ensure_ascii=False))
    for (level, code), count in sorted(by_code.items()):
        print(f"{level:8} {code:10} {count}")
    for item in findings.items[:200]:
        print(f"- [{item['level']}] {item['code']} {item['scope']}: {item['message']}")
    if len(findings.items) > 200:
        print(f"... {len(findings.items) - 200} achados omitidos (use --json).")
    blocks = len(findings.blocks)
    print(f"{'FALHA' if blocks else 'APROVADO'}: {blocks} bloqueio(s), {len(findings.items) - blocks} aviso(s).")
    return 1 if blocks else 0


if __name__ == "__main__":
    sys.exit(main())
