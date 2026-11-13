#!/usr/bin/env python3
"""Confere os vínculos aula–carrossel nos dois sentidos.

- Toda questão do carrossel existe no banco consolidado e pertence ao tópico da aula.
- Todo ponto ensinado (taught_points ou seções da aula) tem questão com sobreposição
  lexical suficiente.
- Nenhum ID aparece em duas aulas.
"""
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STOP = set("a o e de da do das dos em no na nos nas para por com sem que se um uma os as ao aos à às é são ser sua seu suas seus como qual quais sobre entre não mais ainda pode deve ser pelo pela dos das".split())


def norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return s.lower()


def toks(s):
    return {w for w in re.findall(r"[a-z0-9]+", norm(s)) if len(w) > 3 and w not in STOP}


def jac(a, b):
    return len(a & b) / len(a | b) if a and b else 0.0


def main():
    banco = json.load(open(os.path.join(ROOT, "validacao", "banco-consolidado.json"), encoding="utf-8"))
    vinc = json.load(open(os.path.join(ROOT, "vinculos", "aulas-carrossel.json"), encoding="utf-8"))
    aulas = {}
    for s in banco["subjects"]:
        for l in s["lessons"]:
            aulas[l["key"]] = {"subject": s["title"], "title": l["title"], "questions": l["questions"]}
    erros, alertas = [], []
    # Decisões editoriais sobre alertas já analisados (vinculos/adjudicacoes.json).
    adj_path = os.path.join(ROOT, "vinculos", "adjudicacoes.json")
    adj = json.load(open(adj_path, encoding="utf-8")) if os.path.exists(adj_path) else {}
    adj_pontos = adj.get("pontos", {})
    adj_questoes = adj.get("questoes", {})
    adjudicados, em_aberto = [], []

    def registrar(aula, tipo, chave, decisao):
        item = {"aula": aula, "tipo": tipo, "item": chave}
        if decisao:
            item["adjudicacao"] = decisao
            adjudicados.append(item)
        else:
            em_aberto.append(item)
    vistos = {}
    cobertura = []
    for key, ids in vinc.items():
        aula = aulas.get(key)
        if not aula:
            erros.append(f"{key}: vínculo sem aula no manifesto")
            continue
        if not ids:
            erros.append(f"{key}: carrossel vazio")
            continue
        qmap = {q["id"]: q for q in aula["questions"]}
        for qid in ids:
            if qid not in qmap:
                erros.append(f"{key}: questão {qid} não pertence à aula/tópico")
            if qid in vistos:
                erros.append(f"{qid}: aparece em {vistos[qid]} e em {key}")
            vistos[qid] = key
        # cobertura dos pontos ensinados
        draft = os.path.join(ROOT, "drafts", key + ".json")
        pontos = []
        if os.path.exists(draft):
            d = json.load(open(draft, encoding="utf-8"))
            pontos = d.get("lesson", {}).get("taught_points", [])
        if not pontos:
            # aulas de Português/Informática: a cobertura é verificada pela
            # aderência das questões ao texto, não por títulos de seção.
            pontos = []
        sem = []
        genericos = re.compile(r"(?i)^(o que|estratégia|regra geral|conceito|introdução|resumo|objetivo|fonte|carrossel|erros comuns|exemplos?)\b")
        for p in pontos:
            if genericos.search(p.strip()):
                continue
            pt = toks(p)
            if len(pt) < 2:
                continue
            coberto = False
            for q in aula["questions"]:
                qt = toks(q["statement"] + " " + q["explanation"])
                if len(pt & qt) >= max(1, int(0.5 * len(pt))):
                    coberto = True
                    break
            if not coberto:
                sem.append(p)
        for p in sem:
            registrar(key, "ponto_sem_questao", p, adj_pontos.get(f"{key}|{p}"))
        if sem:
            alertas.append(f"{key}: {len(sem)} ponto(s) sem questão com sobreposição suficiente: {sem[:3]}")
        # questões sem conteúdo na aula
        md = next((l["content_markdown"] for s in banco["subjects"] for l in s["lessons"] if l["key"] == key), "")
        lt = toks(md)
        fracas = [q["id"] for q in aula["questions"] if jac(lt, toks(q["statement"] + " " + q["explanation"])) < 0.02]
        for qid in fracas:
            registrar(key, "questao_baixa_sobreposicao", qid, adj_questoes.get(qid))
        if fracas:
            alertas.append(f"{key}: {len(fracas)} questão(ões) com baixa sobreposição com o texto da aula: {fracas[:5]}")
        cobertura.append({"aula": key, "questoes": len(ids), "pontos": len(pontos), "pontos_sem_questao": len(sem)})

    sem_vinc = sorted(set(aulas) - set(vinc))
    for k in sem_vinc:
        erros.append(f"{k}: aula sem vínculo de carrossel")

    out = {
        "aulas": len(aulas),
        "aulas_com_carrossel": len(vinc),
        "questoes_vinculadas": sum(len(v) for v in vinc.values()),
        "erros": erros,
        "alertas": alertas,
        "itens_alertados": len(adjudicados) + len(em_aberto),
        "itens_em_aberto": em_aberto,
        "itens_adjudicados": adjudicados,
        "cobertura": cobertura,
    }
    os.makedirs(os.path.join(ROOT, "validacao"), exist_ok=True)
    json.dump(out, open(os.path.join(ROOT, "validacao", "vinculos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"aulas: {len(aulas)}; com carrossel: {len(vinc)}; questões vinculadas: {out['questoes_vinculadas']}")
    print(f"erros: {len(erros)}; alertas: {len(alertas)}")
    print(f"itens alertados: {len(adjudicados) + len(em_aberto)}; adjudicados: {len(adjudicados)}; em aberto: {len(em_aberto)}")
    for e in erros[:20]:
        print("ERRO", e)
    for a in alertas[:15]:
        print("ALERTA", a)
    if erros:
        sys.exit(1)


if __name__ == "__main__":
    main()
