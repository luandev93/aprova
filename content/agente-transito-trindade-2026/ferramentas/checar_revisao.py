#!/usr/bin/env python3
"""Compara a revisão cega com o gabarito e produz a fila de adjudicação.

Uso: python3 checar_revisao.py [LOTE ...]
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BASE = os.path.join(ROOT, "revisao")
OUT = os.path.join(ROOT, "validacao")


def main():
    only = set(sys.argv[1:])
    index = json.load(open(os.path.join(ROOT, "briefs", "_indice.json"), encoding="utf-8"))
    # Decisões editoriais já tomadas: anexadas ao item, sem alterar o registro do revisor.
    adj_path = os.path.join(BASE, "adjudicacoes.json")
    adj = json.load(open(adj_path, encoding="utf-8")).get("itens", {}) if os.path.exists(adj_path) else {}
    resultados = []
    total = acertos = 0
    for it in index:
        lid = it["lote"]
        if only and lid not in only:
            continue
        kp = os.path.join(BASE, "chaves", lid + ".json")
        rp = os.path.join(BASE, "respostas", lid + ".json")
        dp = os.path.join(ROOT, "drafts", lid + ".json")
        if not (os.path.exists(kp) and os.path.exists(rp)):
            continue
        chave = json.load(open(kp, encoding="utf-8"))
        resp = json.load(open(rp, encoding="utf-8"))
        draft = json.load(open(dp, encoding="utf-8"))
        dq = {q["id"]: q for q in draft["questions"]}
        respostas = {a["id"]: a for a in resp.get("answers", [])}
        divergencias = []
        n = a = 0
        flags_lote = []
        for qid, k in chave.items():
            if qid not in respostas:
                divergencias.append({"id": qid, "tipo": "SEM_RESPOSTA_DO_REVISOR"})
                continue
            n += 1
            r = respostas[qid]
            if r.get("flags"):
                flags_lote.append({"id": qid, "flags": r["flags"], "justificativa": r.get("rationale", "")})
            if r.get("choice") == k["correct_index"]:
                a += 1
            else:
                q = dq[qid]
                orig = k["original_order"]
                opts = [q["options"][i] for i in orig]
                # a ordem da prova cega é a ordem de shuffled; reconstrói pelo índice
                divergencias.append({
                    "id": qid,
                    "tipo": "DIVERGENCIA",
                    "enunciado": q["statement"],
                    "alternativas": opts,
                    "gabarito_original": q["correct_index"],
                    "ordem_cega": orig,
                    "gabarito_na_ordem_cega": k["correct_index"],
                    "resposta_revisor": r.get("choice"),
                    "confianca": r.get("confidence"),
                    "flags": r.get("flags", []),
                    "justificativa": r.get("rationale", ""),
                    "comentario": q["explanation"],
                    "dispositivo": q.get("device"),
                })
        for item in divergencias + flags_lote:
            if item["id"] in adj:
                item["adjudicacao"] = adj[item["id"]]
        total += n
        acertos += a
        resultados.append({"lote": lid, "questoes": n, "acertos": a, "divergencias": divergencias, "flags": flags_lote})
        if divergencias:
            print(f"{lid}: {len(divergencias)} divergência(s) em {n}")
    os.makedirs(OUT, exist_ok=True)
    json.dump({
        "total_questoes": total,
        "acertos": acertos,
        "concordancia": round(acertos / total, 4) if total else None,
        "divergencias_em_aberto": [d["id"] for r in resultados for d in r["divergencias"] if d.get("adjudicacao", {}).get("status") != "resolvida"],
        "sinalizacoes_em_aberto": [f["id"] for r in resultados for f in r["flags"] if f.get("adjudicacao", {}).get("status") != "resolvida"],
        "lotes": resultados,
    }, open(os.path.join(OUT, "revisao-cega.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"total {total}; concordância {acertos}/{total} = {round(100*acertos/total,1) if total else 0}%")
    print("fila:", os.path.join(OUT, "revisao-cega.json"))


if __name__ == "__main__":
    main()
