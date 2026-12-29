#!/usr/bin/env python3
"""Restaura tabelas e ênfase dos PDFs originais nas aulas SEFAZ-PE.

A ferramenta trabalha em duas cópias que precisam andar juntas:
  * `content/sefaz-pe-auditor-fiscal-2026-v3.json` (manifesto publicado);
  * `content/sefaz-pe/source/<disciplina>.md` (fonte para regeneração).

Para cada aula, extrai tabelas com pdfplumber e trechos em negrito, itálico e
cor com PyMuPDF. Só substitui uma tabela achatada quando *todas* as células
aparecem, na ordem, no texto atual. Tabelas dentro de marcadores de questão são
ignoradas. A edição do manifesto é limitada a `content_markdown`: chaves,
alternativas, gabaritos e demais objetos de questão não são tocados.

Uso (no venv com pdfplumber e pymupdf):
  python content/tools/sefaz_pdf_restore.py --subject "Direito Tributário" --dry-run
  python content/tools/sefaz_pdf_restore.py --subject "Direito Tributário" --apply
  python content/tools/sefaz_pdf_restore.py --subject "Direito Tributário" --lesson 0 --apply

O relatório sai no stdout. Em `--dry-run`, nada é gravado.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import pdfplumber
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "content/sefaz-pe-auditor-fiscal-2026-v3.json"

# título do manifesto -> (arquivo-fonte, pasta de PDFs)
SUBJECTS = {
    "Auditoria Fiscal": ("01-auditoria-fiscal.md", "Auditoria Fiscal"),
    "Contabilidade de Custos": ("02-contabilidade-de-custos.md", "Contabilidade de Custos"),
    "Contabilidade Geral — Parte 1": (
        "03-contabilidade-geral-prof-gilmar-possati.md",
        "Contabilidade Geral Prof Gilmar Possati",
    ),
    "Contabilidade Geral — Parte 2": (
        "04-contabilidade-geral-profs-julio-cardozo-luciano-rosa-e-silvio-sande.md",
        "Contabilidade Geral Profs Júlio Cardozo Luciano Rosa e Silvio Sande",
    ),
    "Contabilidade Pública": ("05-contabilidade-publica.md", "Contabilidade Pública"),
    "Direito Administrativo": ("06-direito-administrativo.md", "Direito Administrativo"),
    "Direito Civil": ("07-direito-civil.md", "Direito Civil"),
    "Direito Constitucional": ("08-direito-constitucional.md", "Direito Constitucional"),
    "Direito Empresarial": ("09-direito-empresarial.md", "Direito Empresarial"),
    "Direito Financeiro": ("10-direito-financeiro.md", "Direito Financeiro"),
    "Direito Penal": ("11-direito-penal.md", "Direito Penal"),
    "Direito Tributário": ("12-direito-tributario.md", "Direito Tributário"),
    "Economia e Finanças Públicas": (
        "13-economia-e-financas-publicas.md",
        "Economia e Finanças Públicas",
    ),
    "Estatística": ("14-estatistica.md", "Estatística"),
    "Legislação Tributária I": (
        "15-legislacao-tributaria-i.md",
        "Legislação Tributária I",
    ),
    "Legislação Tributária II": (
        "16-legislacao-tributaria-ii.md",
        "Legislação Tributária II",
    ),
    "Português": ("17-portugues.md", "Português"),
    "Raciocínio Lógico Matemático": (
        "18-raciocinio-logico-matematico.md",
        "Raciocínio Lógico Matemático",
    ),
    "Tecnologia da Informação": (
        "19-tecnologia-da-informacao.md",
        "Tecnologia da Informação",
    ),
}

COLORS = {0x4231A4: "pdf-hl", 0xC00000: "pdf-hl-red"}
HEADER_RE = re.compile(r"(?m)^## (Aula (?:Extra|\d+(?: II)?) — .+|Questões Recentes .+)$")
QUESTAO_RE = re.compile(r"\[\[questao:")
CELL_ARTIFACT_RE = re.compile(r"==[0-9a-fA-F]{6}==")
TOC_LINE_RE = re.compile(r"(?:\.{5,}|…{3,}|Índice|Sumário)", re.I)
BASE_TITLE_RE = re.compile(r"(Equipe|Aula \d|SEFAZ-PE|www\.|846812)")


# ---------------------------------------------------------------------------
# tabelas
# ---------------------------------------------------------------------------
def _norm_cell(c):
    c = CELL_ARTIFACT_RE.sub("", str(c or "").replace("**", ""))
    c = c.replace("\uf02a", "•").replace("\ufffd", "")
    c = re.sub(r"[\t\r\n]+", " ", c)
    return re.sub(r"\s+", " ", c).strip()


def _plain_map(text):
    """Mapeia o texto sem marcações (**, HTML) para posições no original."""
    out, pos = [], []
    i, n = 0, len(text)
    pending = started = False
    while i < n:
        if text.startswith("**", i):
            i += 2
            continue
        if text[i] == "<":
            j = text.find(">", i)
            if j != -1:
                i = j + 1
                continue
        ch = text[i]
        if ch.isspace():
            if started:
                pending = True
            i += 1
            continue
        if pending:
            out.append(" ")
            pos.append(i)
            pending = False
        out.append(ch)
        pos.append(i)
        started = True
        i += 1
    return "".join(out), pos


def _md_table(rows):
    rows = [[str(c or "").strip() for c in r] for r in rows]
    if not rows:
        return ""
    width = max(len(r) for r in rows)
    rows = [r + [""] * (width - len(r)) for r in rows]
    keep = [i for i in range(width) if any(r[i] for r in rows)]
    rows = [[r[i] for i in keep] for r in rows if any(r[i] for i in keep)]
    if len(rows) < 2 or len(rows[0]) < 2:
        return ""
    header = rows[0]
    last = ""
    for i, c in enumerate(header):
        if c.strip():
            last = c
        elif last:
            header[i] = last
    body = rows[1:]

    def cell(value):
        value = value.replace("|", "\\|")
        return value.replace("\n", "<br>")

    return "\n".join(
        ["| " + " | ".join(cell(c) for c in header) + " |"]
        + ["|" + "|".join(["---"] * len(header)) + "|"]
        + ["| " + " | ".join(cell(c) for c in r) + " |" for r in body]
    )


def _looks_like_prose_table(rows):
    """Caixas de texto de leis viram "tabelas" de 2 colunas no extrator.

    O primeiro parágrafo, quando é uma frase corrida em minúsculas e sem
    rótulo, não é cabeçalho de tabela. Isso evita dividir palavras e texto
    jurídico (ex.: "que | onstitui ato de improbidade...").
    """
    first = [cell for cell in rows[0] if cell]
    return len(first) == 1 and len(first[0]) >= 40 and first[0][:1].islower()


def _extract_tables(pdf_path):
    tables = []
    with pdfplumber.open(pdf_path) as pdf:
        for pno, page in enumerate(pdf.pages, start=1):
            for ti, raw in enumerate(page.extract_tables() or []):
                rows = [[_norm_cell(c) for c in row] for row in raw]
                rows = [row for row in rows if any(row)]
                if not rows:
                    continue
                width = max(len(row) for row in rows)
                rows = [row + [""] * (width - len(row)) for row in rows]
                keep = [i for i in range(width) if any(row[i] for row in rows)]
                rows = [[row[i] for i in keep] for row in rows]
                rows = [row for row in rows if any(row)]
                if len(rows) < 2 or len(rows[0]) < 2:
                    continue
                if _looks_like_prose_table(rows):
                    continue
                flat = " ".join(c for row in rows for c in row if c)
                if TOC_LINE_RE.search(flat):
                    continue
                # Tabelas de gabarito/alternativas não são teoria.
                head = " ".join(rows[0]).lower()
                if any(w in head for w in ("gabarito", "resposta", "alternativa")):
                    continue
                tables.append((pno, rows))
    return tables


def _table_matches(text_norm, rows):
    cells = [c for row in rows for c in row if c]
    if len(cells) < 2:
        return None
    first, last = cells[0], cells[-1]
    starts = [m.start() for m in re.finditer(re.escape(first), text_norm)]
    ends = [m.start() for m in re.finditer(re.escape(last), text_norm)]
    best = None
    for a in starts[:80]:
        for b in ends[:80]:
            if b + len(last) <= a:
                continue
            if (
                first[:1].isalnum()
                and a > 0
                and text_norm[a - 1].isalnum()
            ):
                continue
            if (
                last[-1:].isalnum()
                and b + len(last) < len(text_norm)
                and text_norm[b + len(last)].isalnum()
            ):
                continue
            region = text_norm[a:b + len(last)]
            if all(c in region for c in cells):
                if best is None or (b + len(last) - a) < (best[1] - best[0]):
                    best = (a, b + len(last))
    return best


def _expand_emphasis_crossings(text, start, end):
    """Inclui no trecho os pares de ** que atravessam a tabela."""
    while text[:start].count("**") % 2:
        prev = text.rfind("**", 0, start)
        if prev < 0:
            break
        start = prev
    while text[:end].count("**") % 2:
        nxt = text.find("**", end)
        if nxt < 0:
            break
        end = nxt + 2
    return start, end


def _tokens(text):
    return re.findall(r"[0-9A-Za-zÀ-ÖØ-öø-ÿ]+", text.casefold())


def _apply_tables_to_text(text, tables, label, allowed_signatures=None):
    norm, pos = _plain_map(text)
    matches = []
    for order, (pno, rows) in enumerate(tables):
        sig = (pno, tuple(tuple(r) for r in rows))
        if allowed_signatures is not None and sig not in allowed_signatures:
            continue
        interval = _table_matches(norm, rows)
        if not interval:
            continue
        a, b = interval
        oa, ob = pos[a], pos[b - 1] + 1
        region = text[oa:ob]
        if QUESTAO_RE.search(region):
            continue
        cells = sum(1 for row in rows for cell in row if cell)
        matches.append(
            {
                "oa": oa,
                "ob": ob,
                "rows": rows,
                "sig": sig,
                "cells": cells,
                "order": order,
            }
        )

    # Agrupa tabelas que disputam o mesmo trecho achatado. Em layouts com
    # duas tabelas lado a lado, os dois conjuntos de células se entrelaçam no
    # texto: escolher só a "maior" perderia dados. O grupo vira uma sequência
    # de tabelas, cobrindo a união dos trechos.
    components = []
    for match in sorted(matches, key=lambda m: m["oa"]):
        overlapping = [
            c for c in components if match["oa"] < c["ob"] and match["ob"] > c["oa"]
        ]
        if not overlapping:
            components.append(
                {"oa": match["oa"], "ob": match["ob"], "items": [match]}
            )
            continue
        merged = {"oa": min([match["oa"]] + [c["oa"] for c in overlapping]),
                  "ob": max([match["ob"]] + [c["ob"] for c in overlapping]),
                  "items": [match]}
        for comp in overlapping:
            merged["items"].extend(comp["items"])
            components.remove(comp)
        components.append(merged)

    applied = []
    for comp in sorted(components, key=lambda c: c["oa"], reverse=True):
        # Remove extrações duplicadas e fragmentos integralmente contidos em
        # outra tabela do mesmo grupo.
        unique = []
        seen = set()
        for item in sorted(comp["items"], key=lambda m: (-m["cells"], m["order"])):
            row_key = tuple(tuple(r) for r in item["rows"])
            if row_key in seen:
                continue
            seen.add(row_key)
            unique.append(item)
        kept = []
        for item in unique:
            item_cells = {cell for row in item["rows"] for cell in row if cell}
            subsumed = False
            for other in unique:
                if other is item:
                    continue
                if other["cells"] <= item["cells"]:
                    continue
                other_cells = {cell for row in other["rows"] for cell in row if cell}
                if item_cells <= other_cells:
                    subsumed = True
                    break
            if not subsumed:
                kept.append(item)
        if not kept:
            continue
        kept.sort(key=lambda m: (m["oa"], m["order"]))
        replacement = "\n\n".join(_md_table(item["rows"]) for item in kept)
        if not replacement:
            continue
        region = text[comp["oa"]:comp["ob"]]
        if QUESTAO_RE.search(region):
            continue
        if _missing_tokens(region, replacement):
            print(
                f"  [{label}] grupo de tabelas ignorado por perda de texto "
                f"(p.{kept[0]['sig'][0]})",
                file=sys.stderr,
            )
            continue
        start, end = _expand_emphasis_crossings(text, comp["oa"], comp["ob"])
        prefix = text[:start]
        suffix = text[end:]
        if prefix and not prefix.endswith("\n\n"):
            prefix = prefix.rstrip() + "\n\n"
        if suffix and not suffix.startswith("\n\n"):
            suffix = "\n\n" + suffix.lstrip()
        text = prefix + replacement + suffix
        for item in kept:
            applied.append(item["sig"])
            print(
                f"  [{label}] tabela p.{item['sig'][0]} "
                f"({len(item['rows'])}x{len(item['rows'][0])})",
                file=sys.stderr,
            )
    return text, applied


def _missing_tokens(region, replacement):
    before = {}
    for token in _tokens(region):
        before[token] = before.get(token, 0) + 1
    after = {}
    for token in _tokens(replacement):
        after[token] = after.get(token, 0) + 1
    return any(count > after.get(token, 0) for token, count in before.items())


# ---------------------------------------------------------------------------
# ênfase / cor
# ---------------------------------------------------------------------------
def _runs(pdf_path, kind):
    pdf = pymupdf.open(pdf_path)
    runs = []
    try:
        for page in pdf:
            for block in page.get_text("dict")["blocks"]:
                if block.get("type") != 0:
                    continue
                chunks = []
                for li, line in enumerate(block["lines"]):
                    if li > 0:
                        chunks.append((" ", False, False))
                    for span in line["spans"]:
                        txt, size, font = span["text"], span["size"], span["font"]
                        bold = (span["flags"] & 16) != 0 or "Bold" in font
                        italic = (span["flags"] & 2) != 0 or "Italic" in font or "Oblique" in font
                        if size > 13.5 or "Montserrat" in font:
                            bold = italic = False
                        if (
                            BASE_TITLE_RE.match(txt.strip())
                            or span["bbox"][1] < 30
                            or span["bbox"][1] > page.rect.height - 30
                        ):
                            bold = italic = False
                        chunks.append((txt, bold, italic))
                current, started = [], False
                for txt, b, i in chunks:
                    hit = b if kind == "bold" else (i and not b)
                    if hit:
                        current.append(txt)
                        started = True
                    elif started and not txt.strip():
                        current.append(txt)
                    else:
                        if started:
                            run = re.sub(r"\s+", " ", "".join(current)).strip()
                            if run:
                                runs.append(run)
                        current, started = [], False
                if started:
                    run = re.sub(r"\s+", " ", "".join(current)).strip()
                    if run:
                        runs.append(run)
    finally:
        pdf.close()
    return runs


def _can_apply(text, run, kind):
    if len(run) < (3 if kind == "italic" else 4) or len(run) > 230:
        return False
    if text.count(run) != 1 or "\n" in run:
        return False
    if run.startswith(("(", "Comentários", "Gabarito", "Aula", "Equipe", "SEFAZ", "www.", "846812")):
        return False
    if re.search(r"[a-zà-ÿ][A-ZÀ-Ý]", run):
        return False
    if kind == "bold" and ("**" + run + "**") in text:
        return False
    if kind == "italic" and ("<em>" + run + "</em>") in text:
        return False
    if kind == "italic" and not (re.match(r"^[\wÀ-ÿ]", run) and re.search(r"[\wÀ-ÿ]$", run)):
        return False
    start = text.find(run)
    ls = text.rfind("\n", 0, start) + 1
    le = text.find("\n", start + len(run))
    le = len(text) if le == -1 else le
    line = text[ls:le]
    if line.lstrip().startswith(("#", "|", "[[questao:")):
        return False
    if kind == "bold":
        before = line[:start - ls]
        if before.count("**") % 2:
            return False
    if kind == "italic" and ("<em>" in line or "</em>" in line):
        return False
    if kind == "color" and "<span class=" in line:
        return False
    bs = text.rfind("\n\n", 0, start) + 2
    be = text.find("\n\n", start)
    be = len(text) if be == -1 else be
    block = text[bs:be]
    if any(re.match(r"^\s*[a-e][)\.]\s", ln) for ln in block.splitlines()):
        return False
    if "Comentários:" in block or "Gabarito" in block:
        return False
    return True


def _apply_bold(text, runs):
    candidates = sorted({r for r in runs if _can_apply(text, r, "bold")}, key=len, reverse=True)
    applied = 0
    for run in candidates:
        if _can_apply(text, run, "bold"):
            i = text.find(run)
            text = text[:i] + "**" + run + "**" + text[i + len(run):]
            applied += 1
    return text, applied


def _apply_italic(text, runs):
    candidates = sorted({r for r in runs if _can_apply(text, r, "italic")}, key=len, reverse=True)
    applied = 0
    for run in candidates:
        if _can_apply(text, run, "italic"):
            i = text.find(run)
            text = text[:i] + "<em>" + run + "</em>" + text[i + len(run):]
            applied += 1
    return text, applied


def _color_blocks(pdf_path):
    pdf = pymupdf.open(pdf_path)
    blocks = []
    try:
        for page in pdf:
            for block in page.get_text("dict")["blocks"]:
                if block.get("type") != 0:
                    continue
                first = block["lines"][0]["spans"] if block.get("lines") else []
                if first and all(
                    s["size"] > 13.5 or "Montserrat" in s["font"] for s in first
                ):
                    continue
                chars = []
                for li, line in enumerate(block["lines"]):
                    if li > 0:
                        chars.append((" ", 0))
                    for span in line["spans"]:
                        text, color = span["text"], span["color"]
                        if span["size"] > 13.5 or "Montserrat" in span["font"]:
                            color = 0
                        if (
                            BASE_TITLE_RE.match(text.strip())
                            or span["bbox"][1] < 30
                            or span["bbox"][1] > page.rect.height - 30
                        ):
                            color = 0
                        chars.extend((ch, color) for ch in text)
                out, colors = [], []
                pending = started = False
                for ch, color in chars:
                    if ch.isspace():
                        if started:
                            pending = True
                        continue
                    if pending:
                        out.append(" ")
                        colors.append(0)
                        pending = False
                    out.append(ch)
                    colors.append(color)
                    started = True
                if out:
                    blocks.append({"text": "".join(out), "colors": colors})
    finally:
        pdf.close()
    return blocks


def _content_blocks(text):
    out = []
    for block in text.split("\n\n"):
        s = block.strip()
        if not s or s.startswith(("#", "|", ">")) or "[[questao:" in s:
            continue
        norm, pos = _plain_map(s)
        if norm:
            out.append((s, norm, pos))
    return out


def _color_runs(text, colors):
    out = []
    i, n = 0, len(text)
    while i < n:
        if colors[i] in COLORS and not text[i].isspace():
            cls = COLORS[colors[i]]
            j = i + 1
            while j < n and colors[j] == colors[i] and not text[j].isspace():
                j += 1
            if re.search(r"[0-9A-Za-zÀ-ÖØ-öø-ÿ]", text[i:j]):
                out.append((i, j, cls))
            i = j
        else:
            i += 1
    return out


def _style_span(block, runs, pos, offset):
    items = []
    for a, b, cls in runs:
        aa, bb = offset + a, offset + b - 1
        items.append((pos[aa], pos[bb] + 1, cls))
    items.sort()
    out, cur = [], 0
    for a, b, cls in items:
        if a < cur:
            continue
        out.append(block[cur:a])
        out.append(f'<span class="{cls}">')
        out.append(block[a:b])
        out.append("</span>")
        cur = b
    out.append(block[cur:])
    return "".join(out)


def _apply_colors(text, doc_blocks):
    current_blocks = _content_blocks(text)
    applied = 0
    for doc_block in doc_blocks:
        runs = _color_runs(doc_block["text"], doc_block["colors"])
        if not runs:
            continue
        hits = [
            b for b in current_blocks
            if b[1] == doc_block["text"] or (
                b[1].count(doc_block["text"]) == 1 and len(b[1]) > 20
            )
        ]
        if len(hits) != 1:
            continue
        block, norm, pos = hits[0]
        offset = 0 if norm == doc_block["text"] else norm.find(doc_block["text"])
        if offset < 0:
            continue
        line_start = text.find(block)
        line_end = line_start + len(block)
        if "<span class=" in text[line_start:line_end]:
            continue
        new = _style_span(block, runs, pos, offset)
        if new != block and text.count(block) == 1:
            text = text.replace(block, new, 1)
            applied += 1
    return text, applied


def _fix_crossings(text):
    pat = re.compile(
        r'(<span class="pdf-hl(?:-red)?">)([^<]*?)(\*\*)([^<]*?)(</span>)'
    )
    return pat.sub(
        lambda m: m.group(1) + m.group(2) + m.group(4) + m.group(5) + "**",
        text,
    )


# ---------------------------------------------------------------------------
# validação
# ---------------------------------------------------------------------------
def _flat_questions(manifest):
    return {
        q["key"]: q
        for s in manifest["subjects"]
        for lesson in s["lessons"]
        for q in lesson.get("questions", [])
    }


def _check_tags(text, label):
    problems = []
    for tag in ("span", "em", "strong"):
        opens = len(re.findall(rf"<{tag}(?:\s[^>]*)?>", text))
        closes = len(re.findall(rf"</{tag}>", text))
        if opens != closes:
            problems.append(f"{label}: <{tag}> {opens} aberturas, {closes} fechamentos")
    if text.count("**") % 2:
        problems.append(f"{label}: número ímpar de **")
    return problems


def _source_sections(source):
    """Seções de aula da fonte, inclusive Aula Extra e Questões Recentes."""
    headers = list(HEADER_RE.finditer(source))
    sections = []
    for i, header in enumerate(headers):
        end = headers[i + 1].start() if i + 1 < len(headers) else len(source)
        full = header.group(1)
        if full.startswith("Aula ") and " — " in full:
            label, title = full.split(" — ", 1)
        else:
            label, title = None, full
        sections.append(
            {
                "start": header.start(),
                "end": end,
                "label": label,
                "title": title,
                "text": source[header.start():end],
            }
        )
    return sections


def _norm_title(title):
    return re.sub(r"\s+", " ", title).strip().casefold()


def _match_sections(lessons, sections):
    """Mapeia cada aula do manifesto para a seção correspondente da fonte."""
    by_title = {_norm_title(s["title"]): i for i, s in enumerate(sections)}
    mapping, missing = [], []
    for i, lesson in enumerate(lessons):
        pos = by_title.get(_norm_title(lesson["title"]))
        if pos is None:
            missing.append(i)
        mapping.append(pos)
    return mapping, missing


def _pdf_for_section(folder, section):
    label = section["label"]
    if label and label.startswith("Aula Extra"):
        candidates = sorted(folder.glob("**/*Aula Extra*.pdf"))
        return candidates[0] if candidates else None
    if label and label.startswith("Aula "):
        match = re.match(r"Aula (\d+)( II)?$", label)
        if match:
            idx, second = match.group(1), match.group(2)
            if second:
                candidates = [
                    p for p in folder.glob("**/*.pdf")
                    if p.stem.casefold().startswith(f"aula {idx} ii".casefold())
                ]
                return sorted(candidates)[0] if candidates else None
            exact = sorted(folder.glob(f"**/Aula {idx}.pdf"))
            if exact:
                return exact[0]
            candidates = [
                p for p in folder.glob("**/*.pdf")
                if not re.search(r"Aula Extra|\bII\b", p.name, re.I)
                and (p.stem.startswith(f"Aula {idx}") or any(part == f"Aula {idx}" for part in p.parts))
            ]
            return sorted(candidates)[0] if candidates else None
    # Questões Recentes (sem número de aula no PDF).
    title = section["title"].casefold()
    if "questões recentes" in title:
        candidates = [
            p for p in folder.glob("**/*.pdf")
            if "questões recentes" in p.stem.casefold()
        ]
        if len(candidates) == 1:
            return candidates[0]
        return sorted(candidates)[0] if candidates else None
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subject", required=True, choices=sorted(SUBJECTS))
    parser.add_argument("--lesson", type=int, action="append", default=[])
    parser.add_argument("--pdf-base", default="/mnt/ssd/download ssd/SEFAZ PE - Auditor Fiscal - Estrategia - PDFs")
    parser.add_argument("--apply", action="store_true", help="grava manifesto e fonte")
    parser.add_argument("--dry-run", action="store_true", help="não grava (padrão)")
    parser.add_argument("--skip-tables", action="store_true")
    parser.add_argument("--skip-style", action="store_true", help="não aplica negrito, itálico e cor")
    args = parser.parse_args()
    if args.apply and args.dry_run:
        parser.error("--apply e --dry-run são mutuamente exclusivos")
    if not args.apply:
        args.dry_run = True

    source_file, pdf_folder = SUBJECTS[args.subject]
    manifest = json.loads(MANIFEST.read_text())
    subject = next((s for s in manifest["subjects"] if s["title"] == args.subject), None)
    if subject is None:
        parser.error(f"matéria ausente no manifesto: {args.subject}")
    source_path = ROOT / "content/sefaz-pe/source" / source_file
    source = source_path.read_text()
    sections = _source_sections(source)
    lessons = subject["lessons"]
    mapping, missing = _match_sections(lessons, sections)
    if not sections:
        parser.error("nenhuma seção de aula encontrada na fonte")
    pdf_root = Path(args.pdf_base) / pdf_folder
    if not pdf_root.is_dir():
        parser.error(f"pasta de PDFs ausente: {pdf_root}")

    targets = args.lesson or list(range(len(lessons)))
    for idx in targets:
        if idx < 0 or idx >= len(lessons):
            parser.error(f"aula fora do intervalo: {idx}")
    skipped = [i for i in targets if mapping[i] is None]
    targets = [i for i in targets if mapping[i] is not None]
    if skipped:
        print(f"AVISO: aulas sem seção na fonte, ignoradas: {skipped}", file=sys.stderr)
    if not targets:
        parser.error("nenhuma aula mapeada para processar")

    base_questions = _flat_questions(manifest)
    base_markers = {
        l.get("title"): l["content_markdown"].count("[[questao:")
        for l in lessons
    }
    total_tables = total_bold = total_color = total_italic = 0
    for idx in targets:
        lesson = lessons[idx]
        sec = sections[mapping[idx]]
        pdf_path = _pdf_for_section(pdf_root, sec)
        if pdf_path is None:
            parser.error(f"PDF da aula {idx:02d} não encontrado em {pdf_root}")
        print(f"== Aula {idx:02d} / {sec['label'] or 'Questões Recentes'} ({pdf_path.name})", file=sys.stderr)
        segment = sec["text"]
        if not args.skip_tables:
            tables = _extract_tables(pdf_path)
            print(f"  tabelas detectadas: {len(tables)}", file=sys.stderr)
            lesson["content_markdown"], applied_manifest = _apply_tables_to_text(
                lesson["content_markdown"], tables, f"A{idx:02d} manifest"
            )
            if applied_manifest:
                allowed = set(applied_manifest)
                segment, applied_source = _apply_tables_to_text(
                    segment, tables, f"A{idx:02d} source", allowed_signatures=allowed
                )
                total_tables += len(applied_manifest)
        if not args.skip_style:
            runs = _runs(pdf_path, "bold")
            lesson["content_markdown"], n = _apply_bold(
                lesson["content_markdown"], runs
            )
            segment, ns = _apply_bold(segment, runs)
            total_bold += n
            print(f"  negrito: manifest={n} source={ns}", file=sys.stderr)
            color_blocks = _color_blocks(pdf_path)
            lesson["content_markdown"], n = _apply_colors(
                lesson["content_markdown"], color_blocks
            )
            segment, ns = _apply_colors(segment, color_blocks)
            total_color += n
            print(f"  cor: manifest={n} source={ns}", file=sys.stderr)
            italic_runs = _runs(pdf_path, "italic")
            lesson["content_markdown"], n = _apply_italic(
                lesson["content_markdown"], italic_runs
            )
            segment, ns = _apply_italic(segment, italic_runs)
            total_italic += n
            print(f"  itálico: manifest={n} source={ns}", file=sys.stderr)
            lesson["content_markdown"] = _fix_crossings(lesson["content_markdown"])
            segment = _fix_crossings(segment)
        sections[mapping[idx]]["text"] = segment

    new_source = source
    # Substitui do fim para o começo: os limites das aulas anteriores não se
    # deslocam quando uma aula posterior muda de tamanho.
    mapped_positions = sorted({mapping[i] for i in targets}, reverse=True)
    for pos in mapped_positions:
        sec = sections[pos]
        new_source = new_source[:sec["start"]] + sec["text"] + new_source[sec["end"]:]

    # Validações
    markers_after = {
        l.get("title"): l["content_markdown"].count("[[questao:")
        for l in lessons
    }
    errors = []
    if markers_after != base_markers:
        errors.append("marcadores de questão mudaram")
    after_questions = _flat_questions(manifest)
    if set(after_questions) != set(base_questions):
        errors.append("conjunto de chaves de questão mudou")
    if sum(1 for k in base_questions if base_questions[k] != after_questions.get(k)):
        errors.append("objeto de questão alterado")
    for idx in targets:
        text = lessons[idx]["content_markdown"]
        errors.extend(_check_tags(text, f"manifesto A{idx:02d}"))
    if len(_source_sections(new_source)) != len(sections):
        errors.append("quantidade de seções da fonte mudou")

    print(
        json.dumps(
            {
                "subject": args.subject,
                "lessons": len(targets),
                "skipped": skipped,
                "tables": total_tables,
                "bold": total_bold,
                "color": total_color,
                "italic": total_italic,
                "manifest_markers": sum(markers_after.values()),
                "questions": len(base_questions),
                "errors": errors,
            },
            ensure_ascii=False,
        )
    )
    if errors:
        sys.exit(1)
    if args.apply:
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
        source_path.write_text(new_source)
        print("gravado: manifesto e fonte", file=sys.stderr)


if __name__ == "__main__":
    main()
