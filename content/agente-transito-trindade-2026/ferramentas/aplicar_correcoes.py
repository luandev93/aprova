#!/usr/bin/env python3
"""Aplica correções editoriais pontuais a um lote autoral.

Formato de `revisao/correcoes/<lote>.json`:
{
  "lote": "CTB-06",
  "correcoes": [
    {"id": "AT-CTB-057", "options": ["...", "...", "...", "...", "..."],
     "correct_index": 2, "explanation": "opcional", "motivo": "..."}
  ]
}

Depois de aplicar, a resposta de revisão cega do lote é removida para que o
lote seja revisto.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CORR = os.path.join(ROOT, "revisao", "correcoes")


def main():
    only = set(sys.argv[1:])
    if not os.path.isdir(CORR):
        raise SystemExit("nenhuma pasta de correções")
    for name in sorted(os.listdir(CORR)):
        if not name.endswith(".json"):
            continue
        lid = name[:-5]
        if only and lid not in only:
            continue
        patch = json.load(open(os.path.join(CORR, name), encoding="utf-8"))
        path = os.path.join(ROOT, "drafts", lid + ".json")
        data = json.load(open(path, encoding="utf-8"))
        by_id = {q["id"]: q for q in data["questions"]}
        aplicadas = 0
        for c in patch.get("correcoes", []):
            q = by_id.get(c["id"])
            if not q:
                print("ID ausente:", c["id"])
                continue
            if "options" in c:
                if len(c["options"]) != 5:
                    raise SystemExit(f"{c['id']}: 5 alternativas obrigatórias")
                q["options"] = c["options"]
            if "correct_index" in c:
                q["correct_index"] = int(c["correct_index"])
            if "explanation" in c:
                q["explanation"] = c["explanation"]
            if "statement" in c:
                q["statement"] = c["statement"]
            if "device" in c:
                q["device"] = c["device"]
            aplicadas += 1
        json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        resp = os.path.join(ROOT, "revisao", "respostas", lid + ".json")
        if os.path.exists(resp):
            os.remove(resp)
        print(f"{lid}: {aplicadas} correção(ões) aplicada(s); revisão cega invalidada")


if __name__ == "__main__":
    main()
