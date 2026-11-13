#!/usr/bin/env python3
"""Corrige um simulado e verifica o critério de aprovação.

Uso:
  python3 corrigir_simulado.py --simulado simulados/simulado-01.json \
      --gabarito simulados/gabaritos/simulado-01.json \
      --respostas respostas.json [--saida resultado.json]

`respostas.json` tem a forma {"1": 0, "2": 3, ...}, usando a posição da
questão no caderno e o índice da alternativa escolhida (0 a 4).
"""
import argparse
import json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--simulado", required=True)
    ap.add_argument("--gabarito", required=True)
    ap.add_argument("--respostas", required=True)
    ap.add_argument("--saida")
    args = ap.parse_args()

    sim = json.load(open(args.simulado, encoding="utf-8"))
    gab = json.load(open(args.gabarito, encoding="utf-8"))
    resp = json.load(open(args.respostas, encoding="utf-8"))

    questoes = sim["questions"]
    respostas = gab["answers"]
    if sim["id"] != gab["id"] or len(questoes) != len(respostas):
        ap.error("o gabarito não corresponde ao caderno")
    for questao, item in zip(questoes, respostas):
        if any(questao[k] != item[k] for k in ("position", "id", "subject")):
            ap.error("o gabarito não corresponde ao caderno")
        if type(item["correct_index"]) is not int or not 0 <= item["correct_index"] < len(questao["options"]):
            ap.error("o gabarito contém um índice de alternativa inválido")

    pesos = {s["subject"]: s["points_per_correct"] for s in sim["structure"]}
    por_disciplina = {s["subject"]: {"questoes": s["questions"], "acertos": 0, "pontos": 0.0} for s in sim["structure"]}
    detalhe = []
    for item in respostas:
        pos = str(item["position"])
        escolha = resp.get(pos)
        acertou = type(escolha) is int and escolha == item["correct_index"]
        if acertou:
            por_disciplina[item["subject"]]["acertos"] += 1
        detalhe.append({"posicao": item["position"], "id": item["id"], "disciplina": item["subject"],
                        "resposta": escolha, "gabarito": item["correct_index"], "acertou": acertou})

    total = 0.0
    for disc, info in por_disciplina.items():
        info["pontos"] = round(info["acertos"] * pesos[disc], 2)
        total += info["pontos"]
    total = round(total, 2)
    criterio = {
        "minimo_pontos": 50,
        "pontos_atingidos": total >= 50,
        "um_acerto_por_disciplina": all(i["acertos"] >= 1 for i in por_disciplina.values()),
    }
    criterio["aprovado"] = criterio["pontos_atingidos"] and criterio["um_acerto_por_disciplina"]

    resultado = {
        "simulado": sim["id"],
        "total_questoes": len(gab["answers"]),
        "acertos": sum(i["acertos"] for i in por_disciplina.values()),
        "pontos": total,
        "por_disciplina": por_disciplina,
        "criterio": criterio,
        "detalhe": detalhe,
    }
    print(json.dumps({k: resultado[k] for k in ("simulado", "acertos", "pontos", "por_disciplina", "criterio")}, ensure_ascii=False, indent=1))
    if args.saida:
        json.dump(resultado, open(args.saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
