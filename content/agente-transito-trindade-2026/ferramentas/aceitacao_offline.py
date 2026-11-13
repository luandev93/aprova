#!/usr/bin/env python3
"""Aceitação OFFLINE reproduzível: manifesto, quatro cadernos, gabaritos e correção.
Não acessa Firebase, API, homologação ou produção.
"""
import json
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "manifest/agente-transito-trindade-pe-2026.json").read_text(encoding="utf-8"))
draft = json.loads((ROOT / "drafts/autais-portugues.json").read_text(encoding="utf-8"))

def find_id(value, key):
    if isinstance(value, dict):
        if value.get("id") == key:
            return value
        for item in value.values():
            found = find_id(item, key)
            if found is not None:
                return found
    elif isinstance(value, list):
        for item in value:
            found = find_id(item, key)
            if found is not None:
                return found
    return None

assert manifest["schema_version"] == 3
assert manifest["course"]["slug"] == "agente-transito-trindade-pe-2026"
assert manifest["course"]["is_published"] is False
assert manifest["course"]["module_slug"] == "agente-transito"
subjects = manifest["subjects"]
assert len(subjects) == 4
lessons = [lesson for subject in subjects for lesson in subject["lessons"]]
questions = [q for lesson in lessons for q in lesson["questions"]]
assert len(lessons) == 88 and len(questions) == 1010
assert sum(len(q["options"]) for q in questions) == 5050
assert all(sum(bool(o["is_correct"]) for o in q["options"]) == 1 for q in questions)
assert all(len(l["questions"]) >= 1 for l in lessons)

questions_by_id = {}
for q in questions:
    qid = q["source"]["question_ref"]
    assert qid not in questions_by_id, f"ID repetido: {qid}"
    questions_by_id[qid] = q
assert len(questions_by_id) == 1010
assert find_id(draft, "AT-POR-001")["explanation"] == questions_by_id["AT-POR-001"]["explanation"], "manifesto desatualizado AT-POR-001"

quotas = {
    "Língua Portuguesa": (10, 2.0),
    "Informática": (10, 1.4),
    "Conhecimentos Profissionais — Código de Trânsito Brasileiro": (15, 2.7),
    "Resoluções do CONTRAN": (15, 1.7),
}
assert {s["title"]: s["exam_weight_percent"] for s in subjects} == {k: n*p for k,(n,p) in quotas.items()}
assert any("interpreta" in l["title"].lower() for l in lessons)
assert any("backup" in l["title"].lower() for l in lessons)

seen = set()
records = []
for i in range(1, 5):
    path = ROOT / f"simulados/simulado-{i:02d}.json"
    gabpath = ROOT / f"simulados/gabaritos/simulado-{i:02d}.json"
    sim = json.loads(path.read_text(encoding="utf-8"))
    gab = json.loads(gabpath.read_text(encoding="utf-8"))
    assert sim["id"] == gab["id"] == f"SIM-AT-{i:02d}"
    assert sim["question_count"] == 50 and sim["duration_minutes"] == 240
    assert len(sim["questions"]) == len(gab["answers"]) == 50
    assert {x["subject"]: (x["questions"], x["points_per_correct"]) for x in sim["structure"]} == quotas
    tally = Counter(q["subject"] for q in sim["questions"])
    assert tally == Counter({key: n for key, (n,p) in quotas.items()})
    assert abs(sum(n*p for n,p in quotas.values()) - 100) < 1e-9
    for q, answer in zip(sim["questions"], gab["answers"]):
        assert q["id"] not in seen, f"ID repetido entre simulados: {q['id']}"
        seen.add(q["id"])
        assert (q["position"], q["id"], q["subject"]) == (answer["position"], answer["id"], answer["subject"])
        source = questions_by_id[q["id"]]
        assert q["statement"] == source["statement"]
        assert q["options"] == [o["body"] for o in sorted(source["options"], key=lambda x: x["position"])]
        assert answer["explanation"] == source["explanation"]
        assert answer["correct_index"] == next(j for j,o in enumerate(sorted(source["options"], key=lambda x: x["position"])) if o["is_correct"])

    if i == 1:
        vectors = [
            ({"Língua Portuguesa":5, "Informática":5, "Conhecimentos Profissionais — Código de Trânsito Brasileiro":8, "Resoluções do CONTRAN":7}, 50.5, True),
            ({"Língua Portuguesa":0, "Informática":10, "Conhecimentos Profissionais — Código de Trânsito Brasileiro":15, "Resoluções do CONTRAN":15}, 80.0, False)
        ]
        for quota, points, approved in vectors:
            counts = Counter()
            answers = {}
            for item in gab["answers"]:
                sub = item["subject"]
                correct = item["correct_index"]
                if counts[sub] < quota[sub]:
                    answers[str(item["position"])] = correct
                    counts[sub] += 1
                else:
                    answers[str(item["position"])] = (correct+1)%5
            with tempfile.NamedTemporaryFile(mode="w", suffix=".json", encoding="utf-8") as temp:
                json.dump(answers,temp)
                temp.flush()
                result = subprocess.run([sys.executable,str(ROOT/"ferramentas/corrigir_simulado.py"),"--simulado",str(path),"--gabarito",str(gabpath),"--respostas",temp.name],capture_output=True,text=True,check=True)
                report = json.loads(result.stdout)
                assert report["pontos"] == points, (points,report["pontos"])
                assert report["criterio"]["aprovado"] is approved, (approved,report["criterio"])
    records.append({"simulado":sim["id"], "questoes":50, "minutos":240, "pontos_maximos":100,"distribuicao":dict(tally)})
assert len(seen) == 200

report = {
    "resultado": "PASS",
    "tipo": "execucao_offline; nao e E2E de API/UI",
    "manifesto": {"disciplinas":4,"aulas":88,"questoes":1010,"alternativas":5050,"publicado":False},
    "sincronizacao_AT_POR_001": "PASS",
    "simulados": records,
    "questoes_distintas_nos_cadernos":len(seen),
    "criterios_testados": ["50.5 pontos e 4 disciplinas: aprovado","80 pontos e Portugues zerado: reprovado"]
}
out = ROOT/"validacao/aceitacao-offline-ci.json"
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps(report,ensure_ascii=False,indent=2))
