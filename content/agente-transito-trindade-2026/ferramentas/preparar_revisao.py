#!/usr/bin/env python3
"""Prepara a revisão cega dos lotes autorais.

Embaralha as alternativas com semente derivada do ID (reproduzível), grava a
prova sem gabarito em `revisao/cega/` e a chave privada em `revisao/chaves/`.
A ordem embaralhada é a que será usada no manifesto final.
"""
import hashlib
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DRAFTS = os.path.join(ROOT, "drafts")
BASE = os.path.join(ROOT, "revisao")


def seed_for(qid):
    return int(hashlib.sha256(qid.encode("utf-8")).hexdigest()[:8], 16)


def main():
    only = set(sys.argv[1:])
    os.makedirs(os.path.join(BASE, "cega"), exist_ok=True)
    os.makedirs(os.path.join(BASE, "chaves"), exist_ok=True)
    index = json.load(open(os.path.join(ROOT, "briefs", "_indice.json"), encoding="utf-8"))
    feitos = 0
    for it in index:
        lid = it["lote"]
        if only and lid not in only:
            continue
        path = os.path.join(DRAFTS, lid + ".json")
        if not os.path.exists(path):
            print("ausente:", lid)
            continue
        data = json.load(open(path, encoding="utf-8"))
        cega = []
        chave = {}
        for q in data["questions"]:
            opts = list(enumerate(q["options"]))
            rnd = random.Random(seed_for(q["id"]))
            rnd.shuffle(opts)
            cega.append({
                "id": q["id"],
                "statement": q["statement"],
                "options": [o[1] for o in opts],
            })
            chave[q["id"]] = {
                "correct_index": next(i for i, (orig, _body) in enumerate(opts) if orig == q["correct_index"]),
                "original_order": [o[0] for o in opts],
            }
        json.dump({"lote": lid, "questions": cega},
                  open(os.path.join(BASE, "cega", lid + ".json"), "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
        json.dump(chave, open(os.path.join(BASE, "chaves", lid + ".json"), "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
        feitos += 1
    print("lotes preparados:", feitos)
    print("pasta:", BASE)


if __name__ == "__main__":
    main()
