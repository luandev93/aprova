#!/usr/bin/env python3
"""Read-only preflight of Harrison's 20th PMPE candidate.

This script never imports, edits or publishes content. A successful structural
check does not authorize production or imply medical/copyright approval.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path, PurePosixPath
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
PROFILE_PATH = "content/pmpe-qom-clinica-geral-2026/harrisons-20th/release-profile.json"
CANONICAL_SECTIONS = {
    "I": 156, "II": 95, "III": 286, "IV": 171, "V": 95,
    "VI": 46, "VII": 118, "VIII": 95, "IX": 123, "X": 96,
}
EXPECTED_BATCHES = 57
EXPECTED_FIGURES = 119
EXPECTED_SCHEMA = "aprova.harrison-remediation.v1"
REQUIRED_GATES = {
    "publication_authorized",
    "copyright_and_distribution_rights_verified",
    "full_source_id_fidelity_verified",
    "semantic_dedup_adjudicated",
    "published_bank_readonly_comparison_passed",
    "staging_import_and_e2e_passed",
    "medical_editorial_approval",
    "figure_and_asset_regression_passed",
    "pmpe_course_access_enforced_and_tested",
}
PROFILE_SCHEMA = "aprova.harrisons-20th.release-preflight.v1"
FIGURE_ROW = re.compile(
    r"^\|\s*(I|II|III|IV|V|VI|VII|VIII|IX|X)\s*\|\s*"
    r"\x60(FIGURE\s+[IVX]+-\d+[A-Z]?)\x60\s*\|\s*\x60([IVX]+-\d+)\x60\s*\|\s*"
    r"\x60([A-Z_]+)\x60\s*\|"
)
MARKDOWN_IMAGE = re.compile(r"!\[[^\]]*\]\(([^)]+)\)")
IMAGE_KEYS = {"image_path", "figure_path", "asset_path", "image_url", "figure_url"}


def check(condition: bool, detail: str, problems: list[str]) -> None:
    if not condition:
        problems.append(detail)


def validate_profile(profile: dict[str, Any], problems: list[str]) -> None:
    expected = profile.get("expected", {})
    check(profile.get("schema") == PROFILE_SCHEMA, "Release profile schema is invalid", problems)
    check(profile.get("display_name") == "Harrison's 20th", "Display title changed", problems)
    check(profile.get("source_edition") == "20th Edition", "Wrong Harrison edition", problems)
    check(profile.get("target_course_slug") == "pmpe-qom-clinica-geral-2026", "Wrong PMPE course target", problems)
    check(profile.get("student_visible") is False, "Student visibility must remain false", problems)
    check(expected.get("batches") == EXPECTED_BATCHES, "Expected batch count changed", problems)
    check(expected.get("questions") == sum(CANONICAL_SECTIONS.values()), "Expected question count changed", problems)
    check(expected.get("sections") == CANONICAL_SECTIONS, "Canonical section inventory changed", problems)
    check(expected.get("figure_references") == EXPECTED_FIGURES, "Figure inventory changed", problems)
    check(isinstance(profile.get("publication_gates"), dict), "Publication gates missing", problems)
    check(set(profile.get("publication_gates", {})) == REQUIRED_GATES,
          "Required publication gates are incomplete or unexpected", problems)


def collect_images(value: Any, paths: list[str]) -> None:
    if isinstance(value, dict):
        for key, inner in value.items():
            if key in IMAGE_KEYS and isinstance(inner, str) and inner.strip():
                paths.append(inner.strip())
            collect_images(inner, paths)
    elif isinstance(value, list):
        for inner in value:
            collect_images(inner, paths)
    elif isinstance(value, str):
        paths.extend(MARKDOWN_IMAGE.findall(value))


def verify_image_path(root: Path, target: str) -> bool:
    """No external, escaping, or missing asset may pass as resolved."""
    target = target.strip().split(" ", 1)[0].strip("<>").split("?", 1)[0].split("#", 1)[0]
    if not target or target.startswith(("http:", "https:", "data:", "//", "/", "\\")):
        return False
    p = PurePosixPath(target)
    if any(part in ("..", "") for part in p.parts) or not target.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".svg")):
        return False
    # Asset paths are required to be explicit repository-relative public paths.
    if not target.startswith("apps/web/public/"):
        return False
    full = (root / target).resolve()
    return full.is_relative_to((root / "apps/web/public").resolve()) and full.is_file()


def scan(root: Path, profile: dict[str, Any]) -> dict[str, Any]:
    problems: list[str] = []
    validate_profile(profile, problems)
    provenance = profile.get("source_of_truth", {})
    batch_dir = root / provenance.get("batches_dir", "__missing__")
    superseded = provenance.get("superseded_batch", "")
    batch_files = sorted(path for path in batch_dir.glob("BATCH_*.json") if path.name != superseded)
    check(len(batch_files) == EXPECTED_BATCHES, f"Expected {EXPECTED_BATCHES} active batches; found {len(batch_files)}", problems)
    check((batch_dir / superseded).is_file(), "Superseded batch missing from source inventory", problems)
    seen: set[str] = set()
    sections: Counter[str] = Counter()
    image_paths: list[str] = []
    for path in batch_files:
        try:
            batch = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            problems.append(f"Cannot load {path.name}: {exc}")
            continue
        questions = batch.get("questions")
        if not isinstance(questions, list):
            problems.append(f"{path.name}: questions must be an array")
            continue
        check(batch.get("schema") == EXPECTED_SCHEMA, f"{path.name}: unexpected schema", problems)
        check(batch.get("status") == "PREPARED_QA", f"{path.name}: unsafe root editorial state", problems)
        check(batch.get("counts", {}).get("total") == len(questions), f"{path.name}: total mismatch", problems)
        check(batch.get("counts", {}).get("discarded") == 0, f"{path.name}: discarded questions declared", problems)
        for q in questions:
            source_id = q.get("source_id")
            if not isinstance(source_id, str) or not re.fullmatch(r"[IVX]+-[1-9]\d*", source_id):
                problems.append(f"{path.name}: missing/invalid source_id")
                continue
            section = source_id.split("-", 1)[0]
            sections[section] += 1
            check(source_id not in seen, f"Duplicate source_id: {source_id}", problems)
            seen.add(source_id)
            check(q.get("status") == "PREPARED_QA", f"{source_id}: unsafe item status", problems)
            for field in ("topic", "statement", "explanation"):
                check(isinstance(q.get(field), str) and bool(q.get(field, "").strip()),
                      f"{source_id}: empty {field}", problems)
            opts = q.get("options")
            if not isinstance(opts, list) or len(opts) != 5:
                problems.append(f"{source_id}: expected five options")
                continue
            positions = [o.get("position") for o in opts]
            check(all(type(p) is int for p in positions) and sorted(positions) == [1, 2, 3, 4, 5],
                  f"{source_id}: invalid option positions", problems)
            check(sum(o.get("is_correct") is True for o in opts) == 1,
                  f"{source_id}: expected a single correct answer", problems)
            check(all(isinstance(o.get("body"), str) and o["body"].strip() for o in opts),
                  f"{source_id}: empty option", problems)
            collect_images(q, image_paths)
    check(len(seen) == sum(CANONICAL_SECTIONS.values()), f"Expected 1,281 unique IDs, found {len(seen)}", problems)
    for section, count in CANONICAL_SECTIONS.items():
        check(sections[section] == count, f"Section {section}: {sections[section]}/{count} questions", problems)
        missing = [f"{section}-{n}" for n in range(1, count + 1) if f"{section}-{n}" not in seen]
        if missing:
            problems.append(f"Section {section}: missing source IDs (first five): {missing[:5]}")
    for section in sections:
        check(section in CANONICAL_SECTIONS, f"Unexpected section: {section}", problems)
    figure_path = root / provenance.get("figure_audit", "__missing__")
    figure_rows: list[tuple[str, str, str]] = []
    if figure_path.is_file():
        for line in figure_path.read_text(encoding="utf-8").splitlines():
            m = FIGURE_ROW.match(line)
            if m:
                figure_rows.append((m.group(2), m.group(3), m.group(4)))
    else:
        problems.append("Figure audit missing")
    check(len(figure_rows) == EXPECTED_FIGURES,
          f"Expected {EXPECTED_FIGURES} figure links, found {len(figure_rows)}", problems)
    check(len({(name, sid) for name, sid, _ in figure_rows}) == len(figure_rows),
          "Repeated source/figure association", problems)
    for label, sid, status in figure_rows:
        check(sid in seen, f"Figure {label} linked to absent source ID {sid}", problems)
        check(status == "TEXT_SUBSTITUTE_VALIDATED", f"Figure {label} needs text fallback review", problems)
    # Cross-check the machine-readable media map against the human figure audit.
    # A text substitute is not a claim that the protected original image exists.
    media_map_file = root / provenance.get("figure_media_map", "__missing__")
    map_figures: list[dict[str, Any]] = []
    physical_figure_assets = 0
    if media_map_file.is_file():
        try:
            media_map = json.loads(media_map_file.read_text(encoding="utf-8"))
            check(media_map.get("schema") == "aprova.harrison20th.figure-map.v1",
                  "Media map schema mismatch", problems)
            check(media_map.get("edition") == "20th Edition", "Media map edition mismatch", problems)
            check(media_map.get("course_slug") == "pmpe-qom-clinica-geral-2026",
                  "Media map course mismatch", problems)
            map_figures = media_map.get("figures", [])
            if not isinstance(map_figures, list):
                problems.append("Media map figures must be an array")
                map_figures = []
        except (ValueError, OSError) as exc:
            problems.append(f"Media map unreadable: {exc}")
    else:
        problems.append("Canonical Harrison 20th media map is missing")
    check(len(map_figures) == EXPECTED_FIGURES,
          f"Expected {EXPECTED_FIGURES} media map references, found {len(map_figures)}", problems)
    mapped = []
    for item in map_figures:
        if not isinstance(item, dict):
            problems.append("Media map contains a non-object entry")
            continue
        sid, label, status = (item.get("question_source_id"), item.get("source_label"), item.get("status"))
        mapped.append((label, sid, status))
        asset_path = item.get("asset_path")
        if asset_path:
            physical_figure_assets += 1
            check(item.get("display_mode") == "image", f"{label}: image display mode mismatch", problems)
            check(item.get("license_status") in ("original", "licensed"),
                  f"{label}: image not cleared for distribution", problems)
            check(isinstance(asset_path, str) and verify_image_path(root, asset_path),
                  f"{label}: image path unresolved or unsafe", problems)
        else:
            check(item.get("display_mode") == "text_substitute",
                  f"{label}: missing image lacks explicit text substitute", problems)
    check(sorted(mapped) == sorted(figure_rows),
          "Figure media map differs from canonical figure-to-source audit", problems)
    unresolved = sorted({p for p in image_paths if not verify_image_path(root, p)})
    if unresolved:
        problems.append(f"Missing/unsafe referenced image assets: {unresolved[:15]}")
    gates = profile.get("publication_gates", {})
    approved = set(gates) == REQUIRED_GATES and all(value is True for value in gates.values())
    check(not (profile.get("student_visible") and not approved), "Unapproved student-facing content", problems)
    return {
        "title": profile.get("display_name"),
        "target_course": profile.get("target_course_slug"),
        "structural_status": "PASS" if not problems else "FAIL",
        "active_batches": len(batch_files),
        "source_ids": len(seen),
        "sections": dict(sorted(sections.items())),
        "figure_references_checked": len(figure_rows),
        "media_map_references": len(map_figures),
        "physical_figure_assets": physical_figure_assets,
        "explicit_image_paths": len(image_paths),
        "unresolved_image_paths": unresolved,
        "publication_approved": approved and not problems and bool(profile.get("course_access_verified")),
        "publication_gates": gates,
        "course_access_verified": profile.get("course_access_verified"),
        "problems": problems,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--profile", type=Path, default=Path(PROFILE_PATH))
    parser.add_argument("--output", type=Path)
    parser.add_argument("--require-release-ready", action="store_true")
    args = parser.parse_args()
    root = args.root.resolve()
    profile_path = args.profile if args.profile.is_absolute() else root / args.profile
    try:
        profile = json.loads(profile_path.read_text(encoding="utf-8"))
        report = scan(root, profile)
    except (OSError, ValueError, TypeError) as exc:
        print(f"Harrison preflight failed: {exc}", file=sys.stderr)
        return 1
    summary = json.dumps(report, ensure_ascii=False, indent=2)
    if args.output:
        args.output.write_text(summary + "\n", encoding="utf-8")
    print(summary)
    if report["structural_status"] != "PASS":
        return 1
    if args.require_release_ready and not report["publication_approved"]:
        print("RELEASE REFUSED: publication gates and PMPE entitlement not verified", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
