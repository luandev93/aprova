# Instruções para o DSH: comentar um lote da COPESE

Você vai escrever o comentário "em formato de aula" de cada questão de um lote.
O gabarito é o OFICIAL da banca e já vem pronto. Nunca mude enunciado, alternativas
ou gabarito.

## 1. Preparar a pasta (não use /mnt/ssd/work/harrison-polish)

```bash
cd /mnt/ssd/work
[ -d copese-acs ] || git -C harrison-polish worktree add ../copese-acs -B claude/project-thread-4bogko origin/claude/project-thread-4bogko
cd copese-acs && git fetch origin claude/project-thread-4bogko && git checkout claude/project-thread-4bogko && git pull --ff-only origin claude/project-thread-4bogko
```

## 2. O que preencher

Abra `content/copese-acs/lotes/lote-NN.json`. Em cada questão, preencha só o bloco
`preencher`:

- `materia`: `CP` (Conhecimentos Profissionais do ACS) ou `SP` (Saúde Pública).
- `lesson_key`: a aula mais adequada, da lista em `content/copese-acs/ASSUNTOS.md`.
- `topic_keys`: a `lesson_key` seguida de 1 ou 2 subassuntos dessa mesma aula.
- `difficulty`: `FACIL`, `MEDIO` ou `DIFICIL`.
- `explanation`: o comentário, no padrão abaixo (Markdown).
- `observacao`: deixe vazio, salvo nos casos da seção 4.

Regra para escolher a matéria: atribuição, rotina e conduta do ACS (visita,
cadastro, acompanhamento de gestante, criança, hipertenso, diabético, busca ativa,
orientação de doenças na comunidade) vai em `CP`. Política, lei, princípio do SUS,
APS/PNAB como política, vigilância, controle social e conceitos gerais vão em `SP`.

## 3. Padrão do comentário (obrigatório)

```
**Gabarito: letra X.**

### Regra
(2 a 5 frases: a regra, o conceito ou a norma que explica POR QUE a resposta é essa.
O aluno tem que entender o porquê, não só decorar.)

### Análise das alternativas
- **A)** (Correta/Incorreta + por quê, em uma ou duas frases)
- **B)** ...
- (uma linha para CADA alternativa, inclusive a do gabarito)

### Macete e dicas
- (só se houver um macete útil de verdade; se não houver, apague esta seção)
```

Cuidados:
- Questão com "INCORRETA" ou "EXCETO": a linha do gabarito deve dizer
  "Incorreta, e por isso é o gabarito".
- Questão de V/F ou de itens I, II, III: na Regra, julgue cada item; nas
  alternativas, diga por que a sequência está certa ou errada.
- Português simples, frases completas, tom de professor. Sem copiar texto de
  cursinho ou site de questões, e sem citar marca de cursinho.
- Só cite número de lei, portaria ou artigo se tiver certeza. Referências que
  servem para ACS: Lei 11.350/2006 (alterada pela Lei 13.595/2018), PNAB 2017
  (Portaria 2.436/2017), Lei 8.080/1990, Lei 8.142/1990, Calendário Nacional de
  Vacinação e guias do Ministério da Saúde.

## 4. Quando usar `observacao` (sem mudar o gabarito)

- Se a regra mudou depois da prova (ex.: lei, calendário vacinal), escreva o
  comentário explicando o gabarito oficial da época e, na Regra, avise
  "Atenção: hoje ...". Em `observacao`, escreva `desatualizada: <o que mudou>`.
- Se você achar que o gabarito oficial está errado, comente mesmo assim e escreva
  em `observacao`: `conferir gabarito: <motivo>`.
- Se o texto da questão estiver quebrado ou faltar algo, escreva
  `texto quebrado: <o quê>` (o PDF original está em `fonte_pdf`, no ramo
  `content/copese-acs-raw`).

## 5. Exemplo pronto (Beneditinos-PI 2022, questão 42)

Enunciado: "Sobre a Leptospirose, é INCORRETO afirmar que:" (gabarito E, "Os
morcegos são os principais reservatórios da doença.")

```json
{
 "materia": "CP",
 "lesson_key": "edital-15",
 "topic_keys": [
  "edital-15",
  "edital-15-conceitos"
 ],
 "difficulty": "FACIL",
 "explanation": "**Gabarito: letra E.**\n\n### Regra\nA leptospirose é uma doença infecciosa febril aguda, de envolvimento sistêmico, causada por bactérias espiroquetas do gênero *Leptospira*. Os principais reservatórios são os roedores, sobretudo o rato de esgoto (*Rattus norvegicus*), que eliminam a bactéria na urina. A pessoa se infecta pelo contato da pele ou das mucosas com água ou lama contaminadas por essa urina, por isso os surtos aparecem depois de chuvas e enchentes. Logo, é INCORRETO dizer que os morcegos são os principais reservatórios.\n\n### Análise das alternativas\n- **A)** Correta. É uma doença infecciosa aguda, com início súbito de febre, dor de cabeça e dor muscular.\n- **B)** Correta. Tem caráter epidêmico: surgem surtos nos períodos de chuva e enchente, principalmente em áreas urbanas com saneamento precário.\n- **C)** Correta. A bactéria se espalha pelo sangue e pode atingir rins, fígado e pulmões, por isso o envolvimento é sistêmico.\n- **D)** Correta. O agente é uma espiroqueta do gênero *Leptospira*.\n- **E)** Incorreta, e por isso é o gabarito. Os principais reservatórios são os roedores, especialmente o rato de esgoto. Morcego em prova de saúde costuma estar ligado à raiva, não à leptospirose.\n\n### Macete e dicas\n- Leptospirose = \"rato + enchente\": urina de rato misturada à água da chuva.\n- Viu morcego na questão? Pense primeiro em raiva.",
 "observacao": ""
}
```

## 6. Conferir, salvar e enviar

```bash
python3 scripts/copese/validar_lote.py NN     # repita até dar 0 erros
git add content/copese-acs/lotes/lote-NN.json
git commit -m "content(copese): lote NN comentado [skip ci]"
git push origin claude/project-thread-4bogko
```

Responda só com a última linha do conferidor (ex.: "Lote 01: 40 questões, 0 erros,
2 avisos"), as linhas de AVISO e o hash do commit.
