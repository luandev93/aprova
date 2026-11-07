#!/usr/bin/env python3
"""Deterministic, offline Harrison 20e staging partitions: 57 batches -> 10 sections.

Never connects to a database. Output batches stay PREPARED_QA and must only be
applied through the guarded staging importer. Does not change source batches.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

SECTIONS = ("I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X")
SOURCE_ID = re.compile(r"^(I|II|III|IV|V|VI|VII|VIII|IX|X)-([1-9][0-9]*)$")
SCHEMA = "aprova.harrison-remediation.v1"
EXCLUDED_BATCH = "BATCH_030_KEEP_SECTION_VI.json"


def partition(batches: list[tuple[str, dict]], expected: dict[str, int]) -> dict[str, list[dict]]:
    if set(expected) != set(SECTIONS):
        raise ValueError("expected section counts must cover exactly I–X")
    result: dict[str, list[dict]] = {name: [] for name in SECTIONS}
    seen: set[str] = set()
    for filename, batch in batches:
        if batch.get("schema") != SCHEMA or batch.get("status") != "PREPARED_QA":
            raise ValueError(f"{filename}: invalid schema or non-pending editorial status")
        questions = batch.get("questions")
        count = batch.get("counts", {})
        if not isinstance(questions, list) or not isinstance(count, dict) or (
            count.get("total") != len(questions) or count.get("discarded") != 0
        ):
            raise ValueError(f"{filename}: batch totals or discard count invalid")
        for question in questions:
            source_id = question.get("source_id", "")
            match = SOURCE_ID.fullmatch(source_id)
            if not match:
                raise ValueError(f"{filename}: invalid source_id {source_id!r}")
            if source_id in seen:
                raise ValueError(f"{filename}: repeated source_id {source_id}")
            if question.get("status") != "PREPARED_QA":
                raise ValueError(f"{filename}: non-pending item {source_id}")
            if len(question.get("options", [])) != 5:
                raise ValueError(f"{filename}: expected 5 alternatives for {source_id}")
            seen.add(source_id)
            result[match.group(1)].append(question)
    for section in SECTIONS:
        result[section].sort(key=lambda q: int(SOURCE_ID.fullmatch(q["source_id"]).group(2)))
        if len(result[section]) != expected[section]:
            raise ValueError(
                f"section {section}: {len(result[section])} items, expected {expected[section]}"
            )
    if len(seen) != sum(expected.values()):
        raise ValueError("corpus question count does not match expected sections")
    return result


def build(repo_root: Path, output_dir: Path) -> dict:
    source_dir = repo_root / "docs/pmpe-qom-clinica-geral-2026/harrison-final"
    profile_path = repo_root / "content/pmpe-qom-clinica-geral-2026/harrisons-20th/release-profile.json"
    profile = json.loads(profile_path.read_text(encoding="utf-8"))
    expected = profile["expected"]["sections"]
    source_paths = sorted(p for p in source_dir.glob("BATCH_*.json") if p.name != EXCLUDED_BATCH)
    if len(source_paths) != profile["expected"]["batches"]:
        raise ValueError(f"expected 57 active batches, found {len(source_paths)}")
    batches = [
        (p.name, json.loads(p.read_text(encoding="utf-8")))
        for p in source_paths
    ]
    parts = partition(batches, expected)
    if sum(map(len, parts.values())) != profile["expected"]["questions"]:
        raise ValueError("expected overall question count does not match")
    if output_dir.exists():
        raise FileExistsError(f"refusing to overwrite existing output directory: {output_dir}")
    output_dir.mkdir(parents=True)
    manifest = {
        "schema": "aprova.harrison20e.staging-section-partition.v1",
        "target": "staging_only",
        "is_published": False,
        "editorial_status": "PREPARED_QA",
        "source_batches": len(source_paths),
        "source_question_count": sum(map(len, parts.values())),
        "sections": {},
    }
    for section in SECTIONS:
        batch = {
            "schema": SCHEMA,
            "batch": f"HARRISON20E-STAGING-SECTION-{section}",
            "status": "PREPARED_QA",
            "counts": {
                "total": len(parts[section]),
                "keep_adapted": len(parts[section]),
                "discarded": 0,
            },
            "questions": parts[section],
        }
        content = (json.dumps(batch, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        filename = f"SECTION_{section}.json"
        (output_dir / filename).write_bytes(content)
        manifest["sections"][section] = {
            "file": filename,
            "count": len(parts[section]),
            "first_source_id": parts[section][0]["source_id"],
            "last_source_id": parts[section][-1]["source_id"],
            "sha256": hashlib.sha256(content).hexdigest(),
        }
    (output_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    result = build(args.root, args.output_dir)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
