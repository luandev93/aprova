#!/usr/bin/env python3
"""Generate a PRIVATE, unpublished APROVA v3 course manifest from a reviewed 10x15 map.

Only prepares JSON. Never connects to the database or touches existing courses.
All source Markdown is preserved (including image references). Section/file
correspondence must be supplied explicitly; the script will not guess it.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

CHAPTER = re.compile(r"^#{2,3}\s+(\d{1,3})\s+(.+?)\s*$")
MIN_SECTIONS = MAX_SECTIONS = 10
EXPECTED_FILES = 15


class MappingError(ValueError):
    pass


def safe_input(root: Path, name: str) -> Path:
    if not name.endswith(".md"):
        raise MappingError(f"Esperado arquivo .md, recebido {name!r}")
    path = (root / name).resolve()
    try:
        path.relative_to(root.resolve())
    except ValueError as exc:
        raise MappingError(f"Caminho fora da pasta de entrada: {name}") from exc
    if not path.is_file():
        raise MappingError(f"Arquivo ausente: {name}")
    return path


def read_mapping(mapping_path: Path, root: Path) -> tuple[dict, list]:
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    if mapping.get("schema_version") != 1:
        raise MappingError("O mapeamento requer schema_version: 1")
    course = mapping.get("course") or {}
    if course.get("slug") != "medicina-harrison":
        raise MappingError("Slug do curso precisa ser medicina-harrison")
    if not course.get("title") or not course.get("description"):
        raise MappingError("O curso deve ter titulo e descricao")
    sections = mapping.get("sections")
    if not isinstance(sections, list) or len(sections) != 10:
        raise MappingError("O modulo exige exatamente 10 secoes")
    seen: set[str] = set()
    resolved = []
    for position, section in enumerate(sections, start=1):
        if not isinstance(section, dict) or not section.get("title"):
            raise MappingError(f"Secao {position} sem titulo")
        entries = section.get("files")
        if not isinstance(entries, list) or not entries:
            raise MappingError(f"Secao {position} sem arquivos")
        own_files = []
        for entry in entries:
            if not isinstance(entry, dict) or not entry.get("path"):
                raise MappingError(f"Secao {position} contem entrada sem path")
            name = entry["path"]
            if name in seen:
                raise MappingError(f"Arquivo duplicado: {name}")
            seen.add(name)
            path = safe_input(root, name)
            own_files.append((entry, path))
        resolved.append((section, own_files))
    if len(seen) != EXPECTED_FILES:
        raise MappingError(f"Esperados exatamente 15 arquivos .md; encontrados {len(seen)}")
    return course, resolved


def split_at_chapters(text: str) -> list[tuple[str, str]]:
    """Keep original order and content; headings start a new lesson."""
    lines = text.splitlines(keepends=True)
    out: list[tuple[str, str]] = []
    current: list[str] = []
    current_title = "Introducao"
    for line in lines:
        hit = CHAPTER.match(line.strip())
        if hit and current and "".join(current).strip():
            out.append((current_title, "".join(current)))
            current = []
        if hit:
            current_title = f"Capitulo {hit.group(1)} — {hit.group(2).strip()}"
        current.append(line)
    if current and "".join(current).strip():
        out.append((current_title, "".join(current)))
    return out


def split_large(text: str, cap: int) -> list[str]:
    """Split only on blank lines; never cut a source paragraph or a table row."""
    if len(text) <= cap:
        return [text]
    paragraphs = re.split(r"(\n\s*\n)", text)
    chunks: list[str] = []
    current = ""
    for paragraph in paragraphs:
        if current and len(current) + len(paragraph) > cap:
            chunks.append(current)
            current = ""
        current += paragraph
    if current:
        chunks.append(current)
    return chunks


def build(mapping_path: Path, root: Path, cap: int = 45000) -> tuple[dict, dict]:
    if cap < 10000:
        raise MappingError("chunk_chars deve ser >= 10000")
    course, resolved = read_mapping(mapping_path, root)
    subjects = []
    audit = {
        "schema_version": 1,
        "source_files": 0,
        "sections": 0,
        "lessons": 0,
        "questions": 0,
        "published": False,
        "assets_uploaded": False,
        "files": [],
        "warnings": [
            "Manifesto preparatorio: nenhuma importacao, publicacao ou verificacao de direitos autorais.",
            "Referencias de imagens permanecem relativas; arquivos fisicos devem ser validados separadamente.",
            "A revisao editorial, a atualidade clinica e a equivalencia com os originais continuam obrigatorias.",
        ],
    }
    for section_pos, (section, own_files) in enumerate(resolved, start=1):
        section_key = f"harrison-sec-{section_pos:02d}"
        lessons: list[dict] = []
        for entry, path in own_files:
            raw = path.read_bytes()
            if not raw:
                raise MappingError(f"Arquivo vazio: {entry['path']}")
            try:
                content = raw.decode("utf-8-sig")
            except UnicodeDecodeError as exc:
                raise MappingError(f"Arquivo nao UTF-8: {entry['path']}") from exc
            if not content.strip():
                raise MappingError(f"Arquivo sem texto: {entry['path']}")
            title = entry.get("title") or path.stem
            part_count = 0
            for chapter_title, chapter_content in split_at_chapters(content):
                for chunk in split_large(chapter_content, cap):
                    if not chunk.strip():
                        continue
                    part_count += 1
                    lessons.append({
                        "title": f"{title} — {chapter_title} · trecho {part_count}",
                        "position": len(lessons) + 1,
                        "content_markdown": chunk,
                        "topic_keys": [section_key],
                        "questions": [],
                    })
            audit["files"].append({
                "path": entry["path"],
                "sha256": hashlib.sha256(raw).hexdigest(),
                "bytes": len(raw),
                "lessons": part_count,
                "section": section_pos,
            })
            audit["source_files"] += 1
        subjects.append({
            "title": section["title"],
            "position": section_pos,
            "topics": [{
                "key": section_key,
                "title": section["title"],
                "position": 1,
                "priority": "COMPLEMENTAR",
            }],
            "lessons": lessons,
        })
    payload = {
        "schema_version": 3,
        "course": {
            "title": course["title"],
            "slug": "medicina-harrison",
            "description": course["description"],
            "is_published": False,
            "module_slug": "medicina-harrison",
        },
        "subjects": subjects,
    }
    audit["sections"] = len(subjects)
    audit["lessons"] = sum(len(s["lessons"]) for s in subjects)
    return payload, audit


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mapping", type=Path, required=True)
    parser.add_argument("--input-root", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--audit", type=Path, required=True)
    parser.add_argument("--chunk-chars", type=int, default=45000)
    args = parser.parse_args()
    try:
        payload, audit = build(args.mapping, args.input_root, args.chunk_chars)
        for target in (args.output, args.audit):
            if target.exists():
                raise MappingError(f"Arquivo de saida ja existe: {target} (nao sobrescrever)")
            target.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        args.audit.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"VALIDO: {audit['sections']} secoes, {audit['source_files']} MD, "
              f"{audit['lessons']} aulas; curso nao publicado; sem questoes ficticias")
        print(f"Manifesto: {args.output}\nAuditoria: {args.audit}")
        return 0
    except (MappingError, ValueError, OSError) as exc:
        print(f"ERRO: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
