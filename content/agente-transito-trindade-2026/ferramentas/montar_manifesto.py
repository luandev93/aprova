#!/usr/bin/env python3
"""Monta o manifesto schema v3 do curso, as aulas editoriais e os vínculos.

Entradas:
  bancos/portugues-reuso.json, bancos/informatica-reuso.json
  drafts/autais-portugues.json, drafts/autais-informatica.json
  drafts/CTB-*.json, drafts/CON-*.json
  referencias/acervo-auxiliar-extraido.json (conteúdo das aulas de PT/INF)

Saídas:
  manifest/agente-transito-trindade-pe-2026.json
  aulas/*.md
  vinculos/aulas-carrossel.json
  validacao/contagem.json
"""
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT_MANIFEST = os.path.join(ROOT, "manifest")
OUT_AULAS = os.path.join(ROOT, "aulas")
OUT_VINC = os.path.join(ROOT, "vinculos")
OUT_VAL = os.path.join(ROOT, "validacao")

PT_TOPICS = [
    ("POR-01", "Acentuação gráfica"),
    ("POR-02", "Análise e interpretação de textos"),
    ("POR-03", "Coerência textual"),
    ("POR-04", "Coesão textual"),
    ("POR-05", "Concordância nominal"),
    ("POR-06", "Concordância verbal"),
    ("POR-07", "Emprego da crase"),
    ("POR-08", "Ortografia oficial"),
    ("POR-09", "Pontuação"),
]
INF_TOPICS = [
    ("INF-01", "Aplicativos de edição de texto"),
    ("INF-02", "Armazenamento em nuvem"),
    ("INF-03", "Backup de dados"),
    ("INF-04", "Conceitos básicos de hardware e software"),
    ("INF-05", "Correio eletrônico (e-mail)"),
    ("INF-06", "Ferramentas de planilhas eletrônicas"),
    ("INF-07", "Formatação de documentos"),
    ("INF-08", "Internet e navegação em navegadores"),
    ("INF-09", "Noções de segurança da informação"),
    ("INF-10", "Sistema operacional Windows"),
    ("INF-11", "Softwares de apresentação"),
    ("INF-12", "Teclas de atalho"),
    ("INF-13", "Uso de periféricos (impressora, scanner, teclado e mouse)"),
    ("INF-14", "Uso de pastas e gerenciamento de arquivos"),
    ("INF-15", "Vírus e malware"),
]

CTB_PARENTS = [
    ("CTB-P1", "Disposições preliminares e Sistema Nacional de Trânsito", 1, ["CTB-01", "CTB-02", "CTB-03", "CTB-04"]),
    ("CTB-P2", "Circulação, conduta e usuários da via", 2, ["CTB-05", "CTB-06", "CTB-07", "CTB-08", "CTB-09", "CTB-10", "CTB-11", "CTB-12", "CTB-13", "CTB-14"]),
    ("CTB-P3", "Sinalização, engenharia e operação", 3, ["CTB-15", "CTB-16"]),
    ("CTB-P4", "Veículos, registro e licenciamento", 4, ["CTB-17", "CTB-18", "CTB-19", "CTB-20", "CTB-21"]),
    ("CTB-P5", "Habilitação e condutores", 5, ["CTB-22", "CTB-23"]),
    ("CTB-P6", "Infrações de trânsito", 6, ["CTB-24", "CTB-25", "CTB-26", "CTB-27", "CTB-28", "CTB-37"]),
    ("CTB-P7", "Penalidades, medidas administrativas e processo", 7, ["CTB-29", "CTB-30", "CTB-31", "CTB-32", "CTB-33"]),
    ("CTB-P8", "Crimes de trânsito e disposições finais", 8, ["CTB-34", "CTB-35", "CTB-36"]),
]
CON_PARENTS = [
    ("CON-R882", "Resolução CONTRAN 882/2021 — pesos e dimensões", 1, ["CON-01", "CON-02", "CON-03", "CON-04", "CON-05"]),
    ("CON-R911", "Resolução CONTRAN 911/2022 — veículos novos e remonta", 2, ["CON-06", "CON-07"]),
    ("CON-R918", "Resolução CONTRAN 918/2022 — multas, arrecadação e repasse", 3, ["CON-08", "CON-09", "CON-10", "CON-11"]),
    ("CON-R940", "Resolução CONTRAN 940/2022 — capacete", 4, ["CON-12", "CON-13"]),
    ("CON-R955", "Resolução CONTRAN 955/2022 — cargas e bicicletas no exterior", 5, ["CON-14", "CON-15"]),
    ("CON-R960", "Resolução CONTRAN 960/2022 — vidros e visibilidade", 6, ["CON-16", "CON-17"]),
    ("CON-R968", "Resolução CONTRAN 968/2022 — identificação veicular", 7, ["CON-18", "CON-19", "CON-20", "CON-21"]),
    ("CON-R969", "Resolução CONTRAN 969/2022 — placas de identificação", 8, ["CON-22", "CON-23", "CON-24", "CON-25"]),
    ("CON-R1004", "Resolução CONTRAN 1.004/2023 — PNATRANS", 9, ["CON-26", "CON-27"]),
]


def strip_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def normal(s):
    return re.sub(r"\s+", " ", strip_accents(s).lower()).strip()


def clean_markdown(md):
    """Remove a seção interna de carrossel do texto entregue ao aluno."""
    idx = md.find("## Carrossel")
    if idx >= 0:
        md = md[:idx].rstrip()
    return md.strip()


def load_aux_lessons():
    data = json.load(open(os.path.join(ROOT, "referencias", "acervo-auxiliar-extraido.json"), encoding="utf-8"))
    out = {}
    for f, v in data.items():
        if not f.startswith("content/auxiliar-administrativo-trindade-2026/"):
            continue
        out[v["topic"]] = (v.get("lesson") or {}).get("content_markdown") or v.get("content", "")
    return out


def option_objects(q):
    return [
        {"body": o["body"].strip(), "is_correct": bool(o["is_correct"]), "position": int(o["position"])}
        for o in sorted(q["options"], key=lambda x: int(x["position"]))
    ]


def q_from_bank(q, topic_key):
    return {
        "id": q["id"],
        "statement": q["statement"].strip(),
        "options": option_objects(q),
        "explanation": q["explanation"].strip(),
        "difficulty": q.get("difficulty", "MEDIO"),
        "topic_key": topic_key,
        "device": q.get("subtopic", ""),
        "review_status": "VALIDADA",
        "source": {
            "source_type": "INEDITA_APROVA_VALIDADA",
            "board": "APROVA",
            "exam_title": "Preparatório Agente de Trânsito — Trindade/PE 2026",
            "organization": "APROVA",
            "role": "Agente de Trânsito",
            "exam_year": 2026,
            "question_ref": q["id"],
            "notes": f"Reaproveitada do acervo APROVA (Auxiliar Administrativo — Trindade/PE 2026), branch {q['origem']['branch']}, commit {q['origem']['commit']}; ID de origem {q['origem']['ref']}. Conteúdo preservado.",
        },
    }


_CHAVES = {}


def _chave_lote(lote):
    if lote not in _CHAVES:
        path = os.path.join(ROOT, "revisao", "chaves", lote + ".json")
        _CHAVES[lote] = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    return _CHAVES[lote]


def q_from_author(q, topic_key, lote, disciplina):
    chave = _chave_lote(lote).get(q["id"])
    if chave:
        ordem = chave["original_order"]
        opcoes = q["options"]
        if (any(type(i) is not int for i in ordem)
                or sorted(ordem) != list(range(len(opcoes)))):
            raise ValueError(f"{lote}/{q['id']}: ordem de alternativas inválida na chave de revisão")
        corpos = [opcoes[i] for i in ordem]
        if corpos and isinstance(corpos[0], dict):
            correta = None
        else:
            # A chave preserva a ordem da revisão. O gabarito vem do lote atual.
            correta = ordem.index(int(q["correct_index"]))
    elif q["options"] and isinstance(q["options"][0], dict):
        corpos = q["options"]
        correta = None
    else:
        corpos = q["options"]
        correta = int(q["correct_index"])
    return {
        "id": q["id"],
        "statement": q["statement"].strip(),
        "options": [
            {
                "body": (o["body"] if isinstance(o, dict) else o).strip(),
                "is_correct": (bool(o["is_correct"]) if isinstance(o, dict) else i == correta),
                "position": i + 1,
            }
            for i, o in enumerate(corpos)
        ],
        "explanation": q["explanation"].strip(),
        "difficulty": q.get("difficulty", "MEDIO"),
        "topic_key": topic_key,
        "device": q.get("device", ""),
        "review_status": "VALIDADA",
        "source": {
            "source_type": "INEDITA_APROVA_VALIDADA",
            "board": "APROVA",
            "exam_title": "Preparatório Agente de Trânsito — Trindade/PE 2026",
            "organization": "APROVA",
            "role": "Agente de Trânsito",
            "exam_year": 2026,
            "question_ref": q["id"],
            "notes": f"Autoral APROVA, {disciplina}, lote {lote}. Dispositivo: {q.get('device', '')}. Revisão cega e auditoria editorial em 13/11/2026.",
        },
    }


def bank_units(path, topics):
    data = json.load(open(path, encoding="utf-8"))
    by = {u["topic_key"]: u for u in data["unidades"]}
    return [(key, title, by.get(key, {"questions": []})["questions"]) for key, title in topics]


def main():
    parcial = "--parcial" in sys.argv
    os.makedirs(OUT_MANIFEST, exist_ok=True)
    os.makedirs(OUT_AULAS, exist_ok=True)
    os.makedirs(OUT_VINC, exist_ok=True)
    os.makedirs(OUT_VAL, exist_ok=True)
    aux_lessons = load_aux_lessons()

    subjects = []
    vinc = {}
    contagem = {}
    aulas_md = []

    # ---------------- Português ----------------
    pt_units = bank_units(os.path.join(ROOT, "bancos", "portugues-reuso.json"), PT_TOPICS)
    extra_pt = json.load(open(os.path.join(ROOT, "drafts", "autais-portugues.json"), encoding="utf-8"))
    extra_by = {u["topic_key"]: u["questions"] for u in extra_pt["unidades"]}
    topics = [{"key": k, "title": t, "position": i + 1, "priority": "OFICIAL"} for i, (k, t) in enumerate(PT_TOPICS)]
    lessons = []
    n_pt = 0
    for pos, (key, title, qs) in enumerate(pt_units, start=1):
        extra = extra_by.get(key, [])
        allq = [q_from_bank(q, key) for q in qs] + [q_from_author(q, key, "POR-AUTORAL", "Português") for q in extra]
        n_pt += len(allq)
        md = aux_lessons.get(title, "")
        md = clean_markdown(md)
        md = re.sub(r"^#\s*Aula\s*\d+\s*[—-]\s*", f"# {key} — ", md, flags=re.M)
        md += f"\n\n## Fonte\n\nAcervo APROVA do curso Auxiliar Administrativo — Trindade/PE 2026, revisto para o Anexo II.F do Edital 001/2026 (Igeduc).\n"
        lessons.append({
            "title": f"{key} — {title}",
            "position": pos,
            "content_markdown": md.strip(),
            "topic_keys": [key],
            "questions": allq,
        })
        vinc[f"{key}"] = [q["id"] for q in allq]
        aulas_md.append((key, title, md, [q["id"] for q in allq]))
    subjects.append({
        "title": "Língua Portuguesa",
        "position": 1,
        "exam_weight_percent": 20.0,
        "topics": topics,
        "lessons": lessons,
    })
    contagem["Português"] = n_pt

    # ---------------- Informática ----------------
    inf_units = bank_units(os.path.join(ROOT, "bancos", "informatica-reuso.json"), INF_TOPICS)
    extra_inf = json.load(open(os.path.join(ROOT, "drafts", "autais-informatica.json"), encoding="utf-8"))
    extra_by = {u["topic_key"]: u["questions"] for u in extra_inf["unidades"]}
    topics = [{"key": k, "title": t, "position": i + 1, "priority": "OFICIAL"} for i, (k, t) in enumerate(INF_TOPICS)]
    lessons = []
    n_inf = 0
    for pos, (key, title, qs) in enumerate(inf_units, start=1):
        extra = extra_by.get(key, [])
        allq = [q_from_bank(q, key) for q in qs] + [q_from_author(q, key, "INF-AUTORAL", "Informática") for q in extra]
        n_inf += len(allq)
        md = aux_lessons.get(title, "")
        md = clean_markdown(md)
        md = re.sub(r"^#\s*Aula\s*\d+\s*[—-]\s*", f"# {key} — ", md, flags=re.M)
        md += f"\n\n## Fonte\n\nAcervo APROVA do curso Auxiliar Administrativo — Trindade/PE 2026, revisto para o Anexo II.F do Edital 001/2026 (Igeduc).\n"
        lessons.append({
            "title": f"{key} — {title}",
            "position": pos,
            "content_markdown": md.strip(),
            "topic_keys": [key],
            "questions": allq,
        })
        vinc[f"{key}"] = [q["id"] for q in allq]
        aulas_md.append((key, title, md, [q["id"] for q in allq]))
    subjects.append({
        "title": "Informática",
        "position": 2,
        "exam_weight_percent": 20.0,
        "topics": topics,
        "lessons": lessons,
    })
    contagem["Informática"] = n_inf

    # ---------------- CTB e CONTRAN ----------------
    for prefix, disciplina, parent_defs, weight, position in [
        # exam_weight_percent define a distribuição de QUESTÕES do "simulado completo"
        # do aplicativo (mock_exams.go, distributeQuestionCounts). O edital distribui
        # 10/10/15/15 em 50 questões, logo 20/20/30/30, como no Auxiliar Administrativo.
        # A pontuação do edital (2,0/1,4/2,7/1,7 por acerto) fica em corrigir_simulado.py.
        ("CTB", "CTB", CTB_PARENTS, 30.0, 3),
        ("CON", "CONTRAN", CON_PARENTS, 30.0, 4),
    ]:
        index = json.load(open(os.path.join(ROOT, "briefs", "_indice.json"), encoding="utf-8"))
        itens = [i for i in index if i["disciplina"] == disciplina]
        topics = []
        pos = 0
        for pkey, ptitle, ppos, children in parent_defs:
            topics.append({"key": pkey, "title": ptitle, "position": ppos, "priority": "OFICIAL"})
            pos = ppos
        lessons = []
        n = 0
        leaf_pos = 0
        for it in itens:
            lid = it["lote"]
            path = os.path.join(ROOT, "drafts", lid + ".json")
            if not os.path.exists(path):
                if parcial:
                    continue
                raise SystemExit(f"lote ausente: {path}")
            data = json.load(open(path, encoding="utf-8"))
            md = clean_markdown(data["lesson"]["content_markdown"])
            qs = [q_from_author(q, it["topic"], lid, disciplina) for q in data["questions"]]
            n += len(qs)
            leaf_pos += 1
            parent = next(p for p, _, _, ch in parent_defs if it["topic"] in ch)
            topics.append({
                "key": it["topic"],
                "parent_key": parent,
                "title": data["lesson"]["title"].split("—", 1)[-1].strip() if "—" in data["lesson"]["title"] else data["lesson"]["title"],
                "position": leaf_pos + 100,
                "priority": "OFICIAL",
            })
            lessons.append({
                "title": data["lesson"]["title"],
                "position": len(lessons) + 1,
                "content_markdown": md,
                "topic_keys": [it["topic"]],
                "questions": qs,
            })
            vinc[it["topic"]] = [q["id"] for q in qs]
            aulas_md.append((lid, data["lesson"]["title"], md, [q["id"] for q in qs]))
        subjects.append({
            "title": "Conhecimentos Profissionais — Código de Trânsito Brasileiro" if prefix == "CTB" else "Resoluções do CONTRAN",
            "position": position,
            "exam_weight_percent": weight,
            "topics": topics,
            "lessons": lessons,
        })
        contagem["CTB" if prefix == "CTB" else "CONTRAN"] = n

    subjects = [s for s in subjects if s["lessons"]]
    if parcial:
        for s in subjects:
            s.pop("exam_weight_percent", None)
    payload = {
        "schema_version": 3,
        "course": {
            "title": "Agente de Trânsito — Trindade/PE 2026",
            "slug": "agente-transito-trindade-pe-2026" + ("-parcial" if parcial else ""),
            "description": "Preparatório completo para o cargo de Agente de Trânsito do Concurso Público de Trindade/PE (Edital 001/2026, banca Igeduc), com aulas breves, carrosséis de questões e simulados na proporção 10/10/15/15.",
            "is_published": False,
            "module_slug": "agente-transito",
        },
        "subjects": subjects,
    }
    nome = "agente-transito-trindade-pe-2026" + ("-parcial" if parcial else "") + ".json"
    interno = {
        "course": payload["course"],
        "subjects": [
            {
                "title": s["title"],
                "position": s["position"],
                "weight": s.get("exam_weight_percent"),
                "lessons": [
                    {"key": l["topic_keys"][0], "title": l["title"],
                     "content_markdown": l["content_markdown"],
                     "questions": [
                         {"id": q["id"], "topic_key": q["topic_key"], "statement": q["statement"],
                          "options": q["options"], "explanation": q["explanation"],
                          "difficulty": q["difficulty"], "device": q["device"]}
                         for q in l["questions"]
                     ]}
                    for l in s["lessons"]
                ],
            }
            for s in subjects
        ],
    }
    with open(os.path.join(OUT_VAL, "banco-consolidado.json"), "w", encoding="utf-8") as fh:
        json.dump(interno, fh, ensure_ascii=False, indent=1)

    manifest_payload = json.loads(json.dumps(payload, ensure_ascii=False))
    for subject in manifest_payload["subjects"]:
        for lesson in subject["lessons"]:
            lesson["questions"] = [
                {
                    "statement": q["statement"],
                    "explanation": q["explanation"],
                    "options": q["options"],
                    "source": q["source"],
                    "difficulty": q["difficulty"],
                    "review_status": q["review_status"],
                    "topic_keys": [q["topic_key"]],
                }
                for q in lesson["questions"]
            ]
    with open(os.path.join(OUT_MANIFEST, nome), "w", encoding="utf-8") as fh:
        json.dump(manifest_payload, fh, ensure_ascii=False, indent=1)

    if not parcial:
        # Variante para o importador do release vivo, que usa DisallowUnknownFields e
        # NÃO conhece exam_weight_percent (rejeita o manifesto completo com
        # "unknown field"). Idêntica ao manifesto completo, sem os pesos. Os pesos
        # 20/20/30/30 são gravados depois da importação por ferramentas/pos_importacao_pesos.sql.
        producao = json.loads(json.dumps(manifest_payload, ensure_ascii=False))
        for subject in producao["subjects"]:
            subject.pop("exam_weight_percent", None)
        with open(os.path.join(OUT_MANIFEST, "agente-transito-trindade-pe-2026.producao.json"), "w", encoding="utf-8") as fh:
            json.dump(producao, fh, ensure_ascii=False, indent=1)

    with open(os.path.join(OUT_VINC, "aulas-carrossel.json"), "w", encoding="utf-8") as fh:
        json.dump(vinc, fh, ensure_ascii=False, indent=1)

    for lid, title, md, ids in aulas_md:
        with open(os.path.join(OUT_AULAS, lid + ".md"), "w", encoding="utf-8") as fh:
            if md.lstrip().startswith("# "):
                fh.write(f"{md}\n\n## Carrossel\n\n")
            else:
                fh.write(f"# {title}\n\n{md}\n\n## Carrossel\n\n")
            fh.write("\n".join(f"- {i}" for i in ids))
            fh.write("\n")

    with open(os.path.join(OUT_VAL, "contagem.json"), "w", encoding="utf-8") as fh:
        json.dump(contagem, fh, ensure_ascii=False, indent=1)
    print(contagem, "total", sum(contagem.values()))
    print("aulas:", sum(len(s["lessons"]) for s in subjects))


if __name__ == "__main__":
    main()
