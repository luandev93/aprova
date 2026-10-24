#!/usr/bin/env python3
"""Reproducible, conservative near-duplicate prefilter for Harrison remediation batches.

This tool only creates candidates. It never edits source batches or approves/removes questions.
Uses Python's standard library only. Also fails closed if the dedup index's source batch or topic metadata drifts from active batch files.
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import json
import math
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
BATCH_DIR = ROOT / "docs/pmpe-qom-clinica-geral-2026/harrison-final"
INDEX_PATH = BATCH_DIR / "HARRISON_DEDUP_INDEX.json"
SKIP_FILES = {"BATCH_030_KEEP_SECTION_VI.json"}
EXPECTED_SCHEMA = "aprova.harrison-remediation.v1"
STOPWORDS = set("""
a as o os um uma uns umas de da do das dos em no na nos nas por para com sem
sob sobre entre ao aos à às e ou mas que qual quais quem como quando onde porque
portanto se seu sua seus suas é ser foi são era eram tem têm tinha ter há houve
havia paciente pacientes apresenta apresentado apresentada apresentam apresentar
inicial diagnóstico diagnostica identificar avaliar avaliação clínica clínico
clínicos quadro caso casos conduta correta melhor alternativa seguinte afirmação
afirmações opção opções qual deve devem podem pode poderia sobre para-se
""".split())
TOKEN_RE = re.compile(r"[a-z0-9]{3,}")


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFD", value or "")
    value = "".join(ch for ch in value if unicodedata.category(ch) != "Mn")
    value = value.lower()
    value = re.sub(r"[^a-z0-9\s]", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def tokens(value: str) -> list[str]:
    return [word for word in TOKEN_RE.findall(normalize(value)) if word not in STOPWORDS]


def digest(value: str) -> str:
    return hashlib.sha256(normalize(value).encode("utf-8")).hexdigest()


def load_corpus() -> tuple[list[dict[str, Any]], dict[str, int]]:
    if not INDEX_PATH.is_file():
        raise RuntimeError(f"dedup index not found: {INDEX_PATH}")
    index = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    index_entries = index.get("entries", [])
    indexed_ids = {entry["source_id"] for entry in index_entries}
    if len(indexed_ids) != len(index_entries):
        raise RuntimeError("dedup index has duplicate source IDs")
    indexed_by_id = {entry["source_id"]: entry for entry in index_entries}

    items: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    active_files = 0
    metadata_mismatches: list[str] = []
    for path in sorted(BATCH_DIR.glob("BATCH_*.json")):
        if path.name in SKIP_FILES:
            continue
        raw = json.loads(path.read_text(encoding="utf-8"))
        if raw.get("status") != "PREPARED_QA":
            continue
        if raw.get("schema") != EXPECTED_SCHEMA:
            raise RuntimeError(f"{path.name}: unexpected schema {raw.get('schema')!r}")
        questions = raw.get("questions")
        if not isinstance(questions, list) or not questions:
            raise RuntimeError(f"{path.name}: questions must be a non-empty array")
        if raw.get("counts", {}).get("total") != len(questions):
            raise RuntimeError(f"{path.name}: counts.total != questions.length")
        active_files += 1
        for q in questions:
            sid = q.get("source_id", "")
            if not sid or sid in seen_ids:
                raise RuntimeError(f"{path.name}: missing or duplicate source_id {sid!r}")
            seen_ids.add(sid)
            options = sorted(q.get("options", []), key=lambda item: item.get("position", 0))
            if len(options) != 5 or sum(bool(o.get("is_correct")) for o in options) != 1:
                raise RuntimeError(f"{path.name}/{sid}: expected five options and one correct answer")
            statement = q.get("statement", "")
            topic = q.get("topic", "")
            explanation = q.get("explanation", "")
            if not all(isinstance(v, str) and v.strip() for v in (statement, topic, explanation)):
                raise RuntimeError(f"{path.name}/{sid}: empty statement/topic/explanation")
            indexed = indexed_by_id.get(sid)
            if indexed is None:
                metadata_mismatches.append(f"{path.name}/{sid}: missing from dedup index")
            else:
                if indexed.get("batch_file") != path.name:
                    metadata_mismatches.append(
                        f"{path.name}/{sid}: batch_file index={indexed.get('batch_file')!r}, batch={path.name!r}"
                    )
                if indexed.get("topic") != topic:
                    metadata_mismatches.append(
                        f"{path.name}/{sid}: topic index={indexed.get('topic')!r}, batch={topic!r}"
                    )
            option_text = "\n".join(o.get("body", "") for o in options)
            statement_and_options = "\n".join([statement, option_text])
            all_text = "\n".join([statement_and_options, explanation])
            items.append({
                "source_id": sid,
                "topic": topic,
                "batch_file": path.name,
                "statement": statement,
                "explanation": explanation,
                "options": options,
                "normalized_topic": normalize(topic),
                "statement_norm": normalize(statement),
                "statement_options_norm": normalize(statement_and_options),
                "full_norm": normalize(all_text),
                "statement_tokens": tokens(statement),
                "full_tokens": tokens(all_text),
            })

    if metadata_mismatches:
        examples = "\\n".join(metadata_mismatches[:30])
        raise RuntimeError(
            f"active batch/index metadata mismatch: {len(metadata_mismatches)} finding(s); "
            f"examples:\\n{examples}"
        )

    if seen_ids != indexed_ids:
        missing = sorted(indexed_ids - seen_ids)[:10]
        unexpected = sorted(seen_ids - indexed_ids)[:10]
        raise RuntimeError(
            f"active batch/index mismatch: batches={len(items)}, index={len(indexed_ids)}, "
            f"missing_examples={missing}, unexpected_examples={unexpected}"
        )
    return items, {"active_files": active_files, "question_count": len(items)}


def duplicate_groups(items: list[dict[str, Any]], key: str) -> list[dict[str, Any]]:
    groups: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for item in items:
        value = item[key]
        if value:
            groups[digest(value)].append(item)
    out = []
    for hash_value, group in groups.items():
        if len(group) > 1:
            out.append({
                "sha256_normalized": hash_value,
                "source_ids": [q["source_id"] for q in group],
                "batch_files": [q["batch_file"] for q in group],
            })
    return sorted(out, key=lambda group: (-len(group["source_ids"]), group["source_ids"]))


def set_jaccard(left: set[str], right: set[str]) -> float:
    if not left and not right:
        return 1.0
    union = len(left | right)
    return len(left & right) / union if union else 0.0


def run_audit(items: list[dict[str, Any]], inventory: dict[str, int]) -> dict[str, Any]:
    n_items = len(items)
    df: collections.Counter[str] = collections.Counter()
    for item in items:
        df.update(set(item["statement_tokens"]))

    vectors: list[dict[str, Any]] = []
    postings: dict[str, list[int]] = collections.defaultdict(list)
    for i, item in enumerate(items):
        counts = collections.Counter(item["statement_tokens"])
        vector: dict[str, float] = {}
        for term, count in counts.items():
            idf = math.log(1 + (n_items + 1) / (1 + df[term]))
            vector[term] = (1 + math.log(count)) * idf
        magnitude = math.sqrt(sum(value * value for value in vector.values()))
        vectors.append({
            "item": item,
            "vector": vector,
            "magnitude": magnitude,
            "statement_set": set(item["statement_tokens"]),
            "full_set": set(item["full_tokens"]),
        })
        for term in vector:
            postings[term].append(i)

    candidates: list[dict[str, Any]] = []
    for i, left in enumerate(vectors):
        dots: dict[int, float] = collections.defaultdict(float)
        for term, weight in left["vector"].items():
            for j in postings[term]:
                if j > i:
                    dots[j] += weight * vectors[j]["vector"][term]
        same_topic_indices = {
            j for j, other in enumerate(vectors)
            if j > i
            and left["item"]["normalized_topic"]
            and left["item"]["normalized_topic"] == other["item"]["normalized_topic"]
        }
        candidate_indices = set(dots) | same_topic_indices
        for j in candidate_indices:
            dot = dots.get(j, 0.0)
            right = vectors[j]
            cosine = dot / (left["magnitude"] * right["magnitude"] or 1)
            statement_jaccard = set_jaccard(left["statement_set"], right["statement_set"])
            full_jaccard = set_jaccard(left["full_set"], right["full_set"])
            same_topic = bool(left["item"]["normalized_topic"]) and (
                left["item"]["normalized_topic"] == right["item"]["normalized_topic"]
            )
            if not (
                cosine >= 0.20 or statement_jaccard >= 0.18
                or full_jaccard >= 0.18 or same_topic
            ):
                continue
            score = 0.60 * cosine + 0.25 * statement_jaccard + 0.15 * full_jaccard
            if same_topic:
                score += 0.06
            a, b = left["item"], right["item"]
            candidates.append({
                "a": a["source_id"],
                "b": b["source_id"],
                "topic_a": a["topic"],
                "topic_b": b["topic"],
                "same_topic": same_topic,
                "cosine": round(cosine, 4),
                "statement_jaccard": round(statement_jaccard, 4),
                "full_text_jaccard": round(full_jaccard, 4),
                "score": round(score, 4),
                "batch_a": a["batch_file"],
                "batch_b": b["batch_file"],
                "statement_a": a["statement"][:240],
                "statement_b": b["statement"][:240],
            })
    candidates.sort(key=lambda pair: (-pair["score"], pair["a"], pair["b"]))

    topic_groups: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for item in items:
        if item["normalized_topic"]:
            topic_groups[item["normalized_topic"]].append(item)
    repeated_topics = []
    for topic, group in topic_groups.items():
        if len(group) > 1:
            repeated_topics.append({
                "topic_normalized": topic,
                "topic_display": group[0]["topic"],
                "count": len(group),
                "source_ids": sorted(q["source_id"] for q in group),
                "batch_files": sorted(set(q["batch_file"] for q in group)),
            })
    repeated_topics.sort(key=lambda group: (-group["count"], group["topic_normalized"]))

    exact_statement = duplicate_groups(items, "statement_norm")
    exact_statement_options = duplicate_groups(items, "statement_options_norm")
    exact_full = duplicate_groups(items, "full_norm")
    return {
        "schema": "aprova.harrison-semantic-audit.v1",
        "scope": "all active PREPARED_QA Harrison remediation batches; superseded VI aggregate excluded",
        "method": {
            "tokenizer": "normalized alphanumeric tokens >= 3 characters; common function words removed",
            "similarity": "TF-IDF cosine over statements; Jaccard over statement and statement+options+explanation",
            "candidate_thresholds": {
                "statement_cosine_gte": 0.20,
                "statement_jaccard_gte": 0.18,
                "full_text_jaccard_gte": 0.18,
                "or_same_normalized_topic": True,
            },
            "score": "0.60*cosine + 0.25*statement_jaccard + 0.15*full_text_jaccard + 0.06 if topic matches",
            "caveat": "Candidate score is not a probability and does not establish a duplicate; clinical/editorial adjudication is required.",
        },
        "summary": {
            **inventory,
            "exact_statement_duplicate_groups": len(exact_statement),
            "exact_statement_plus_options_duplicate_groups": len(exact_statement_options),
            "exact_full_text_duplicate_groups": len(exact_full),
            "repeated_topic_groups": len(repeated_topics),
            "questions_in_repeated_topic_groups": sum(group["count"] for group in repeated_topics),
            "possible_pairs_within_repeated_topic_groups": sum(group["count"] * (group["count"] - 1) // 2 for group in repeated_topics),
            "lexical_candidate_pairs": len(candidates),
        },
        "exact_statement_duplicate_groups": exact_statement,
        "exact_statement_plus_options_duplicate_groups": exact_statement_options,
        "exact_statement_plus_options_explanation_duplicate_groups": exact_full,
        "repeated_topic_groups": repeated_topics,
        "candidate_pairs": candidates,
        "top_100_pairs": candidates[:100],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, help="JSON report output path (written outside the repository by CI)")
    args = parser.parse_args()
    try:
        items, inventory = load_corpus()
        report = run_audit(items, inventory)
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        summary = report["summary"]
        print(json.dumps({
            "report": str(output),
            "summary": summary,
            "top_20_pairs": report["top_100_pairs"][:20],
        }, ensure_ascii=False, indent=2))
        return 0
    except Exception as exc:  # fail closed on inventory/schema inconsistencies
        print(f"harrison semantic audit failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
