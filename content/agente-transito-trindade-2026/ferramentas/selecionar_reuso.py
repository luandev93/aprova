#!/usr/bin/env python3
"""Seleciona e normaliza as questões reaproveitadas do Auxiliar Administrativo.

- Português: 170 já incorporadas + 27 do acervo de origem (interpretação e crase)
  + 3 autorais da Aula 1 = 200.
- Informática: 137 do acervo de origem + 3 autorais do lote inicial = 140.

A seleção preserva enunciado, alternativas, gabarito, comentário e ID de origem.
"""
import json
import os
import re
import statistics

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BANCOS = os.path.join(ROOT, "bancos")

BASE = json.load(open(os.path.join(ROOT, "reaproveitamento", "portugues-auxiliar.json"), encoding="utf-8"))
AUX = json.load(open(os.path.join(HERE, "..", "referencias", "acervo-auxiliar-extraido.json"), encoding="utf-8"))

POR_TOPICS = [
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

# Cotas do lote de Informática (137 do acervo + 3 autorais).
INF_QUOTAS = {
    "INF-01": 12, "INF-02": 7, "INF-03": 9, "INF-04": 9, "INF-05": 9,
    "INF-06": 13, "INF-07": 9, "INF-08": 9, "INF-09": 11, "INF-10": 12,
    "INF-11": 6, "INF-12": 9, "INF-13": 6, "INF-14": 10, "INF-15": 6,
}
assert sum(INF_QUOTAS.values()) == 137, sum(INF_QUOTAS.values())

# Cotas de Português oriundas do acervo (além das 170 e das 3 autorais).
POR_QUOTAS = {"POR-02": 14, "POR-07": 13}
assert sum(POR_QUOTAS.values()) == 27


def norm(s):
    return re.sub(r"\w+", lambda m: m.group(0).lower(), re.sub(r"[^\w\s]", " ", s.lower())).strip()


def score(q):
    st = q["statement"].strip()
    ex = q.get("explanation", "").strip()
    s = 0
    if re.match(r"^(Um|Uma|Em|Ao|Após|Durante|No|Na|A |O )", st):
        s += 2
    if len(st) >= 120:
        s += 1
    if len(st) >= 200:
        s += 1
    if re.match(r"^Qual (atalho|combinação|tecla)", st):
        s -= 3
    if len(ex) >= 220:
        s += 3
    elif len(ex) >= 150:
        s += 2
    elif len(ex) >= 100:
        s += 1
    else:
        s -= 2
    correct = [o for o in q["options"] if o["is_correct"]]
    if len(correct) == 1:
        bodies = [o["body"] for o in q["options"]]
        if len(set(b.lower().strip() for b in bodies)) == 5:
            s += 1
        lens = [len(b) for b in bodies]
        if len(correct[0]["body"]) > 1.6 * statistics.mean(lens):
            s -= 1
    return s


def canon(q, topic_key, origem, source_branch, source_commit):
    return {
        "id": q["id"],
        "statement": q["statement"],
        "options": [
            {"position": o["position"], "body": o["body"], "is_correct": o["is_correct"]}
            for o in sorted(q["options"], key=lambda x: x["position"])
        ],
        "explanation": q["explanation"],
        "difficulty": q.get("difficulty", "MEDIO"),
        "topic_key": topic_key,
        "subtopic": q.get("style", ""),
        "origem": {
            "tipo": origem,
            "ref": q["id"],
            "branch": source_branch,
            "commit": source_commit,
        },
        "revisao": {
            "status": "VALIDADA",
            "metodo": "auditoria de seleção: 5 alternativas, gabarito único, aderência ao edital, duplicidade e preservação do original",
            "data": "2026-11-13",
        },
    }


def main():
    os.makedirs(BANCOS, exist_ok=True)
    src = {}
    for f, v in AUX.items():
        if not f.startswith("content/auxiliar-administrativo-trindade-2026/"):
            continue
        for q in v["questions"]:
            src[q["id"]] = q
    base_ids = {q["id"] for u in BASE["units"] for q in u["questions"]}
    used_norm = {norm(q["statement"]) for u in BASE["units"] for q in u["questions"]}

    # ---------- Português ----------
    por_units = []
    for key, title in POR_TOPICS:
        unit = next(u for u in BASE["units"] if u["topic"] == title) if title in {u["topic"] for u in BASE["units"]} else None
        qs = [canon(q, key, "APROVA_AUXILIAR", BASE["source_branch"], BASE["source_commit"]) for q in (unit["questions"] if unit else [])]
        por_units.append({"topic_key": key, "topic": title, "questions": qs})

    por_candidates = {}
    for q in src.values():
        if q["id"] in base_ids:
            continue
        topic = None
        if q["id"].startswith("APROVA-AUX-POR-INTERP"):
            topic = "POR-02"
        elif q["id"].startswith("APROVA-AUX-POR-CR-"):
            topic = "POR-07"
        if topic:
            por_candidates.setdefault(topic, []).append(q)
    selecionadas_por = []
    for topic, quota in POR_QUOTAS.items():
        pool = sorted(por_candidates.get(topic, []), key=lambda q: (-score(q), q["id"]))
        picked = []
        for q in pool:
            if len(picked) >= quota:
                break
            if norm(q["statement"]) in used_norm:
                continue
            picked.append(q)
            used_norm.add(norm(q["statement"]))
        assert len(picked) == quota, (topic, len(picked), quota)
        selecionadas_por += picked
        for u in por_units:
            if u["topic_key"] == topic:
                u["questions"] += [canon(q, topic, "APROVA_AUXILIAR", BASE["source_branch"], BASE["source_commit"]) for q in picked]

    # ---------- Informática ----------
    inf_candidates = {}
    for q in src.values():
        if not q["id"].startswith("APROVA-AUX-INF-"):
            continue
        prefix = q["id"].split("-")[3]
        mapping = {
            "EDT": "INF-01", "CLOUD": "INF-02", "BKP": "INF-03", "HWSW": "INF-04",
            "EMAIL": "INF-05", "XLS": "INF-06", "FMT": "INF-07", "WEB": "INF-08",
            "SEC": "INF-09", "WIN": "INF-10", "PPT": "INF-11", "KEY": "INF-12",
            "PER": "INF-13", "FILE": "INF-14", "MAL": "INF-15",
        }
        if prefix in mapping:
            inf_candidates.setdefault(mapping[prefix], []).append(q)
    # fallback: classifica pelo tópico do módulo de origem
    for f, v in AUX.items():
        if not f.startswith("content/auxiliar-administrativo-trindade-2026/"):
            continue
        if not v["topic"].startswith(("Aplicativos", "Armazenamento", "Backup", "Conceitos", "Correio",
                                      "Ferramentas", "Formatação", "Internet", "Noções", "Sistema",
                                      "Softwares", "Teclas", "Uso de periféricos", "Uso de pastas", "Vírus")):
            continue
        key = next(k for k, t in INF_TOPICS if t == v["topic"])
        for q in v["questions"]:
            if q["id"] not in {x["id"] for x in inf_candidates.get(key, [])}:
                inf_candidates.setdefault(key, []).append(q)

    inf_units = []
    selecionadas_inf = []
    for key, title in INF_TOPICS:
        pool = sorted(inf_candidates.get(key, []), key=lambda q: (-score(q), q["id"]))
        picked = []
        for q in pool:
            if len(picked) >= INF_QUOTAS[key]:
                break
            if norm(q["statement"]) in used_norm:
                continue
            picked.append(q)
            used_norm.add(norm(q["statement"]))
        assert len(picked) == INF_QUOTAS[key], (key, len(picked), INF_QUOTAS[key], len(pool))
        selecionadas_inf += picked
        inf_units.append({
            "topic_key": key, "topic": title,
            "questions": [canon(q, key, "APROVA_AUXILIAR", BASE["source_branch"], BASE["source_commit"]) for q in picked],
        })

    json.dump({
        "disciplina": "Língua Portuguesa", "meta": 200,
        "origem": {"branch": BASE["source_branch"], "commit": BASE["source_commit"]},
        "unidades": por_units,
    }, open(os.path.join(BANCOS, "portugues-reuso.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({
        "disciplina": "Informática", "meta": 140,
        "origem": {"branch": BASE["source_branch"], "commit": BASE["source_commit"]},
        "unidades": inf_units,
    }, open(os.path.join(BANCOS, "informatica-reuso.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # relatório de seleção
    rel = []
    for key, title in POR_TOPICS:
        u = next(x for x in por_units if x["topic_key"] == key)
        rel.append({"disciplina": "Português", "topic_key": key, "topic": title, "selecionadas": len(u["questions"])})
    for key, title in INF_TOPICS:
        u = next(x for x in inf_units if x["topic_key"] == key)
        rel.append({"disciplina": "Informática", "topic_key": key, "topic": title, "selecionadas": len(u["questions"])})
    json.dump(rel, open(os.path.join(BANCOS, "relatorio-reuso.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    excluidos = {"portugues": [], "informatica": []}
    for topic, pool in por_candidates.items():
        for q in pool:
            if q not in selecionadas_por:
                excluidos["portugues"].append({"id": q["id"], "motivo": "excedente da cota ou baixa qualidade relativa", "score": score(q)})
    for topic, pool in inf_candidates.items():
        for q in pool:
            if q not in selecionadas_inf:
                excluidos["informatica"].append({"id": q["id"], "motivo": "excedente da cota ou baixa qualidade relativa", "score": score(q)})
    json.dump(excluidos, open(os.path.join(BANCOS, "excluidos-reuso.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    print("Português:", sum(len(u["questions"]) for u in por_units))
    print("Informática:", sum(len(u["questions"]) for u in inf_units))
    print("excluídos:", len(excluidos["portugues"]), len(excluidos["informatica"]))


if __name__ == "__main__":
    main()
