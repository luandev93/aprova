#!/usr/bin/env python3
"""Gera os briefs de lote a partir do plano e das fontes oficiais.

Uso:
  python3 gerar_briefs.py            # gera todos os briefs
  python3 gerar_briefs.py CTB-01     # gera um lote

Fontes: referencias/fontes/ctb-artigos.json e
referencias/fontes/resolucoes/*.txt (texto do DOU).
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BRIEFS = os.path.join(ROOT, "briefs")
FONTES = os.path.join(ROOT, "referencias", "fontes")

sys.path.insert(0, HERE)
from lotes import CTB_LOTES, CON_LOTES, CTB_COUNTS, CON_COUNTS  # noqa: E402

CTB = json.load(open(os.path.join(FONTES, "ctb-artigos.json"), encoding="utf-8"))


def res_text(slug):
    path = os.path.join(FONTES, "resolucoes", slug + ".txt")
    return open(path, encoding="utf-8").read()


def res_articles(slug):
    """Extrai artigos da resolução a partir do texto do DOU."""
    text = res_text(slug)
    text = re.sub(r"https://www\.in\.gov\.br\S+", "", text)
    text = re.sub(r"\n\d{2}/\d{2}/\d{4} \d{2}:\d{2}.*?(?=\n)", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    ms = list(re.finditer(r"(?m)^\s*(Art\.\s*\d+[º°]?(?:-[A-Z])?)\s*", text))
    out = {}
    for i, m in enumerate(ms):
        key = re.sub(r"\s+", "", m.group(1)).replace("Art.", "").replace("º", "").replace("°", "")
        end = ms[i + 1].start() if i + 1 < len(ms) else len(text)
        out[key] = re.sub(r"\n{2,}", "\n", text[m.start():end]).strip()
    return out


def fmt(text, limit=40000):
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    if len(text) > limit:
        text = text[:limit] + "\n[...]"
    return text.strip()


def build_ctb():
    total = 0
    lines = []
    for lid, title, arts, focus in CTB_LOTES:
        n = CTB_COUNTS[lid]
        start = total + 1
        total += n
        body = []
        for a in arts:
            if a in CTB:
                body.append(CTB[a])
            else:
                body.append(f"[artigo {a} não localizado na extração]")
        lines.append((lid, start, total, title, arts, focus, "\n\n".join(body)))
    assert total == 415, total
    return lines


def build_con():
    cache = {}
    total = 0
    lines = []
    for lid, title, slug, arts, focus in CON_LOTES:
        if slug not in cache:
            cache[slug] = res_articles(slug)
        n = CON_COUNTS[lid]
        start = total + 1
        total += n
        body = []
        for a in arts:
            if a in cache[slug]:
                body.append(cache[slug][a])
            else:
                body.append(f"[artigo {a} não localizado na extração da Resolução {slug}]")
        lines.append((lid, start, total, title, arts, focus, "\n\n".join(body), slug))
    assert total == 255, total
    return lines


HEADER = """# Brief de lote — {lid}

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** {disc}.
**Aula:** {lid} — {title}.
**Chave de tópico:** `{topic}`.
**IDs reservados:** `{prefix}-{start:03d}` a `{prefix}-{end:03d}` ({n} questões).
**Fonte primária:** {fonte}.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

{focus}

## Texto legal vigente (fonte oficial conferida)

{body}

## Contrato de redação

1. Produza **{n} questões** com IDs exatamente `{prefix}-{start:03d}` … `{prefix}-{end:03d}`.
2. Cada questão tem **5 alternativas** e **uma única correta**. A correta não pode ser
   sistematicamente a mais longa nem a mais detalhada.
3. Varie o comando: caso de fiscalização, regra direta, exceção, "assinale a
   incorreta", julgamento de assertivas, cálculo/prazo. Não repita o mesmo comando
   em mais de 40% do lote.
4. O comentário (`explanation`, 350–900 caracteres) resolve a questão, cita o
   dispositivo (artigo, parágrafo, inciso ou item) e explica **por que cada uma das
   quatro alternativas erradas está errada**. Não cite letras (A, B, C…) no
   comentário: refira-se ao conteúdo da alternativa.
5. Distratores devem explorar confusões plausíveis: troca de competência, de prazo,
   de medida administrativa, de categoria de infração, de condição de exceção.
   Proibido distrator absurdo ou piada.
6. Nada de pistas: não repita no enunciado uma palavra que só aparece na correta;
   não concentre "sempre/nunca/apenas/somente" nas erradas; não faça duas
   alternativas se implicarem.
7. Dificuldade: aproximadamente 30% FACIL, 45% MEDIO, 25% DIFICIL.
8. A aula (`content_markdown`) deve ter 700–1200 palavras, em Markdown, com:
   objetivo, regra, condições, exceções, 1–3 exemplos curtos de aplicação,
   erros comuns e a seção final `## Carrossel` listando os IDs das questões.
   Cada ponto importante da aula precisa de pelo menos uma questão; cada questão
   precisa cobrar conteúdo efetivamente ensinado.
9. Não invente dispositivo, prazo, valor ou competência. Se o texto legal não
   sustentar a questão, não a escreva: escolha outro ponto do mesmo lote.
10. Português do Brasil, linguagem de prova, sem marcas de IA, sem "Em resumo",
    sem "É importante destacar".

## Saída

Grave um JSON em `{out}` com esta forma:

```json
{{
  "lote": "{lid}",
  "topic_key": "{topic}",
  "lesson": {{
    "title": "{lid} — {title}",
    "content_markdown": "# ...\\n\\n## Carrossel\\n- {prefix}-{start:03d}\\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  }},
  "questions": [
    {{
      "id": "{prefix}-{start:03d}",
      "statement": "...",
      "options": ["...", "...", "...", "...", "..."],
      "correct_index": 0,
      "explanation": "...",
      "difficulty": "MEDIO",
      "device": "art. 29, III",
      "subtopic": "preferência em rotatória"
    }}
  ]
}}
```
"""


def write_brief(lid, start, end, title, arts, focus, body, disc, prefix, topic, fonte, extra=""):
    n = end - start + 1
    text = HEADER.format(
        lid=lid, disc=disc, title=title, topic=topic, prefix=prefix,
        start=start, end=end, n=n, fonte=fonte, focus=focus, body=fmt(body),
        out=f"drafts/{lid}.json",
    )
    if extra:
        text += "\n" + extra + "\n"
    os.makedirs(BRIEFS, exist_ok=True)
    with open(os.path.join(BRIEFS, lid + ".md"), "w", encoding="utf-8") as fh:
        fh.write(text)
    return n


def main():
    only = set(sys.argv[1:])
    ctb = build_ctb()
    con = build_con()
    index = []
    for lid, start, end, title, arts, focus, body in ctb:
        if only and lid not in only:
            continue
        if lid == "CTB-01":
            body = body + "\n\n" + open(os.path.join(FONTES, "ctb-anexo-i.txt"), encoding="utf-8").read()
        write_brief(
            lid, start, end, title, arts, focus, body,
            "Conhecimentos Profissionais — Código de Trânsito Brasileiro",
            "AT-CTB", "CTB-" + lid.split("-")[1],
            "Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026",
        )
        index.append({"lote": lid, "disciplina": "CTB", "inicio": start, "fim": end, "n": end - start + 1, "topic": "CTB-" + lid.split("-")[1]})
    for lid, start, end, title, arts, focus, body, slug in con:
        if only and lid not in only:
            continue
        res = slug.replace("-", "/").replace("/2021", "/2021").replace("/2022", "/2022").replace("/2023", "/2023")
        num = slug.split("-")[0]
        ano = slug.split("-")[1]
        fonte = f"Resolução CONTRAN {num}/{ano}, texto publicado no DOU (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/)."
        write_brief(
            lid, start, end, title, arts, focus, body,
            "Resoluções do CONTRAN", "AT-CON", lid,
            fonte,
        )
        index.append({"lote": lid, "disciplina": "CONTRAN", "inicio": start, "fim": end, "n": end - start + 1, "topic": lid})
    with open(os.path.join(BRIEFS, "_indice.json"), "w", encoding="utf-8") as fh:
        json.dump(index, fh, ensure_ascii=False, indent=1)
    print(f"briefs gerados: {len(index)} lotes; questões: {sum(i['n'] for i in index)}")


if __name__ == "__main__":
    main()
