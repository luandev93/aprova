#!/usr/bin/env python3
"""Validação editorial e estrutural dos lotes autorais.

Verifica o contrato dos briefs, o schema do manifesto (5 alternativas, um
gabarito), vícios de redação e duplicidade entre lotes. Gera
`validacao/relatorio-lotes.json` e imprime um resumo.
"""
import json
import os
import re
import sys
import unicodedata
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DRAFTS = os.path.join(ROOT, "drafts")
VALIDACAO = os.path.join(ROOT, "validacao")
BRIEFS = os.path.join(ROOT, "briefs")

STOP = set("a o e de da do das dos em no na nos nas para por com sem que se um uma os as ao aos à às é são ser sua seu suas seus como qual quais sobre entre não mais".split())


def strip_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def tokens(s):
    s = strip_accents(s.lower())
    return {w for w in re.findall(r"[a-z0-9]+", s) if w not in STOP and len(w) > 2}


def jaccard(a, b):
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def word_count(md):
    return len(re.findall(r"\b[\wÀ-ÿ'-]+\b", md))


def validate_question(q, prefix, lid, idx, errors, warns):
    qid = q.get("id", f"<sem id {idx}>")
    tag = f"{lid}/{qid}"

    def err(msg):
        errors.append(f"{tag}: {msg}")

    def warn(msg):
        warns.append(f"{tag}: {msg}")

    st = (q.get("statement") or "").strip()
    if len(st) < 30:
        err("enunciado curto demais")
    if len(st) > 700:
        err("enunciado longo demais")
    if re.search(r"(?i)\btodas as (alternativas|opções|respostas)\b", st):
        err("enunciado com 'todas as alternativas'")
    opts = q.get("options") or []
    if len(opts) != 5:
        err(f"{len(opts)} alternativas")
        return
    bodies = [str(o).strip() for o in opts]
    if any(not b for b in bodies):
        err("alternativa vazia")
    if len({b.lower() for b in bodies}) != 5:
        err("alternativas repetidas")
    ci = q.get("correct_index")
    if not isinstance(ci, int) or not (0 <= ci <= 4):
        err(f"correct_index inválido: {ci!r}")
        return
    ex = (q.get("explanation") or "").strip()
    if len(ex) < 300:
        err(f"comentário curto ({len(ex)})")
    if len(ex) > 1200:
        warn(f"comentário longo ({len(ex)})")
    if re.search(r"\b(?:[Aa]lternativa|[Oo]pção|[Oo]pcao|[Ll]etra)\s+[A-E]\b", ex) or re.search(r"\([A-E]\)|(?<!\w)[A-E]\)", ex):
        err("comentário referencia letra de alternativa")
    if not re.search(r"(?i)(art\.?\s*\d+|resolu[çc][ãa]o|anexo|item\s+\d+|inciso)", ex):
        err("comentário sem citação normativa")
    if len(ex) < 1.5 * len(st):
        warn("comentário muito curto em relação ao enunciado")
    lens = [len(b) for b in bodies]
    mean = sum(lens) / 5
    if lens[ci] > 1.55 * mean:
        warn("alternativa correta muito mais longa que a média")
    if lens[ci] < 0.55 * mean:
        warn("alternativa correta muito mais curta que a média")
    if q.get("difficulty") not in {"FACIL", "MEDIO", "DIFICIL"}:
        err(f"dificuldade inválida: {q.get('difficulty')!r}")
    if not (q.get("device") or "").strip():
        warn("sem dispositivo")
    if not (q.get("subtopic") or "").strip():
        warn("sem subtópico")


def validate_lote(lid, expected_n, prefix, start, end, data, errors, warns):
    tag = lid
    if data.get("lote") != lid:
        errors.append(f"{tag}: campo lote={data.get('lote')!r}")
    qs = data.get("questions") or []
    if len(qs) != expected_n:
        errors.append(f"{tag}: {len(qs)} questões, esperadas {expected_n}")
    ids = [q.get("id") for q in qs]
    expected_ids = [f"{prefix}-{i:03d}" for i in range(start, end + 1)]
    if ids != expected_ids:
        errors.append(f"{tag}: sequência de IDs fora do contrato (primeiro {ids[0] if ids else None})")
    if len(set(ids)) != len(ids):
        errors.append(f"{tag}: IDs repetidos")
    for i, q in enumerate(qs):
        validate_question(q, prefix, lid, i, errors, warns)
    # distribuição de gabarito
    pos = Counter(q.get("correct_index") for q in qs if isinstance(q.get("correct_index"), int))
    if pos:
        top = pos.most_common(1)[0][1]
        if top > max(3, int(0.5 * len(qs))):
            warns.append(f"{tag}: concentração de gabarito em uma posição ({dict(pos)})")
        seq = [q.get("correct_index") for q in qs]
        run = 1
        for a, b in zip(seq, seq[1:]):
            run = run + 1 if a == b else 1
            if run >= 4:
                warns.append(f"{tag}: sequência de {run} gabaritos iguais")
                break
    # variedade de comandos
    starts = Counter(re.sub(r"\s+", " ", (q.get("statement") or "").split(" ")[0].lower()) for q in qs)
    if starts and starts.most_common(1)[0][1] > 0.5 * len(qs):
        warns.append(f"{tag}: comandos começam com a mesma palavra em >50% ({starts.most_common(1)[0]})")
    # aula
    lesson = data.get("lesson") or {}
    md = lesson.get("content_markdown") or ""
    wc = word_count(md)
    if wc < 650:
        errors.append(f"{tag}: aula com {wc} palavras (<650)")
    if wc > 1400:
        warns.append(f"{tag}: aula com {wc} palavras (>1400)")
    if "## Carrossel" not in md:
        errors.append(f"{tag}: aula sem seção ## Carrossel")
    for qid in ids:
        if qid not in md:
            errors.append(f"{tag}: aula não lista {qid} no carrossel")
    if not lesson.get("taught_points"):
        errors.append(f"{tag}: aula sem taught_points")
    if not re.search(r"(?i)(art\.?\s*\d+|resolução|anexo)", md):
        errors.append(f"{tag}: aula sem referência normativa")
    return qs


def main():
    idx = json.load(open(os.path.join(BRIEFS, "_indice.json"), encoding="utf-8"))
    only = set(sys.argv[1:])
    errors, warns = [], []
    allq = []
    resultados = []
    for item in idx:
        lid = item["lote"]
        if only and lid not in only:
            continue
        path = os.path.join(DRAFTS, lid + ".json")
        if not os.path.exists(path):
            errors.append(f"{lid}: arquivo ausente ({path})")
            continue
        try:
            data = json.load(open(path, encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            errors.append(f"{lid}: JSON inválido: {e}")
            continue
        prefix = "AT-CTB" if item["disciplina"] == "CTB" else "AT-CON"
        qs = validate_lote(lid, item["n"], prefix, item["inicio"], item["fim"], data, errors, warns)
        for q in qs:
            allq.append((lid, q))
        resultados.append({"lote": lid, "questoes": len(qs), "aula_palavras": word_count(data.get("lesson", {}).get("content_markdown", ""))})

    # duplicidade entre lotes (tokens pré-computados)
    cache_tokens = [tokens(q.get("statement", "")) for _, q in allq]
    for i in range(len(allq)):
        for j in range(i + 1, len(allq)):
            li, qi = allq[i]
            lj, qj = allq[j]
            if qi.get("id") == qj.get("id"):
                continue
            sim = jaccard(cache_tokens[i], cache_tokens[j])
            if sim >= 0.82:
                warns.append(f"duplicidade provável: {qi.get('id')} ({li}) x {qj.get('id')} ({lj}) — Jaccard {sim:.2f}")

    os.makedirs(VALIDACAO, exist_ok=True)
    json.dump({"erros": errors, "alertas": warns, "lotes": resultados},
              open(os.path.join(VALIDACAO, "relatorio-lotes.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(f"lotes verificados: {len(resultados)}; questões: {sum(r['questoes'] for r in resultados)}")
    print(f"erros: {len(errors)}; alertas: {len(warns)}")
    for e in errors[:40]:
        print("ERRO", e)
    for w in warns[:25]:
        print("ALERTA", w)
    if errors:
        sys.exit(1)


if __name__ == "__main__":
    main()
