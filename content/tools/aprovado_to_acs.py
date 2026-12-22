#!/usr/bin/env python3
"""Leva o método APROVADO ao curso de ACS do APROVA.

Método APROVADO: banco de questões de provas anteriores, cada uma seguida do
comentário sobre ela. Este script:

1. dá uma chave estável (`key`) a todas as questões do manifesto de ACS, para
   que `content-import -sync` edite o conteúdo sem perder o progresso salvo;
2. traz do APROVADO as questões de Português e Informática (matérias em comum
   com o edital de ACS), já corrigidas pelo QA, e coloca cada uma na aula do
   tópico do edital correspondente, ANTES das questões inéditas;
3. marca o curso como `teaching_method: QUESTOES_PRIMEIRO`.

Desde 22/12/2026 o curso é do cargo (ACS), com provas de várias bancas: entram
questões de múltipla escolha com 2 a 5 alternativas e de certo/errado,
pontuáveis, com gabarito e comentário. As aulas do APROVADO que não têm
assunto equivalente no curso viram assuntos novos (prioridade COMPLEMENTAR).
Nada é inventado: o que não se encaixa fica fora e aparece no relatório.

Rodar de novo é seguro: as questões do APROVADO são retiradas e recolocadas,
mantendo a mesma chave (por id do APROVADO ou, se o id mudou, pelo enunciado).

Uso:
  python3 -I content/tools/aprovado_to_acs.py \
      --aprovado-data ../aprovado/public/data \
      --manifest content/acs-trindade-pe-2026-v3.json \
      --report content/acs-trindade-pe-2026-metodo-aprovado-report.json
"""
import argparse
import collections
import glob
import hashlib
import json
import os
import re
import unicodedata

LETTERS = "ABCDE"


def norm(text):
    return " ".join((text or "").split())


def fold(text):
    text = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode()
    return text.lower()


def has(text, *words):
    t = fold(text)
    return any(w in t for w in words)


# ---------------------------------------------------------------------------
# Roteamento: aula do APROVADO -> aula (posição) do ACS.
# Português ACS: 1 Acentuação, 2 Interpretação, 3 Coerência, 4 Coesão,
# 5 Concordância nominal, 6 Concordância verbal, 7 Crase, 8 Ortografia,
# 9 Pontuação, 10 Regência nominal, 11 Regência verbal, 12 Significação das
# palavras, 13 Tipos e gêneros textuais, 14 Pronomes.
# Informática ACS: 1 Edição de texto, 2 Nuvem, 3 Backup, 4 Hardware/software,
# 5 E-mail, 6 Planilhas, 7 Formatação, 8 Internet/navegadores, 9 Segurança,
# 10 Windows, 11 Apresentação, 12 Atalhos, 13 Periféricos, 14 Pastas e
# arquivos, 15 Vírus e malware.
# None = aula do APROVADO fora do edital de ACS.
# ---------------------------------------------------------------------------

# Assuntos novos de Português (aulas do APROVADO sem assunto equivalente no
# curso). Posição fixa para a chave e a ordem ficarem estáveis a cada rodada.
NEW_LESSONS = {
    "portugues": [
        ("classes", "Classes de palavras"),
        ("verbos", "Verbos e vozes verbais"),
        ("formacao", "Formação de palavras"),
        ("sintaxe", "Sintaxe"),
        ("figuras", "Figuras de linguagem"),
        ("funcoes", "Funções da linguagem"),
        ("variacao", "Variação linguística"),
    ],
    "informatica": [],
}


def route_portugues(aula, text):
    if aula in (1, 2):
        return "classes"
    if aula in (4, 5):
        return "verbos"
    if aula == 6:
        return "formacao"
    if aula in (7, 8):
        return "sintaxe"
    if aula == 15:
        return "variacao"
    if aula == 0:
        return 1 if has(text, "acent", "oxiton", "paroxiton", "proparoxiton", "hiato", "ditongo", "trema") else 8
    if aula == 3:
        return 14
    if aula == 9:
        return 9
    if aula == 10:
        return 5 if has(text, "concordancia nominal", "nominal") else 6
    if aula == 11:
        if has(text, "crase", "acento grave", "acento indicativo"):
            return 7
        return 10 if has(text, "regencia nominal") else 11
    if aula == 12:
        return 3 if has(text, "coerencia", "coerente", "incoerente") else 4
    if aula == 13:
        if has(text, "figura de linguagem", "metafora", "metonimia", "hiperbole", "ironia", "eufemismo",
               "antitese", "paradoxo", "prosopopeia", "personificacao", "pleonasmo", "onomatopeia", "catacrese", "sinestesia"):
            return "figuras"
        return 12
    if aula == 14:
        if has(text, "genero textual", "generos textuais", "tipo textual", "tipos textuais", "tipologia", "dissertativ",
               "narrativ", "descritiv", "injuntiv", "expositiv", "argumentativ"):
            return 13
        if has(text, "funcao da linguagem", "funcoes da linguagem", "funcao referencial", "funcao emotiva",
               "funcao conativa", "funcao poetica", "funcao fatica", "metalinguistic"):
            return "funcoes"
        return 2
    return None


def route_informatica(aula, text):
    if has(text, "backup", "copia de seguranca", "copias de seguranca"):
        return 3
    if has(text, "nuvem", "cloud", "onedrive", "google drive", "dropbox", "icloud"):
        return 2
    if has(text, "tecla de atalho", "teclas de atalho", "atalho de teclado", "atalhos de teclado"):
        return 12
    if aula in (0, 1, 2):
        return 8
    if aula == 3:
        return 5
    if aula in (4, 6):
        return 9
    if aula == 5:
        return 15
    if aula in (7, 8):
        return 6
    if aula in (9, 10):
        return 7 if has(text, "formata", "estilo", "paragrafo", "espacamento", "recuo", "margem", "fonte") else 1
    if aula in (11, 12):
        return 11
    if aula == 13:
        return 14 if has(text, "explorador de arquivos", "pasta", "lixeira", "extensao", "renomear", "gerenciador de arquivos") else 10
    if aula == 14:
        return 13 if has(text, "impressora", "scanner", "mouse", "teclado", "monitor", "webcam", "periferico") else 4
    if aula == 15:
        return 4
    return None


SUBJECTS = {
    # chave no APROVADO -> (título da matéria no manifesto de ACS, roteador)
    "portugues": ("Língua Portuguesa", route_portugues),
    "informatica": ("Informática", route_informatica),
}

YEAR_RE = re.compile(r"(19|20)\d{2}")


def parse_source(raw):
    raw = norm(raw)
    if not raw:
        return {"kind": "LEGADO_NAO_OFICIAL"}
    adapted = "adapt" in fold(raw)
    years = [m.group(0) for m in YEAR_RE.finditer(raw)]
    year = int(years[-1]) if years else None
    rest = YEAR_RE.sub(" ", raw)
    rest = re.sub(r"(?i)\badaptad[ao]\b", " ", rest)
    parts = [p.strip(" -–—,.") for p in re.split(r"\s*/\s*|\s+[–—-]\s+", rest)]
    parts = [p for p in parts if p]
    board = parts[0] if len(parts) > 1 else None
    organization = " / ".join(parts[1:]) if len(parts) > 1 else (parts[0] if parts else None)
    return {
        "kind": "LEGADO_NAO_OFICIAL" if adapted else "OFICIAL_OUTRA_BANCA",
        "board": board,
        "organization": organization,
        "year": year,
        "raw": raw,
    }


def load_aprovado(data_dir, subject):
    for path in sorted(glob.glob(os.path.join(data_dir, subject, "aula-*.json"))):
        with open(path, encoding="utf-8") as fh:
            doc = json.load(fh)
        for q in doc.get("questions", []):
            yield doc["aula"], doc.get("title", ""), q


def reject_reason(q):
    if q.get("archived") or q.get("excluded"):
        return "arquivada no APROVADO"
    kind = q.get("type")
    if kind not in ("mc", "ce"):
        return {"open": "discursiva", "image": "depende de imagem"}.get(kind, "tipo " + str(kind))
    alts = q.get("alternatives") or []
    if kind == "ce":
        if [a.get("id") for a in alts] != ["CERTO", "ERRADO"]:
            return "certo/errado sem as duas opções"
        if not q.get("scorable") or q.get("gabarito") not in ("CERTO", "ERRADO"):
            return "sem gabarito confirmado"
        if not norm(q.get("comment")):
            return "sem comentário"
        if not norm(q.get("statement")):
            return "sem enunciado"
        return None
    if not 2 <= len(alts) <= 5:
        return f"{len(alts)} alternativas"
    if [a.get("id") for a in alts] != list(LETTERS[: len(alts)]):
        return "alternativas fora da ordem A-E"
    if any(not norm(a.get("text")) for a in alts):
        return "alternativa sem texto"
    if q.get("imageOnly"):
        return "depende de imagem"
    if not q.get("scorable") or q.get("gabarito") not in LETTERS[: len(alts)]:
        return "sem gabarito confirmado"
    if not norm(q.get("comment")):
        return "sem comentário"
    if not norm(q.get("statement")):
        return "sem enunciado"
    return None


ALT_MARK = re.compile(r"\(([a-eA-E])\)\s*")
TRAILING_KEY = re.compile(r"[\s(]*(?:gabarito[:\s]*)?(?:letra|alternativa)\s*[A-E][)\s]*\.?\s*$", re.IGNORECASE)
GABARITO_HEADER = "**Gabarito: letra "
GABARITO_PREFIX = "**Gabarito: "
# Frases de macete/dica já escritas no comentário de origem (nada é inventado).
TIP_SENTENCE = re.compile(
    r"(?:(?<=^)|(?<=[.!?]\s))((?:Macete|Dica|Bizu|Cuidado|Aten[cç][aã]o|Lembre-se|Pegadinha|Fique atento|Memorize)\b[^.!?]*[.!?])"
)


def aula_comment(explanation, options):
    """Põe o comentário no formato de aula, sem acrescentar conteúdo:
    gabarito no topo, explicação em parágrafos e, quando o comentário analisa
    alternativa por alternativa, uma lista "Análise das alternativas"."""
    text = (explanation or "").strip()
    if not text or text.startswith(GABARITO_PREFIX):
        return text
    true_false = [o["body"] for o in options] == ["Certo", "Errado"]
    correct_option = next(o for o in options if o["is_correct"])
    header = f"{GABARITO_PREFIX}{correct_option['body']}.**" if true_false else f"{GABARITO_HEADER}{LETTERS[correct_option['position'] - 1]}.**"
    marks = list(ALT_MARK.finditer(text))
    intro, items = text, []
    if len(marks) >= 3:
        intro = text[: marks[0].start()]
        for i, m in enumerate(marks):
            end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
            body = " ".join(text[m.end():end].split()).rstrip(" ;")
            if body:
                items.append(f"- **{m.group(1).upper()})** {body}")
    intro = TRAILING_KEY.sub("", intro.strip()).strip()
    if items:
        items[-1] = TRAILING_KEY.sub("", items[-1]).rstrip(" ;") or items[-1]
        if not items[-1].endswith((".", "!", "?", ")")):
            items[-1] += "."
    def tidy(p):
        p = " ".join(p.split())
        p = p[:1].upper() + p[1:]
        return p + "." if p[-1:].isalnum() else p

    paragraphs, tips = [], []
    for p in re.split(r"\n\s*\n|\n", intro):
        p = " ".join(p.split())
        if not p:
            continue
        found = [m.group(1) for m in TIP_SENTENCE.finditer(p)]
        # "Atenção" no meio do texto ("ganhar nossa atenção") não é dica: só
        # frases que começam com a palavra, seguida de ":", "!", "," ou espaço.
        # "Cuidado"/"Atenção" também são substantivos ("Cuidado compartilhado
        # incorpora a pessoa"): só contam como dica no uso de alerta.
        alert = re.compile(r"^(?:Cuidado|Aten[cç][aã]o)(?:\s*[,:!]|\s+(?:com|para|que|a|ao|à|às|aos)\b)")
        found = [
            f for f in found
            if len(f.split()) >= 4 and (not re.match(r"^(?:Cuidado|Aten[cç][aã]o)\b", f) or alert.match(f))
        ]
        for f in found:
            p = p.replace(f, "").strip()
            tips.append(f)
        if p:
            paragraphs.append(tidy(p))
    if not items:
        # Comentários que já analisam em parágrafos "A) ...", "B) ...".
        lettered = [p for p in paragraphs if re.match(r"^[A-E]\)\s", p)]
        if len(lettered) >= 2:
            items = [f"- **{p[0]})** {p[2:].strip()}" for p in lettered]
            paragraphs = [p for p in paragraphs if p not in lettered]
    parts = [header]
    if paragraphs:
        # Padrão do LUAN: o comentário traz a regra, o porquê da resposta.
        parts.append("### Regra\n" + paragraphs[0])
        parts += paragraphs[1:]
    if items:
        parts.append("### Análise das alternativas\n" + "\n".join(items))
    if tips:
        parts.append("### Macete e dicas\n" + "\n".join(f"- {t}" for t in tips))
    return "\n\n".join(parts)


def convert(q, key, topic_key):
    src = parse_source(q.get("source"))
    source = {
        "source_type": src["kind"],
        "question_ref": key,
        "notes": "Banco APROVADO: questão de prova anterior com comentário."
        + (" Fonte original marcada como adaptada." if src["kind"] == "LEGADO_NAO_OFICIAL" and src.get("raw") else "")
        + (" Sem fonte informada no material de origem." if not src.get("raw") else ""),
    }
    if src.get("raw"):
        source["exam_title"] = src["raw"]
    if src.get("board"):
        source["board"] = src["board"]
    if src.get("organization"):
        source["organization"] = src["organization"]
    if src.get("year"):
        source["exam_year"] = src["year"]
    source["definitive_answer"] = q["gabarito"]
    if q.get("type") == "ce":
        options = [
            {"position": 1, "body": "Certo", "is_correct": q["gabarito"] == "CERTO"},
            {"position": 2, "body": "Errado", "is_correct": q["gabarito"] == "ERRADO"},
        ]
    else:
        options = [
            {"position": i + 1, "body": a["text"].strip(), "is_correct": a["id"] == q["gabarito"]}
            for i, a in enumerate(q["alternatives"])
        ]
    return {
        "key": key,
        "statement": q["statement"].strip(),
        "explanation": q["comment"].strip(),
        "options": options,
        "source": source,
        "difficulty": "MEDIO",
        "review_status": "VALIDADA",
        "topic_keys": [topic_key],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--aprovado-data", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--report", required=True)
    args = ap.parse_args()

    with open(args.manifest, encoding="utf-8") as fh:
        manifest = json.load(fh)
    slug = manifest["course"]["slug"]

    manifest["course"]["teaching_method"] = "QUESTOES_PRIMEIRO"
    # Curso do cargo, com questões de várias bancas (LUAN, 22/12/2026).
    manifest["course"]["title"] = "Preparação ACS"
    manifest["course"]["description"] = (
        "Questões de provas anteriores de várias bancas, com comentário em formato de aula: "
        "Português, Informática, Conhecimentos Profissionais de ACS e Saúde Pública."
    )

    used_keys = set()
    statement_to_key = {}
    previous_keys = set()
    removed_prev = 0
    for s in manifest["subjects"]:
        for l in s["lessons"]:
            kept = []
            for q in l["questions"]:
                if q.get("key", "").startswith("aprovado:"):
                    statement_to_key.setdefault(norm(q["statement"]), q["key"])
                    previous_keys.add(q["key"])
                    removed_prev += 1
                    continue
                kept.append(q)
            l["questions"] = kept

    # Chave estável para as questões do APROVA que ainda não têm.
    for s in manifest["subjects"]:
        for l in s["lessons"]:
            for q in l["questions"]:
                if not q.get("key"):
                    digest = hashlib.sha1(norm(q["statement"]).encode()).hexdigest()[:10]
                    base = f"{slug}:{s['position']:02d}:{l['position']:02d}:{digest}"
                    key, n = base, 2
                    while key in used_keys:
                        key, n = f"{base}-{n}", n + 1
                    q["key"] = key
                used_keys.add(q["key"])
                # Ordem de campos legível no JSON.
                ordered = {"key": q.pop("key")}
                ordered.update(q)
                q.clear()
                q.update(ordered)

    report = {
        "course_slug": slug,
        "teaching_method": "QUESTOES_PRIMEIRO",
        "subjects": {},
        "aprovado_lessons_outside_acs_edital": {},
        "rejected_by_reason": {},
    }
    rejected = collections.Counter()
    def identity(statement, bodies):
        # Mesma questão = mesmo enunciado e mesmas alternativas (enunciados
        # genéricos com alternativas diferentes são questões diferentes).
        return (fold(re.sub(r"[^\w]+", " ", statement)).strip(), tuple(sorted(fold(b).strip() for b in bodies)))

    seen_statements = set(
        identity(q["statement"], [o["body"] for o in q["options"]])
        for s in manifest["subjects"] for l in s["lessons"] for q in l["questions"]
    )

    for akey, (title, router) in SUBJECTS.items():
        subject = next(s for s in manifest["subjects"] if s["title"] == title)
        lessons = {l["position"]: l for l in subject["lessons"]}
        # Assuntos novos: posição fixa depois dos assuntos do edital.
        new_pos = {}
        base = 100
        for i, (nkey, ntitle) in enumerate(NEW_LESSONS.get(akey, [])):
            topic_key = f"aprovado-{akey}-{nkey}"
            if not any(t["key"] == topic_key for t in subject["topics"]):
                subject["topics"].append({"key": topic_key, "title": ntitle, "position": 200 + i, "priority": "COMPLEMENTAR"})
            existing = next((l for l in subject["lessons"] if l["title"] == ntitle), None)
            pos = existing["position"] if existing else base + i
            new_pos[nkey] = pos
            if not existing:
                lessons[pos] = {
                    "title": ntitle,
                    "position": pos,
                    "content_markdown": f"# {ntitle}\n\nQuestões de provas anteriores de várias bancas, com comentário.",
                    "topic_keys": [topic_key],
                    "questions": [],
                }
        incoming = collections.defaultdict(list)
        outside = collections.Counter()
        rows = [(*row, index) for index, row in enumerate(load_aprovado(args.aprovado_data, akey))]
        current_ids = {f"aprovado:{q['id']}" for _, _, q, _ in rows}
        # Questões que já estão no curso primeiro: numa repetição (mesma
        # questão em duas aulas do APROVADO), fica a que já tem progresso salvo.
        rows.sort(key=lambda r: 0 if f"aprovado:{r[2]['id']}" in previous_keys else 1)
        for aula, aula_title, q, index in rows:
            reason = reject_reason(q)
            if reason:
                rejected[f"{akey}: {reason}"] += 1
                continue
            target = router(aula, q["statement"] + " " + q.get("comment", ""))
            if isinstance(target, str):
                target = new_pos[target]
            if target is None:
                outside[f"aula {aula:02d} {aula_title}"] += 1
                continue
            ident = identity(q["statement"], [a["text"] for a in (q.get("alternatives") or [])])
            if ident in seen_statements:
                rejected[f"{akey}: questão repetida"] += 1
                continue
            seen_statements.add(ident)
            key = f"aprovado:{q['id']}"
            if key not in previous_keys:
                # O id do APROVADO mudou (aula renumerada): reaproveita a chave
                # antiga pelo enunciado, para não perder o progresso salvo.
                old = statement_to_key.get(norm(q["statement"]))
                if old and old not in used_keys and old not in current_ids:
                    key = old
            if key in used_keys:
                rejected[f"{akey}: chave repetida"] += 1
                continue
            used_keys.add(key)
            lesson = lessons[target]
            incoming[target].append((index, convert(q, key, lesson["topic_keys"][0])))
        per_lesson = {}
        for pos, lesson in sorted(lessons.items()):
            # Ordem do material do APROVADO, igual a cada rodada.
            past = [q for _, q in sorted(incoming.get(pos, []), key=lambda item: item[0])]
            lesson["questions"] = past + lesson["questions"]
            if lesson not in subject["lessons"] and lesson["questions"]:
                subject["lessons"].append(lesson)
            per_lesson[lesson["title"]] = {
                "provas_anteriores": len(past),
                "oficiais_outra_banca": sum(1 for q in past if q["source"]["source_type"] == "OFICIAL_OUTRA_BANCA"),
                "ineditas_aprova": len(lesson["questions"]) - len(past),
            }
        # Assunto novo que ficou sem questão não entra (o importador exige ao menos uma).
        subject["lessons"] = [l for l in subject["lessons"] if l["questions"]]
        subject["lessons"].sort(key=lambda l: l["position"])
        report["subjects"][title] = {k: v for k, v in per_lesson.items() if any(l["title"] == k for l in subject["lessons"])}
        report["aprovado_lessons_outside_acs_edital"][akey] = dict(sorted(outside.items()))

    for s in manifest["subjects"]:
        if s["title"] not in report["subjects"]:
            report["subjects"][s["title"]] = {
                l["title"]: {"provas_anteriores": 0, "oficiais_outra_banca": 0, "ineditas_aprova": len(l["questions"])}
                for l in s["lessons"]
            }
    report["rejected_by_reason"] = dict(sorted(rejected.items()))
    totals = collections.Counter()
    for subj in report["subjects"].values():
        for row in subj.values():
            totals.update(row)
    report["totals"] = dict(totals)
    report["previous_aprovado_questions_replaced"] = removed_prev

    # Padrão do LUAN (21/12): matéria -> submatéria -> banco de questões; todo
    # comentário no formato de aula, com macete e dicas quando houver.
    for s in manifest["subjects"]:
        for l in s["lessons"]:
            l["title"] = re.sub(r"^Aula\s+\d+\s*[—–-]\s*", "", l["title"])
            for q in l["questions"]:
                q["explanation"] = aula_comment(q["explanation"], q["options"])
    short = sum(
        1 for s in manifest["subjects"] for l in s["lessons"] for q in l["questions"]
        if len(q["explanation"].split("\n\n", 1)[-1]) < 200
    )
    report["comentarios_curtos_menos_de_200_caracteres"] = short
    report["comentarios_sem_bloco_regra"] = sum(
        1 for s in manifest["subjects"] for l in s["lessons"] for q in l["questions"]
        if "### Regra" not in q["explanation"]
    )
    report["comentarios_com_macete_ou_dica"] = sum(
        1 for s in manifest["subjects"] for l in s["lessons"] for q in l["questions"]
        if "### Macete e dicas" in q["explanation"]
    )
    with open(args.report, "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    with open(args.manifest, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    with open(args.report, "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(json.dumps(report["totals"], ensure_ascii=False))


if __name__ == "__main__":
    main()
