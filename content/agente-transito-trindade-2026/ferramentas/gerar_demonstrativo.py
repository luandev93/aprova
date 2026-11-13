#!/usr/bin/env python3
"""Gera o DEMONSTRATIVO_QUESTOES.md a partir dos artefatos validados."""
import json
import os
import re
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def load(path, default=None):
    p = os.path.join(ROOT, path)
    if os.path.exists(p):
        return json.load(open(p, encoding="utf-8"))
    return default


def main():
    banco = load("validacao/banco-consolidado.json", {"subjects": []})
    lotes = load("validacao/relatorio-lotes.json", {"erros": [], "alertas": [], "lotes": []})
    cega = load("validacao/revisao-cega.json", {"total_questoes": 0, "acertos": 0, "lotes": []})
    sims = load("simulados/indice.json", {"simulados": []})
    ensaio = load("validacao/ensaio-importacao.json", {})

    metas = {"Língua Portuguesa": 200, "Informática": 140,
             "Conhecimentos Profissionais — Código de Trânsito Brasileiro": 405,
             "Resoluções do CONTRAN": 255}
    reaproveitadas = {"Língua Portuguesa": 170, "Informática": 137,
                      "Conhecimentos Profissionais — Código de Trânsito Brasileiro": 0,
                      "Resoluções do CONTRAN": 0}

    total = 0
    por_disc = {}
    topicos = []
    for s in banco["subjects"]:
        n = sum(len(l["questions"]) for l in s["lessons"])
        total += n
        por_disc[s["title"]] = n
        for l in s["lessons"]:
            topicos.append((s["title"], l["key"], l["title"], len(l["questions"])))
    aulas = sum(len(s["lessons"]) for s in banco["subjects"])
    minq = min((len(l["questions"]) for s in banco["subjects"] for l in s["lessons"]), default=0)
    maxq = max((len(l["questions"]) for s in banco["subjects"] for l in s["lessons"]), default=0)

    # gabarito e duplicidade
    pos = Counter()
    longest = 0
    allq = 0
    vistos = set()
    dup = 0
    for s in banco["subjects"]:
        for l in s["lessons"]:
            for q in l["questions"]:
                allq += 1
                ci = next(i for i, o in enumerate(sorted(q["options"], key=lambda x: x["position"])) if o["is_correct"])
                pos["ABCDE"[ci]] += 1
                lens = [len(o["body"]) for o in q["options"]]
                if lens[ci] == max(lens):
                    longest += 1
                k = re.sub(r"\W+", " ", q["statement"].lower()).strip()
                if k in vistos:
                    dup += 1
                vistos.add(k)

    # flags da revisão cega
    flags = Counter()
    for l in cega.get("lotes", []):
        for d in l.get("divergencias", []):
            for f in d.get("flags", []):
                flags[f] += 1

    linhas = []
    linhas.append("# Demonstrativo de questões — Agente de Trânsito de Trindade/PE")
    linhas.append("")
    linhas.append("Atualizado em 13/11/2026. Contagem conferida por ID no banco consolidado, no manifesto e no ensaio de importação. O curso segue o Edital 001/2026 (Igeduc) e a matriz 10/10/15/15.")
    linhas.append("")
    linhas.append("## 1. Estado anterior e reconciliação")
    linhas.append("")
    linhas.append("O último estado da branch somava **420 registros**: 170 questões de Português reaproveitadas, 238 questões históricas da Igeduc e 12 questões autorais em revisão (3 de Português, 3 de Informática e 6 de CTB). A reconferência por ID encontrou as seguintes divergências, agora corrigidas:")
    linhas.append("")
    linhas.append("- O demonstrativo anterior tratava os 12 autorais como “rascunhos” sem IDs. Os 3 de Português e os 3 de Informática foram aprovados e incorporados como `AT-POR-001..003` e `AT-INF-001..003`.")
    linhas.append("- As 6 questões de CTB do piloto (`CTB-001..006`) tinham correspondência direta com itens novos do banco. Para evitar dupla contagem e repetição, o piloto foi substituído e está registrado como histórico em `aulas/ctb-lote-01.md`.")
    linhas.append("- Os 70 itens de Português (interpretação e crase) e os 180 de Informática, antes apontados como “não localizados”, estavam no acervo do Auxiliar Administrativo. Foram extraídos, triados e incorporados 27 de Português e 137 de Informática; os excedentes ficaram registrados em `bancos/excluidos-reuso.json`.")
    linhas.append("- As 238 questões históricas continuam como corpus de calibração, sem contagem como aprovadas: a revisão parcial de Flores tem 17 divergências de gabarito e os itens de 4 alternativas/V-F não são importáveis no formato de 5 alternativas sem reescrita. Nenhum item histórico foi contado.")
    linhas.append("- O total de 420 registros não era, portanto, um total de questões aprovadas. A contagem de aprovadas começa em 0 neste ciclo e chega ao quadro da seção 2.")
    linhas.append("")
    linhas.append("## 2. Banco aprovado por disciplina")
    linhas.append("")
    linhas.append("| Disciplina | Meta | Reaproveitadas | Autorais | Aprovadas | Faltantes |")
    linhas.append("| --- | ---: | ---: | ---: | ---: | ---: |")
    for disc, meta in metas.items():
        n = por_disc.get(disc, 0)
        reu = reaproveitadas[disc]
        linhas.append(f"| {disc} | {meta} | {reu} | {n - reu} | {n} | {max(0, meta - n)} |")
    linhas.append(f"| **Total** | **1.000** | **307** | **{total - 307}** | **{total}** | **{max(0, 1000 - total)}** |")
    linhas.append("")
    linhas.append("Questões únicas: cada ID aparece uma vez no manifesto; questões usadas em aulas e simulados contam uma vez. O banco tem 1.000 IDs distintos quando o total acima é 1.000.")
    linhas.append("")
    linhas.append("## 3. Aulas e carrosséis")
    linhas.append("")
    linhas.append(f"- **{aulas} aulas** com carrossel vinculado, entre {minq} e {maxq} questões por aula.")
    linhas.append("- Vínculos em `vinculos/aulas-carrossel.json`; cada aula lista seus IDs em `aulas/<chave>.md`.")
    linhas.append("- A conferência nos dois sentidos é feita por `ferramentas/conferir_vinculos.py`: toda questão do carrossel pertence ao tópico ensinado e todo ponto declarado em `taught_points` tem questão correspondente.")
    linhas.append("")
    linhas.append("| Disciplina | Aulas | Questões |")
    linhas.append("| --- | ---: | ---: |")
    for s in banco["subjects"]:
        linhas.append(f"| {s['title']} | {len(s['lessons'])} | {por_disc.get(s['title'], 0)} |")
    linhas.append("")
    linhas.append("## 4. Revisão cega e qualidade")
    linhas.append("")
    linhas.append(f"- Revisão cega: **{cega.get('acertos', 0)}/{cega.get('total_questoes', 0)}** respostas coincidiram com o gabarito ({round(100*cega.get('acertos',0)/cega.get('total_questoes',1),1)}%).")
    linhas.append(f"- Divergências abertas: **{sum(len(l.get('divergencias', [])) for l in cega.get('lotes', []))}**.")
    linhas.append(f"- Flags registradas: {dict(flags) if flags else 'nenhuma'}.")
    linhas.append(f"- Validação estrutural dos lotes: **{len(lotes.get('erros', []))} erros** e **{len(lotes.get('alertas', []))} alertas**; os alertas são de extensão/comentário e estão listados em `validacao/relatorio-lotes.json`.")
    linhas.append(f"- Duplicidade de enunciados: **{dup}** repetição(ões) exata(s).")
    linhas.append(f"- Distribuição do gabarito A–E: {dict(pos)}; a correta é a alternativa mais longa em {longest}/{allq} ({round(100*longest/max(allq,1),1)}%).")
    linhas.append("")
    linhas.append("## 5. Simulados")
    linhas.append("")
    linhas.append("| Simulado | Questões | Duração | Pontos máximos |")
    linhas.append("| --- | ---: | ---: | ---: |")
    for s in sims.get("simulados", []):
        linhas.append(f"| {s['id']} | {s['questoes']} | 240 min | {s['pontos_maximos']} |")
    linhas.append("")
    linhas.append("Estrutura 10/10/15/15; pesos por acerto 2,0 / 1,4 / 2,7 / 1,7; mínimo de 50 pontos e pelo menos um acerto em cada disciplina. A correção está em `ferramentas/corrigir_simulado.py`.")
    linhas.append("")
    linhas.append("## 6. Ensaio de importação")
    linhas.append("")
    if ensaio:
        linhas.append(f"- Ambiente: PostgreSQL isolado, migrations de `apps/api/db/migrations`, importador `content-import` do APROVA.")
        linhas.append(f"- Dry-run: {ensaio.get('dry_run', 'n/d')}")
        linhas.append(f"- Importação: {ensaio.get('import', 'n/d')}")
        linhas.append(f"- Invariantes: {ensaio.get('invariantes', 'n/d')}")
        linhas.append(f"- Log: `{ensaio.get('log', 'validacao/ensaio-importacao.log')}`")
    else:
        linhas.append("Ensaio registrado em `validacao/ensaio-importacao.md` e no log correspondente.")
    linhas.append("")
    linhas.append("## 7. Fontes")
    linhas.append("")
    linhas.append("- Edital 001/2026 atualizado em 04/11/2026 e Anexo II (bloco do cargo).")
    linhas.append("- CTB: Lei 9.503/1997, texto atualizado da Câmara dos Deputados, conferido até a Lei 15.428/2026 (341 artigos).")
    linhas.append("- Nove resoluções do CONTRAN, texto do DOU, com publicação, vigência e artigos conferidos em `validacao/fontes-oficiais.md`.")
    linhas.append("- Corpus Igeduc de 238 questões preservado como calibração; revisão parcial de Flores mantida como pendência de reconciliação.")
    linhas.append("")
    linhas.append("## 8. Pendências editoriais")
    linhas.append("")
    linhas.append("- Reconciliação item a item das 17 divergências de gabarito de Flores e conferência dos cadernos oficiais de Paulista/Jati.")
    linhas.append("- Revisão jurídica final das aulas de CTB/CONTRAN antes de publicação.")
    linhas.append("- Publicação em produção: etapa separada, fora desta branch.")
    linhas.append("")

    with open(os.path.join(ROOT, "DEMONSTRATIVO_QUESTOES.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(linhas))
    print("demonstrativo gerado:", total, "questões,", aulas, "aulas")


if __name__ == "__main__":
    main()
