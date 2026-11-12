#!/usr/bin/env python3
"""Triage figure-caption association conservatively in original Harrison ZIPs.

Metadata only: figure labels, image filenames, source lines and pattern status.
Never writes to source ZIPs, rewrites original Markdown, or sends text/images.
A syntactic link does NOT mean semantic/medical correctness.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
import re
import zipfile

FIGURE = re.compile(r"^!\[([^\]]+)\]\((imagens_parte_\d{2}/[^)]+\.png)\)\s*$", re.I)
CAPTION = re.compile(r"^\*\*(FIGURA\s+\d+[-–]\d+)(?:\*\*|\s|\.)", re.I)
PART = re.compile(r"Parte_\d{2}\.md$")
STABLE = {"adjacent_verified", "adjacent_duplicated_label", "distant_verified"}


def label_key(label: str) -> str:
    return " ".join(label.upper().split())


def paragraph_complete(lines: list[str], start: int) -> bool:
    length = 0
    for index in range(start, min(start + 25, len(lines))):
        line = lines[index].strip()
        if not line:
            return True
        if index > start and (
            line.startswith("![") or line.startswith("## ") or
            line.startswith("|") or line == "---"
        ):
            return False
        length += len(line)
        if length > 2400:
            return False
    return False


def scan_markdown(source: str, part: int) -> list[dict]:
    lines = source.replace("\r\n", "\n").splitlines()
    headings: dict[str, list[int]] = defaultdict(list)
    for index, line in enumerate(lines):
        m = CAPTION.match(line.strip())
        if m:
            headings[label_key(m.group(1))].append(index)

    records = []
    for index, line in enumerate(lines):
        image = FIGURE.match(line.strip())
        if not image:
            continue
        label, filename = image.groups()
        key = label_key(label)
        nearby = index + 1
        while nearby < min(index + 4, len(lines)) and not lines[nearby].strip():
            nearby += 1
        next_match = CAPTION.match(lines[nearby].strip()) if nearby < len(lines) else None
        adjacent = bool(next_match and label_key(next_match.group(1)) == key)
        if adjacent:
            if paragraph_complete(lines, nearby):
                status = ("adjacent_verified" if len(headings[key]) == 1
                          else "adjacent_duplicated_label")
            else:
                status = "adjacent_unbounded"
        elif len(headings[key]) == 1:
            status = ("distant_verified" if paragraph_complete(lines, headings[key][0])
                      else "distant_unbounded")
        elif len(headings[key]) == 0:
            status = "no_heading"
        else:
            status = "ambiguous_multiple_headings"
        records.append({
            "part": part, "image": filename, "figure": label,
            "line": index + 1, "status": status,
            "matching_heading_count": len(headings[key]),
        })
    return records


def audit_directory(root: Path) -> tuple[list[dict], dict]:
    records = []
    for number in range(1, 5):
        archive = root / f"Harrison_22E_PTBR_parte{number}_de_4.zip"
        with zipfile.ZipFile(archive) as z:
            for name in z.namelist():
                if PART.fullmatch(name):
                    part = int(name[6:8])
                    records.extend(scan_markdown(z.read(name).decode("utf-8-sig"), part))
    statuses = Counter(row["status"] for row in records)
    outstanding = [row for row in records if row["status"] not in STABLE]
    summary = {
        "schema": "aprova.harrison22e.figure-editorial-queue.v1",
        "figures_scanned": len(records),
        "textual_link_candidates": len(records) - len(outstanding),
        "manual_review": len(outstanding),
        "categories": dict(sorted(statuses.items())),
        "manual_review_by_part": dict(sorted(Counter(
            row["part"] for row in outstanding).items())),
        "semantic_or_visual_review_completed": False,
        "original_source_changed": False,
    }
    return outstanding, summary


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--out-csv", type=Path, required=True)
    parser.add_argument("--out-json", type=Path, required=True)
    args = parser.parse_args()
    if args.out_csv.exists() or args.out_json.exists():
        raise ValueError("refusing to overwrite an existing editorial report")
    records, summary = audit_directory(args.root)
    args.out_csv.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    with args.out_csv.open("x", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(
            f, fieldnames=("part", "image", "figure", "line",
                            "status", "matching_heading_count"))
        writer.writeheader()
        writer.writerows(records)
    with args.out_json.open("x", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
