#!/usr/bin/env python3
"""Gera quatro simulados completos (10/10/15/15) a partir do banco consolidado.

Cada simulado tem 50 questões, quatro horas de duração e pesos por acerto
2,0 / 1,4 / 2,7 / 1,7. As questões são únicas entre os quatro simulados.
"""
import json
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BANCO = os.path.join(ROOT, "validacao", "banco-consolidado.json")
OUT = os.path.join(ROOT, "simulados")
GAB = os.path.join(OUT, "gabaritos")

QUOTAS = [
    ("Língua Portuguesa", 10, 2.0),
    ("Informática", 10, 1.4),
    ("Conhecimentos Profissionais — Código de Trânsito Brasileiro", 15, 2.7),
    ("Resoluções do CONTRAN", 15, 1.7),
]
N_SIMULADOS = 4
SEED = 20261113


def pick(questions, n, used, topic_usage, rnd):
    """Seleciona n questões cobrindo o máximo de tópicos, sem repetir."""
    disponiveis = [q for q in questions if q["id"] not in used]
    por_topico = {}
    for q in disponiveis:
        por_topico.setdefault(q["topic_key"], []).append(q)
    for k in por_topico:
        por_topico[k].sort(key=lambda q: q["id"])
        rnd.shuffle(por_topico[k])
    escolhidas = []
    chaves = sorted(por_topico)
    rnd.shuffle(chaves)
    while len(escolhidas) < n:
        progresso = False
        for k in sorted(chaves, key=lambda key: topic_usage.get(key, 0)):
            if por_topico[k] and len(escolhidas) < n:
                escolhidas.append(por_topico[k].pop())
                topic_usage[k] = topic_usage.get(k, 0) + 1
                progresso = True
        if not progresso:
            break
    if len(escolhidas) < n:
        raise SystemExit(f"banco insuficiente: {len(escolhidas)} < {n}")
    return escolhidas


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(GAB, exist_ok=True)
    banco = json.load(open(BANCO, encoding="utf-8"))
    by_title = {s["title"]: s for s in banco["subjects"]}
    rnd = random.Random(SEED)
    usados = set()
    uso_por_disciplina = {title: {} for title, _, _ in QUOTAS}
    indice = []
    for i in range(1, N_SIMULADOS + 1):
        questoes = []
        for title, quota, peso in QUOTAS:
            subject = by_title[title]
            pool = [q for l in subject["lessons"] for q in l["questions"]]
            escolhidas = pick(pool, quota, usados, uso_por_disciplina[title], rnd)
            usados.update(q["id"] for q in escolhidas)
            for q in escolhidas:
                questoes.append({"subject": title, "weight": peso, **q})
        rnd.shuffle(questoes)
        simulado = {
            "id": f"SIM-AT-{i:02d}",
            "title": f"Simulado completo {i:02d} — Agente de Trânsito Trindade/PE 2026",
            "duration_minutes": 240,
            "question_count": len(questoes),
            "structure": [{"subject": t, "questions": n, "points_per_correct": p} for t, n, p in QUOTAS],
            "questions": [
                {"position": pos + 1, "id": q["id"], "subject": q["subject"], "statement": q["statement"],
                 "options": [o["body"] for o in sorted(q["options"], key=lambda x: x["position"])]}
                for pos, q in enumerate(questoes)
            ],
        }
        gabarito = {
            "id": simulado["id"],
            "answers": [
                {"position": pos + 1, "id": q["id"], "subject": q["subject"],
                 "correct_index": next(i for i, o in enumerate(sorted(q["options"], key=lambda x: x["position"])) if o["is_correct"]),
                 "explanation": q["explanation"], "device": q["device"]}
                for pos, q in enumerate(questoes)
            ],
        }
        json.dump(simulado, open(os.path.join(OUT, f"simulado-{i:02d}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        json.dump(gabarito, open(os.path.join(GAB, f"simulado-{i:02d}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        indice.append({"id": simulado["id"], "title": simulado["title"], "arquivo": f"simulado-{i:02d}.json",
                       "gabarito": f"gabaritos/simulado-{i:02d}.json", "questoes": len(questoes),
                       "pontos_maximos": round(sum(n * p for _, n, p in QUOTAS), 1)})
        print(simulado["id"], len(questoes), "questões")
    json.dump({"simulados": indice, "criterio": {"minimo_pontos": 50, "minimo_um_acerto_por_disciplina": True}},
              open(os.path.join(OUT, "indice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
