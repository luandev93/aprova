#!/usr/bin/env python3
"""Compare the Harrison remediation corpus with a local, read-only published-bank export.

The script never connects to a database and never modifies source questions.
The export is a one-column CSV of JSON objects produced by
scripts/harrison_export_published_questions.sql. Keep the export/report local;
do not commit question-bank exports or secrets to the repository.
"""
from __future__ import annotations

import argparse
import collections
import csv
import hashlib
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from harrison_semantic_audit import load_corpus, normalize, tokens  # noqa: E402


def read_published_export(path: Path) -> list[dict[str, Any]]:
    if not path.is_file():
        raise RuntimeError(f"published-bank export not found: {path}")
    rows: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.reader(handle)
        for line_number, cells in enumerate(reader, start=1):
            if not cells or (len(cells) == 1 and not cells[0].strip()):
                continue
            if len(cells) != 1:
                raise RuntimeError(
                    f"export row {line_number} must contain exactly one CSV field; "
                    "use harrison_export_published_questions.sql"
                )
            try:
                record = json.loads(cells[0])
            except json.JSONDecodeError as exc:
                raise RuntimeError(f"export row {line_number} is not valid JSON: {exc}") from exc
            if not isinstance(record, dict):
                raise RuntimeError(f"export row {line_number} must be a JSON object")
            question_id = str(record.get("question_id") or "").strip()
            statement = record.get("statement")
            if not question_id:
                raise RuntimeError(f"export row {line_number} has no question_id")
            if question_id in seen_ids:
                raise RuntimeError(f"published export repeats question_id {question_id!r}")
            seen_ids.add(question_id)
            if not isinstance(statement, str) or not statement.strip():
                raise RuntimeError(f"export row {line_number}/{question_id} has an empty statement")
            if not isinstance(record.get("options", []), list):
                raise RuntimeError(f"export row {line_number}/{question_id} options must be an array")
            rows.append(record)
    if not rows:
        raise RuntimeError("published export contains zero questions; refusing an empty comparison")
    return rows


def prepare_item(raw: dict[str, Any], kind: str) -> dict[str, Any]:
    options = sorted(
        raw.get("options") or [],
        key=lambda item: (int(item.get("position") or 0), str(item.get("body") or "")),
    )
    statement = str(raw.get("statement") or "")
    explanation = str(raw.get("explanation") or "")
    topic = str(raw.get("topic") or "")
    option_text = "\n".join(str(option.get("body") or "") for option in options)
    statement_options = "\n".join([statement, option_text])
    all_text = "\n".join([statement_options, explanation])
    correct_signature = tuple(
        int(option.get("position") or 0)
        for option in options
        if bool(option.get("is_correct"))
    )
    identity = str(raw.get("source_id") if kind == "harrison" else raw.get("question_id") or "")
    return {
        "kind": kind,
        "id": identity,
        "source_id": raw.get("source_id") if kind == "harrison" else None,
        "question_id": raw.get("question_id") if kind == "published" else None,
        "course_title": str(raw.get("course_title") or ""),
        "course_slug": str(raw.get("course_slug") or ""),
        "subject_title": str(raw.get("subject_title") or ""),
        "topic": topic,
        "normalized_topic": normalize(topic),
        "statement": statement,
        "explanation": explanation,
        "options": options,
        "normalized_statement": normalize(statement),
        "normalized_statement_options": normalize(statement_options),
        "normalized_full_text": normalize(all_text),
        "correct_signature": correct_signature,
        "statement_tokens": tokens(statement),
        "statement_token_set": set(tokens(statement)),
        "full_token_set": set(tokens(all_text)),
    }


def jaccard(left: set[str], right: set[str]) -> float:
    if not left and not right:
        return 1.0
    union = len(left | right)
    return len(left & right) / union if union else 0.0


def tfidf_vectors(
    harrison: list[dict[str, Any]], published: list[dict[str, Any]]
) -> tuple[list[dict[str, float]], list[dict[str, float]]]:
    all_items = harrison + published
    doc_frequency: collections.Counter[str] = collections.Counter()
    for item in all_items:
        doc_frequency.update(set(item["statement_tokens"]))
    n_docs = len(all_items)

    def vectorize(item: dict[str, Any]) -> dict[str, float]:
        counts = collections.Counter(item["statement_tokens"])
        vector: dict[str, float] = {}
        for term, count in counts.items():
            idf = math.log(1 + (n_docs + 1) / (1 + doc_frequency[term]))
            vector[term] = (1 + math.log(count)) * idf
        return vector

    return [vectorize(item) for item in harrison], [vectorize(item) for item in published]


def compare_corpora(
    harrison_raw: list[dict[str, Any]],
    published_raw: list[dict[str, Any]],
    export_sha256: str,
    max_candidates: int = 5000,
) -> dict[str, Any]:
    harrison = [prepare_item(item, "harrison") for item in harrison_raw]
    published = [prepare_item(item, "published") for item in published_raw]
    if not harrison or not published:
        raise RuntimeError("both Harrison corpus and published export must contain questions")

    h_vectors, p_vectors = tfidf_vectors(harrison, published)
    h_magnitudes = [math.sqrt(sum(value * value for value in v.values())) for v in h_vectors]
    p_magnitudes = [math.sqrt(sum(value * value for value in v.values())) for v in p_vectors]

    production_postings: dict[str, list[int]] = collections.defaultdict(list)
    topic_postings: dict[str, list[int]] = collections.defaultdict(list)
    exact_statement_postings: dict[str, list[int]] = collections.defaultdict(list)
    exact_options_postings: dict[str, list[int]] = collections.defaultdict(list)
    exact_full_postings: dict[str, list[int]] = collections.defaultdict(list)

    for j, item in enumerate(published):
        for term in p_vectors[j]:
            production_postings[term].append(j)
        if item["normalized_topic"]:
            topic_postings[item["normalized_topic"]].append(j)
        if item["normalized_statement"]:
            exact_statement_postings[item["normalized_statement"]].append(j)
        if item["normalized_statement_options"]:
            exact_options_postings[item["normalized_statement_options"]].append(j)
        if item["normalized_full_text"]:
            exact_full_postings[item["normalized_full_text"]].append(j)

    candidates: list[dict[str, Any]] = []
    exact_pairs: list[dict[str, Any]] = []
    for i, h in enumerate(harrison):
        dots: dict[int, float] = collections.defaultdict(float)
        for term, h_weight in h_vectors[i].items():
            for j in production_postings.get(term, []):
                dots[j] += h_weight * p_vectors[j].get(term, 0.0)

        possible = set(dots)
        if h["normalized_topic"]:
            possible.update(topic_postings.get(h["normalized_topic"], []))
        if h["normalized_statement"]:
            possible.update(exact_statement_postings.get(h["normalized_statement"], []))
        if h["normalized_statement_options"]:
            possible.update(exact_options_postings.get(h["normalized_statement_options"], []))
        if h["normalized_full_text"]:
            possible.update(exact_full_postings.get(h["normalized_full_text"], []))

        for j in possible:
            p = published[j]
            cosine = dots.get(j, 0.0) / (h_magnitudes[i] * p_magnitudes[j] or 1.0)
            statement_jaccard = jaccard(h["statement_token_set"], p["statement_token_set"])
            full_jaccard = jaccard(h["full_token_set"], p["full_token_set"])
            same_topic = bool(h["normalized_topic"]) and h["normalized_topic"] == p["normalized_topic"]
            exact_statement = h["normalized_statement"] == p["normalized_statement"]
            exact_statement_options = h["normalized_statement_options"] == p["normalized_statement_options"]
            exact_full_text = h["normalized_full_text"] == p["normalized_full_text"]
            answer_conflict = exact_statement_options and h["correct_signature"] != p["correct_signature"]
            score = 0.60 * cosine + 0.25 * statement_jaccard + 0.15 * full_jaccard + (0.06 if same_topic else 0.0)

            pair = {
                "harrison_source_id": h["source_id"],
                "published_question_id": p["question_id"],
                "published_course_title": p["course_title"],
                "published_course_slug": p["course_slug"],
                "published_subject_title": p["subject_title"],
                "harrison_topic": h["topic"],
                "published_topic": p["topic"],
                "same_normalized_topic": bool(same_topic),
                "cosine": round(cosine, 4),
                "statement_jaccard": round(statement_jaccard, 4),
                "full_text_jaccard": round(full_jaccard, 4),
                "score": round(score, 4),
                "exact_statement": bool(exact_statement),
                "exact_statement_plus_options": bool(exact_statement_options),
                "exact_full_text": bool(exact_full_text),
                "answer_key_conflict_despite_exact_stem_and_options": bool(answer_conflict),
                "harrison_statement": h["statement"][:260],
                "published_statement": p["statement"][:260],
            }
            if exact_statement or exact_statement_options or exact_full_text or answer_conflict:
                exact_pairs.append(pair)
            if (
                exact_statement
                or exact_statement_options
                or exact_full_text
                or cosine >= 0.20
                or statement_jaccard >= 0.18
                or full_jaccard >= 0.18
                or same_topic
            ):
                candidates.append(pair)

    candidates.sort(key=lambda pair: (-pair["score"], pair["harrison_source_id"], pair["published_question_id"]))
    exact_pairs.sort(key=lambda pair: (
        not pair["answer_key_conflict_despite_exact_stem_and_options"],
        not pair["exact_full_text"],
        not pair["exact_statement_plus_options"],
        pair["harrison_source_id"],
        pair["published_question_id"],
    ))
    exact_statement_pairs = sum(pair["exact_statement"] for pair in exact_pairs)
    exact_options_pairs = sum(pair["exact_statement_plus_options"] for pair in exact_pairs)
    exact_full_pairs = sum(pair["exact_full_text"] for pair in exact_pairs)
    answer_conflicts = sum(pair["answer_key_conflict_despite_exact_stem_and_options"] for pair in exact_pairs)
    return {
        "schema": "aprova.harrison-published-bank-comparison.v1",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "scope": "All active Harrison remediation batches cross-compared with all questions in published courses from a locally supplied read-only CSV export; inactive questions in published courses are included.",
        "method": {
            "normalization": "Unicode accent removal, lowercase, punctuation and whitespace normalization",
            "exact_checks": "statement; statement+options text; statement+options+explanation; answer-key conflict when stem/options text matches but correct option positions differ",
            "similarity": "TF-IDF cosine on statements and Jaccard token similarity on statement and statement+options+explanation",
            "candidate_thresholds": {
                "statement_cosine_gte": 0.20,
                "statement_jaccard_gte": 0.18,
                "full_text_jaccard_gte": 0.18,
                "or_same_normalized_topic": True,
            },
            "caveat": "Similarity score is not a probability and does not prove semantic duplication. Clinical/editorial adjudication is required. No question is deleted or altered.",
        },
        "summary": {
            "harrison_question_count": len(harrison),
            "published_question_count": len(published),
            "export_sha256": export_sha256,
            "exact_statement_pairs": exact_statement_pairs,
            "exact_statement_plus_options_pairs": exact_options_pairs,
            "exact_full_text_pairs": exact_full_pairs,
            "answer_key_conflict_pairs": answer_conflicts,
            "lexical_candidate_pairs": len(candidates),
            "candidate_pairs_retained": min(len(candidates), max_candidates),
            "candidate_pairs_truncated": len(candidates) > max_candidates,
        },
        "exact_pairs": exact_pairs,
        "candidate_pairs": candidates[:max_candidates],
        "top_100_pairs": candidates[:100],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--published-export", required=True, help="local one-column CSV export created by harrison_export_published_questions.sql")
    parser.add_argument("--output", required=True, help="local JSON comparison report path; do not commit exports/reports")
    parser.add_argument("--max-candidates", type=int, default=5000, help="maximum candidate pairs retained in the report (default: 5000)")
    args = parser.parse_args()
    if args.max_candidates < 1:
        parser.error("--max-candidates must be >= 1")
    export_path = Path(args.published_export)
    try:
        published = read_published_export(export_path)
        harrison, _ = load_corpus()
        report = compare_corpora(
            harrison,
            published,
            hashlib.sha256(export_path.read_bytes()).hexdigest(),
            max_candidates=args.max_candidates,
        )
        out_path = Path(args.output)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(json.dumps({
            "report": str(out_path),
            "summary": report["summary"],
            "top_20_pairs": report["top_100_pairs"][:20],
            "warning": "Export and report remain local. No database connection or write was made.",
        }, ensure_ascii=False, indent=2))
        return 0
    except Exception as exc:
        print(f"harrison published-bank comparison failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
