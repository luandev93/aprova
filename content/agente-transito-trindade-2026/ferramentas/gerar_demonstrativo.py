#!/usr/bin/env python3
"""Gera o DEMONSTRATIVO_QUESTOES.md a partir dos artefatos validados."""
import json
import os
import re
from collections import Counter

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
    ids_reaproveitados = {
        q["id"]
        for nome in ("portugues", "informatica")
        for unidade in load(f"bancos/{nome}-reuso.json")["unidades"]
        for q in unidade["questions"]
    }
    reaproveitadas = Counter()
    ids_vistos = set()
    vinculos = load("vinculos/aulas-carrossel.json", {})
    validacao_vinculos = load("validacao/vinculos.json", {})

    total = 0
    por_disc = {}
    for s in banco["subjects"]:
        n = sum(len(l["questions"]) for l in s["lessons"])
        total += n
        por_disc[s["title"]] = n
        for l in s["lessons"]:
            for q in l["questions"]:
                qid = q["id"]
                if qid in ids_vistos:
                    raise ValueError(f"ID repetido no banco consolidado: {qid}")
                ids_vistos.add(qid)
                if qid in ids_reaproveitados:
                    reaproveitadas[s["title"]] += 1
    total_reaproveitado = sum(reaproveitadas.values())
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
        for registro in l.get("flags", []) + l.get("divergencias", []):
            flags.update(registro.get("flags", []))
    revisadas = Counter()
    for lote in cega.get("lotes", []):
        revisadas[lote["lote"].split("-", 1)[0]] += lote["questoes"]
    total_revisadas = cega.get("total_questoes", 0)
    acertos_revisao = cega.get("acertos", 0)
    percentual_revisao = 100 * acertos_revisao / total_revisadas if total_revisadas else 0

    linhas = []
    linhas.append("# Demonstrativo de questões — Agente de Trânsito de Trindade/PE")
    linhas.append("")
    linhas.append("Contagem por ID no banco consolidado e nos arquivos de reaproveitamento. O curso segue o Edital 001/2026 (Igeduc) e a matriz 10/10/15/15.")
    linhas.append("")
    linhas.append("## 1. Banco montado por disciplina")
    linhas.append("")
    linhas.append("| Disciplina | Meta | Reaproveitadas | Autorais | Montadas | Faltantes |")
    linhas.append("| --- | ---: | ---: | ---: | ---: | ---: |")
    for disc, meta in metas.items():
        n = por_disc.get(disc, 0)
        reu = reaproveitadas[disc]
        linhas.append(f"| {disc} | {meta} | {reu} | {n - reu} | {n} | {max(0, meta - n)} |")
    linhas.append(f"| **Total** | **1.000** | **{total_reaproveitado}** | **{total - total_reaproveitado}** | **{total}** | **{max(0, 1000 - total)}** |")
    linhas.append("")
    linhas.append("Questões únicas: cada ID aparece uma vez no manifesto; questões usadas em aulas e simulados contam uma vez. ")
    linhas.append("")
    linhas.append("## 2. Aulas e carrosséis")
    linhas.append("")
    linhas.append(f"- **{aulas} aulas** no banco e **{len(vinculos)} carrosséis** declarados, entre {minq} e {maxq} questões por aula.")
    linhas.append("- Vínculos em `vinculos/aulas-carrossel.json`; cada aula lista seus IDs em `aulas/<chave>.md`.")
    linhas.append(f"- Conferência de vínculos: {len(validacao_vinculos.get('erros', []))} erros e {len(validacao_vinculos.get('alertas', []))} alertas no último relatório gerado." if validacao_vinculos else "- Relatório de vínculos pendente.")
    if "itens_em_aberto" in validacao_vinculos:
        linhas.append(f"- Itens alertados: {validacao_vinculos.get('itens_alertados', 0)}; adjudicados em `vinculos/adjudicacoes.json`: {len(validacao_vinculos.get('itens_adjudicados', []))}; em aberto: **{len(validacao_vinculos['itens_em_aberto'])}**.")
    linhas.append("")
    linhas.append("| Disciplina | Aulas | Questões |")
    linhas.append("| --- | ---: | ---: |")
    for s in banco["subjects"]:
        linhas.append(f"| {s['title']} | {len(s['lessons'])} | {por_disc.get(s['title'], 0)} |")
    linhas.append("")
    linhas.append("## 3. Revisão cega e qualidade")
    linhas.append("")
    linhas.append(f"- Revisão cega registrada: **{acertos_revisao}/{total_revisadas}** respostas coincidiram ({percentual_revisao:.1f}%).")
    for prefixo, disciplina in (("CTB", "Conhecimentos Profissionais — Código de Trânsito Brasileiro"), ("CON", "Resoluções do CONTRAN")):
        n = por_disc.get(disciplina, 0)
        linhas.append(f"- {prefixo}: {revisadas[prefixo]} de {n} itens cobertos no relatório de revisão.")
    n_div = sum(len(l.get('divergencias', [])) for l in cega.get('lotes', []))
    div_abertas = cega.get("divergencias_em_aberto")
    sin_abertas = cega.get("sinalizacoes_em_aberto")
    if div_abertas is None:
        linhas.append(f"- Divergências abertas: **{n_div}**.")
        linhas.append(f"- Flags registradas: {dict(flags) if flags else 'nenhuma'}.")
    else:
        linhas.append(f"- Divergências abertas: **{len(div_abertas)}** de {n_div} registrada(s); decisões em `revisao/adjudicacoes.json`.")
        linhas.append(f"- Sinalizações editoriais abertas: **{len(sin_abertas or [])}** de {sum(flags.values())} registrada(s) ({dict(flags) if flags else 'nenhuma'}).")
    linhas.append(f"- Validação estrutural dos lotes: **{len(lotes.get('erros', []))} erros** e **{len(lotes.get('alertas', []))} alertas**; os alertas são de extensão/comentário e estão listados em `validacao/relatorio-lotes.json`.")
    linhas.append(f"- Duplicidade de enunciados: **{dup}** repetição(ões) exata(s).")
    linhas.append(f"- Distribuição do gabarito A–E: {dict(pos)}; a correta é a alternativa mais longa em {longest}/{allq} ({round(100*longest/max(allq,1),1)}%).")
    linhas.append("")
    linhas.append("## 4. Simulados")
    linhas.append("")
    linhas.append("| Simulado | Questões | Duração | Pontos máximos |")
    linhas.append("| --- | ---: | ---: | ---: |")
    for s in sims.get("simulados", []):
        linhas.append(f"| {s['id']} | {s['questoes']} | 240 min | {s['pontos_maximos']} |")
    linhas.append("")
    linhas.append("Estrutura 10/10/15/15; pesos por acerto 2,0 / 1,4 / 2,7 / 1,7; mínimo de 50 pontos e pelo menos um acerto em cada disciplina. A correção está em `ferramentas/corrigir_simulado.py`.")
    linhas.append("")
    linhas.append("## 5. Ensaio de importação")
    linhas.append("")
    import hashlib
    mpath = os.path.join(ROOT, "manifest", "agente-transito-trindade-pe-2026.json")
    sha_atual = hashlib.sha256(open(mpath, "rb").read()).hexdigest() if os.path.exists(mpath) else "n/d"
    if ensaio:
        mesmo = ensaio.get("manifesto_sha256") == sha_atual
        linhas.append(f"- Ambiente: PostgreSQL {ensaio.get('postgres', 'n/d')} isolado, migrations 000001 a 000029, importador `content-import` do APROVA ({ensaio.get('importador_sha', 'n/d')}).")
        linhas.append(f"- SHA do conteúdo testado: `{ensaio.get('sha_conteudo', 'n/d')}`.")
        linhas.append(f"- SHA-256 do manifesto testado: `{ensaio.get('manifesto_sha256', 'n/d')}`" + (" (igual ao manifesto atual)." if mesmo else f". **O manifesto atual tem outro hash (`{sha_atual}`): repetir o ensaio.**"))
        linhas.append(f"- Dry-run: {ensaio.get('dry_run', 'n/d')}")
        linhas.append(f"- Importação: {ensaio.get('import', 'n/d')}")
        linhas.append(f"- `is_published` após a importação: `{ensaio.get('is_published', 'n/d')}` (curso despublicado); simulado completo de 50 questões pelos pesos: {ensaio.get('distribuicao_simulado_completo_50', 'n/d')}.")
        linhas.append(f"- Segunda importação sem `-replace`: {ensaio.get('segunda_importacao', 'n/d')}")
        linhas.append(f"- Log: `{ensaio.get('log', 'validacao/ensaio-importacao.log')}`")
    else:
        linhas.append("Consulte o [log versionado do ensaio](validacao/ensaio-importacao.log). A geração deste demonstrativo não executa o ensaio.")
    linhas.append("")
    linhas.append("## 6. Fontes")
    linhas.append("")
    linhas.append("- Edital 001/2026 atualizado em 04/11/2026 e Anexo II (bloco do cargo).")
    linhas.append("- CTB: Lei 9.503/1997, texto atualizado da Câmara dos Deputados, conferido até a Lei 15.428/2026 (341 artigos).")
    linhas.append("- Nove resoluções do CONTRAN, texto do DOU, com publicação, vigência e artigos conferidos em `validacao/fontes-oficiais.md`.")
    linhas.append("- Corpus Igeduc de 238 questões preservado como calibração; revisão parcial de Flores mantida como pendência de reconciliação.")
    linhas.append("")
    linhas.append("## 7. Pendências editoriais")
    linhas.append("")
    linhas.append("- Conferir caderno e gabarito oficiais quando um item do corpus histórico for selecionado para o curso.")
    abertos = len(validacao_vinculos.get("itens_em_aberto", [])) if "itens_em_aberto" in validacao_vinculos else None
    if abertos is None or abertos or (div_abertas or sin_abertas):
        linhas.append("- Fechar as divergências, sinalizações e alertas de vínculo ainda em aberto. Preservar a validação de origem do acervo reaproveitado.")
    else:
        linhas.append("- Revisão cega e alertas de vínculo adjudicados; decisões em `revisao/adjudicacoes.json` e `vinculos/adjudicacoes.json`. A revisão das seis autorais de Português e Informática está em `revisao/autorais-portugues-informatica.json`.")
    linhas.append("- Publicação em produção: etapa separada, fora desta branch.")
    linhas.append("")

    with open(os.path.join(ROOT, "DEMONSTRATIVO_QUESTOES.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(linhas))
    print("demonstrativo gerado:", total, "questões,", aulas, "aulas")


if __name__ == "__main__":
    main()
