#!/usr/bin/env python3
"""Read-only figure-to-question audit for the APROVA Harrison 20th staging corpus.

This script never connects to the database, reads patient information, changes
student progress, or promotes the course to production.
"""
from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path

ACTIVE_BATCHES = 57
QUESTIONS = 1281
FIGURES = 119
FIGURED_QUESTIONS = 118
SUPERSEDED = "BATCH_030_KEEP_SECTION_VI.json"


def validate_links(question_ids: list[str], media_figures: list[dict], catalog: list[dict]) -> dict:
    if len(question_ids) != QUESTIONS or len(set(question_ids)) != QUESTIONS:
        raise ValueError("question corpus not exactly 1281 distinct source IDs")
    questions = set(question_ids)
    if len(media_figures) != FIGURES or len(catalog) != FIGURES:
        raise ValueError("media map or catalog does not contain 119 figures")

    image_ids: set[str] = set()
    image_pairs: set[tuple[str, str]] = set()
    counts: Counter[str] = Counter()
    for fig in media_figures:
        label = fig.get("source_label")
        source = fig.get("question_source_id")
        if not isinstance(label, str) or not label.startswith("FIGURE "):
            raise ValueError("invalid figure label")
        image_id = label[len("FIGURE "):]
        if not image_id or image_id in image_ids:
            raise ValueError(f"duplicate or invalid media ID: {image_id}")
        if source not in questions:
            raise ValueError(f"orphan figure: {image_id} -> missing question {source}")
        if fig.get("user_supplied_zip_path") != f"imagens/{image_id}.png":
            raise ValueError(f"incorrect ZIP path: {image_id}")
        if fig.get("user_supplied_png_verified") is not True:
            raise ValueError(f"unverified PNG link: {image_id}")
        if image_id != source and not image_id.startswith(source + "A") and not image_id.startswith(source + "B"):
            raise ValueError(f"figure/question ID mismatch: {image_id} -> {source}")
        counts[source] += 1
        image_ids.add(image_id)
        image_pairs.add((image_id, source))

    if len(counts) != FIGURED_QUESTIONS:
        raise ValueError(f"expected 118 distinct questions with figures, got {len(counts)}")
    if sorted(counts.values()) != [1] * 117 + [2]:
        raise ValueError("unexpected multi-figure question count")

    catalog_pairs = [(row.get("id"), row.get("source_id")) for row in catalog]
    if len(set(catalog_pairs)) != FIGURES or set(catalog_pairs) != image_pairs:
        raise ValueError("Go catalog does not exactly match the figure/media map")

    return {
        "schema": "aprova.harrison20e.figure-corpus-audit.v1",
        "status": "PASS",
        "scope": "read_only_manifest_to_question_and_go_catalog_integrity",
        "question_ids": QUESTIONS,
        "figure_assets": FIGURES,
        "linked_question_ids": FIGURED_QUESTIONS,
        "orphan_figures": 0,
        "unbound_catalog_figures": 0,
        "multi_figure_questions": [
            {"source_id": source, "figure_count": count}
            for source, count in sorted(counts.items()) if count > 1
        ],
        "database_import_performed": False,
        "student_visible": False,
        "licensed_for_distribution": False,
    }


def run(root: Path) -> dict:
    base = root / "docs/pmpe-qom-clinica-geral-2026/harrison-final"
    batches = sorted(p for p in base.glob("BATCH_*.json") if p.name != SUPERSEDED)
    if len(batches) != ACTIVE_BATCHES:
        raise ValueError(f"wrong count of active batches: {len(batches)}")
    ids = []
    for batch in batches:
        data = json.loads(batch.read_text(encoding="utf-8"))
        for item in data.get("questions", []):
            if item.get("status") != "PREPARED_QA":
                raise ValueError(f"non-pending item in {batch.name}")
            ids.append(item["source_id"])
    media = json.loads((root / "content/pmpe-qom-clinica-geral-2026/harrisons-20th/figure-media-map.json").read_text(encoding="utf-8"))
    catalog = json.loads((root / "apps/api/internal/harrisonmedia/figures.json").read_text(encoding="utf-8"))
    report = validate_links(ids, media["figures"], catalog)
    report["active_batches"] = len(batches)
    return report


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    report = run(args.root)
    content = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(content, encoding="utf-8")
    print(content)


if __name__ == "__main__":
    main()
