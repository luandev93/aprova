# Calibração de questões pelo padrão IGEDUC

Especificação do alvo de redação de questões, medida em provas reais do Instituto
IGEDUC — a banca que organiza o concurso de Trindade/PE. Serve para que conteúdo novo
nasça no calibre da prova em vez de no calibre que o projeto praticava até aqui.

## Amostra

| Prova | Cargo | Questões |
|---|---|---:|
| Edital 001/2026 — Jati (CE) | Agente Comunitário de Saúde | 50 |
| Edital 001/2026 — Jati (CE) | Farmacêutico | 50 |
| Edital 001/2026 — município do PI | Farmacêutico | 50 |
| Edital 001/2026 | Enfermeiro | 50 |
| Edital 001/2026 | Professor de Educação Infantil e do 1º ao 5º ano | 60 |
| **Total** | | **260** |

Todas organizadas pelo **Instituto IGEDUC**, com cinco alternativas por questão. Os
cadernos de Enfermeiro e de Farmacêutico/PI trazem exatamente o recorte disciplinar do
nosso edital (Língua Portuguesa, Legislação/Saúde Pública e Conhecimentos
Profissionais); o de Professor traz Língua Portuguesa, Legislação e Conhecimentos
Pedagógicos.

Os cadernos **não** ficam no repositório e seu texto **não** é reproduzido em nenhuma
questão nossa. O que se extrai aqui é padrão: extensão, estrutura, taxonomia de comando
e incidência por tema. Questão nova é inédita, calibrada por esse padrão.

## O alvo, medido

| Métrica | IGEDUC real (n=260) | Camada de expansão antes desta calibração |
|---|---:|---:|
| Enunciado — média | **648** caracteres | 157 |
| Enunciado — mediana | **530** caracteres | 158 |
| Enunciado acima de 300 caracteres | **78%** | 0% |
| Enunciado acima de 400 caracteres | **63%** | 0% |
| Enunciado até 120 caracteres | **0%** | — |
| Questões multi-item (I, II, III) | **23%** | ~1% |
| Citação explícita de norma | 14% | — |
| Abertura por situação concreta do cargo | 7% | — |

Por prova, para mostrar que o padrão é estável e não artefato de um caderno:

| Prova | n | média | mediana | >300 | multi-item |
|---|---:|---:|---:|---:|---:|
| ACS | 50 | 737 | 592 | 78% | 26% |
| Farmacêutico (CE) | 50 | 605 | 376 | 64% | 20% |
| Farmacêutico (PI) | 50 | 617 | 583 | 78% | 26% |
| Enfermeiro | 50 | 626 | 580 | 80% | 26% |
| Professor | 60 | 652 | 536 | 87% | 20% |

A leitura resumida: **a banca escreve cerca de quatro vezes mais enunciado do que a
camada de expansão escrevia, e usa em cerca de um quinto da prova um formato que o
acervo não tinha.** Treinar em questão curta não prepara para a carga de leitura da
prova real.

> **Correção de uma medição anterior.** Uma versão inicial deste documento registrou
> 35% de multi-item e 24% de enquadramento em situação concreta. Aqueles números vinham
> de casar palavras-chave no enunciado (`afirmativas`, `itens`), o que também conta
> questões que apenas mencionam os termos. Contando questões que de fato apresentam
> itens numerados ou alternativas compostas por numerais romanos, o valor é **23%**; e
> a abertura por situação concreta do cargo é **7%**, não 24%. A banca é mais
> normativa e conceitual do que baseada em casos — o que não impede escrever
> situações-problema, previstas no item 3.1.7 do edital, mas desaconselha fazer delas
> a maioria do lote.

## Taxonomia de comando

Proporções sobre as 260 questões (uma questão pode combinar mais de um elemento):

| Elemento | Frequência |
|---|---:|
| "assinale a alternativa correta" fechando | 44% |
| "Considerando" / "Considere" abrindo o enunciado | 43% |
| "analise as afirmativas / os itens / as proposições" | 23% |
| "de acordo com" / "conforme" | 14% |
| "é correto afirmar" | 7% |
| "julgue" | 5% |
| pedido da alternativa **incorreta** | 2% |

O padrão dominante, que deve ser a maioria do que escrevemos:

> **Considerando** [um a três períodos apresentando a norma, o conceito ou a situação
> concreta do cargo], **assinale a alternativa correta** a respeito de [recorte
> específico].

Note que pedir a alternativa *incorreta* é raro (2%). Não faça disso um recurso
frequente.

## Formato multi-item

Cerca de 23% das questões. Estrutura observada:

- **3 itens** é o caso mais comum, mas a banca também usa **4 itens** (I a IV);
- itens numerados em romano (`I.`, `II.`, `III.`);
- alternativas construídas por combinação. A banca usa com frequência a forma
  **posposta** — `I e III, apenas.` — e não apenas `apenas I e III`;
- **a ordem das alternativas combinatórias não é fixa.** Exemplo real de sequência:
  `(A) I, II e IV apenas. (B) II e III apenas. (C) I, II, III e IV. (D) I e IV apenas.
  (E) I e III apenas.` Portanto não alinhe as combinações em ordem crescente
  sistemática — isso cria padrão previsível que a prova real não tem.

Modelo:

```
Considerando [contexto de uma a três frases], analise as afirmativas a seguir.

I. [afirmação verificável]
II. [afirmação verificável]
III. [afirmação verificável]

Assinale a alternativa correta.

A) II e III, apenas
B) I, II e III
C) I, apenas
D) I e III, apenas
E) I e II, apenas
```

Ao escrever multi-item, cada item precisa ser verdadeiro ou falso por um motivo próprio
e nomeável — não use item redundante só para compor a combinatória.

## Regras de redação derivadas

1. **Enunciado com preâmbulo.** Alvo de 400 a 700 caracteres. Abra situando norma,
   conceito ou situação do cargo; feche com o comando. Enunciado-tronco curto terminado
   em dois-pontos está fora do padrão da banca.
2. **Mistura de formatos.** Em um lote de 16 questões: cerca de 12 no padrão
   "considerando… assinale a correta" e cerca de 4 multi-item, o que aproxima os 23%
   observados.
3. **Contexto com parcimônia.** A banca abre por situação concreta do cargo em 7% das
   questões. Situações-problema são úteis e previstas no edital, mas 2 a 4 em 16 é
   proporção compatível com a prova; um lote majoritariamente baseado em casos foge do
   padrão.
4. **Norma citada quando couber.** Em disciplinas normativas, cite o diploma
   (Lei 8.080/1990, Portaria GM/MS 2.436/2017, LDB 9.394/1996) — 14% das questões reais
   fazem isso. Só cite o que você tem certeza; nunca invente número de artigo.
5. **Alternativas substantivas.** Mediana de 85 caracteres, com cauda acima de 100
   (medido nas três primeiras provas, que tiveram alternativas extraídas).
   Alternativa de duas palavras não discrimina candidato.
6. **Distrator com erro nomeável.** Cada alternativa errada deve errar por um motivo
   específico: troca de competência entre entes, inversão de princípio, extrapolação de
   regra, confusão entre dois conceitos vizinhos. Alternativa descartável à primeira
   leitura é desperdício de item.
7. **Explicação que desmonta a pegadinha**, não só confirma a correta.
8. **Gabarito distribuído entre A e E.** Escrever o lote com a correta sempre na mesma
   posição — erro cometido e corrigido na primeira aplicação desta calibração, em que
   97% e 100% das questões novas caíram na letra B — ensina o aluno a marcar a letra em
   vez de resolver a questão. Distribua o gabarito e **confira antes de fechar o lote**.

## Como validar um lote novo

Para lotes no canal autoral (`content/question-expansion-authored/`), comparando com o
que já estava versionado:

```bash
python3 - <<'PY'
import json, glob, subprocess, statistics, collections, sys
pat = sys.argv[1] if len(sys.argv) > 1 else "enfermeiro-*"
novas = []
for f in sorted(glob.glob(f"content/question-expansion-authored/{pat}.json")):
    old = subprocess.run(["git", "show", f"HEAD:{f}"], capture_output=True, text=True).stdout
    antes = {q["statement"] for b in json.loads(old)["batches"] for q in b["questions"]}
    for b in json.load(open(f))["batches"]:
        novas += [q for q in b["questions"] if q["statement"] not in antes]
L = [len(q["statement"]) for q in novas]
mi = sum(1 for q in novas if "\nI. " in q["statement"])
gab = collections.Counter("ABCDE"[[o["is_correct"] for o in q["options"]].index(True)] for q in novas)
print(f"novas={len(L)} média={statistics.mean(L):.0f} mediana={statistics.median(L):.0f}")
print(f">300: {sum(1 for x in L if x>300)/len(L):.0%} (alvo 78%) | >400: {sum(1 for x in L if x>400)/len(L):.0%} (alvo 63%)")
print(f"multi-item: {mi/len(L):.0%} (alvo 23%)")
print(f"gabarito: {dict(sorted(gab.items()))}")
PY
```

Alvos de aceite do lote: média de enunciado acima de 400, pelo menos 60% dos enunciados
acima de 300 caracteres, multi-item entre 18% e 30%, e nenhuma letra de gabarito com
mais de 30% do lote.

## Incidência por tema, medida nas cinco provas

Serve para priorizar onde escrever. Contagem por ocorrência de tema no enunciado ou nas
alternativas, sobre as questões de cada caderno.

**Cadernos de saúde** (ACS, Farmacêutico ×2, Enfermeiro — 200 questões):

| Tema | Ocorrências |
|---|---:|
| SUS / Lei 8.080 | 27 |
| Vigilância em saúde (epidemiológica, sanitária, ambiental) | 25 |
| Atenção Básica / PNAB | 15 |
| Epidemiologia e indicadores | 15 |
| Imunização e rede de frio | 10 |
| Saúde da criança | 7 |
| Controle social / Lei 8.142 | 7 |
| Idoso e condições crônicas | 5 |
| Biossegurança e infecção | 2 |

**Caderno de Professor** (60 questões):

| Tema | Ocorrências |
|---|---:|
| Menções a criança e infância (ECA, desenvolvimento) | 19 |
| **BNCC** | **13** |
| Língua Portuguesa (gramática e interpretação) | 6 |
| Teorias da aprendizagem (Piaget, Vygotsky, Freire) | 4 |
| Avaliação da aprendizagem | 3 |
| Alfabetização e letramento | 3 |
| LDB 9.394/1996 | 2 |
| Inclusão e educação especial | 2 |
| Currículo escolar e PPP (termo explícito) | 0 |

> **Achado relevante para o Professor I.** A BNCC é o tema normativo de maior
> incidência na prova real de Professor (13 em 60, ou 22% — a linha acima dela conta
> menções a criança e infância, que atravessam vários temas em vez de formar um), mas **não existe tópico de BNCC no edital de
> Trindade/PE** — e, como os manifestos são gerados a partir do currículo do edital, não
> se pode criar tópico novo. A saída adotada foi escrever as questões de BNCC dentro dos
> tópicos oficiais em que a matéria se encaixa: *Currículo escolar* e *Legislação
> educacional brasileira* (Conhecimentos Pedagógicos) e *Planejamento das atividades
> pedagógicas para os anos iniciais* (Conhecimentos Profissionais).

## Onde escrever

O canal de menor atrito e maior alcance é **`content/question-expansion-authored/`**,
porque é o único que chega aos **seis** cursos — inclusive ACE, Farmacêutico e Técnico,
cujos manifestos estão congelados e não são reconstruídos pelo builder. O aplicador
`apply-authored-question-expansion.mjs` insere as questões direto no manifesto, e por
isso o congelamento não bloqueia questão nova.

Regras do canal:

- um lote por par (disciplina, tópico); para **acrescentar** questões a um tópico que já
  tem lote, **estenda o array `questions` do lote existente** e atualize
  `required_new_hard_questions` para o novo total — não crie um segundo lote para o
  mesmo tópico, o aplicador rejeita duplicata;
- toda questão do canal precisa ser `DIFICIL`, ter 5 alternativas com corpos distintos,
  gabarito único e `topic_keys` apontando para o tópico raiz do lote;
- o aplicador reescreve `source` com o marcador `[EXPANSAO_DIFICIL_30] [AUTORIA_CURADA]`
  — não preencha `source` à mão;
- o aplicador **remove e reinsere** as questões marcadas do tópico tocado. Questão de
  baseline (sem marcador) nunca é tocada, mas questão autoral anterior que você não
  repetir no lote **desaparece**. Estender o lote existente é o que preserva as duas
  camadas.

O canal alternativo é o bloco compartilhado `content/staging/saude-publica-*.json`, que
alimenta a camada de baseline de quatro cursos na regeneração — mas não alcança os
manifestos congelados. Para Professor I, o arquivo
`content/professor-i/official-questions-additive.json` **não** serve para questão
inédita: sua política é `official_questions_only: true` e o aplicador exige
`source_type` oficial com `question_ref` e `source_url` verificáveis.

Ver `docs/content-authoring-handoff.md`, seções 3 e 9, para a ordem obrigatória de
regeneração e a tabela de qual curso lê de qual diretório.

## Resultado da primeira aplicação

Dois lotes escritos por esta especificação, anexados ao canal autoral:

| Curso | Questões novas | média | mediana | >300 | multi-item | gabarito |
|---|---:|---:|---:|---:|---:|---|
| Enfermeiro | 64 | 461 | 377 | 80% | 36% | A13 B13 C13 D13 E12 |
| Professor I | 64 | 455 | 348 | 70% | 39% | A13 B13 C13 D13 E12 |

Os dois lotes cumprem os alvos de extensão, mas **ficaram acima da faixa de multi-item**
(36% e 39% contra 23% reais), porque foram escritos antes da correção da medição
registrada acima. Lotes seguintes devem voltar à proporção de cerca de 4 multi-item a
cada 16 questões. A mediana também segue abaixo da real (377 e 348 contra 530): a
margem de melhoria está em alongar o preâmbulo das questões mais curtas do lote.

## Auditoria de vício de gabarito em toda a base (todos os módulos)

O parágrafo acima registrava a correção de gabarito como resolvida ("distribuição
rebalanceada para 13/13/13/13/12") a partir da amostra dos dois lotes de 64 questões.
Uma auditoria posterior, cobrindo as ~5.187 questões dos 6 manifestos finais
(`content/*-v3.json`), mostrou que a correção **não se propagou** além dessas duas
aulas específicas: o resto da própria camada `[EXPANSAO_DIFICIL_30]` e toda a baseline
legada continuavam com o mesmo vício, em alguns casos pior (100% das questões de uma
disciplina inteira na mesma letra — ex.: Saúde Pública do Agente de Combate às
Endemias, Conhecimentos Profissionais do Farmacêutico).

Antes da correção, concentração máxima de letra por disciplina (24 disciplinas em 6
cursos):

| Curso | Pior disciplina | Concentração |
|---|---|---:|
| ACS | Informática | 84% |
| Agente Endemias | Informática | 97% |
| Enfermeiro | Saúde Pública | 59% |
| Farmacêutico | Saúde Pública | 82% |
| Professor I | Conhecimentos Profissionais | 37% |
| Técnico Enfermagem | Informática | 95% |

Um segundo vício, independente do gabarito, apareceu junto: em 5 dos 6 cursos a
alternativa **correta** tinha em média 28–37 caracteres a mais que as erradas — outro
atalho explorável sem saber o conteúdo.

### A correção aplicada

`content/tools/rebalance-answer-key.mjs` (novo, seção 4 do
`docs/content-authoring-handoff.md`) reordena as 5 alternativas de cada questão —
**sem tocar** em enunciado, explicação ou corpo de alternativa — para que o gabarito
fique perto de 20% por letra em cada disciplina, com a ordem das alternativas erradas
também embaralhada para não deixar padrão previsível. Duas questões cujo enunciado ou
explicação cita uma letra especificamente (ex.: "a alternativa A é a única correta")
foram propositalmente deixadas de fora, porque reordenar quebraria a referência ao
texto.

Resultado, depois da correção, em todas as 24 disciplinas dos 6 cursos: concentração
máxima de letra em **20–21%** (antes: 23–100%). Verificado por
`node content/tools/audit-answer-key-balance.mjs`, novo item da tabela de travas.

O vício de comprimento da alternativa correta foi **parcialmente corrigido**, por decisão
editorial explícita do dono do produto — reescrever o corpo de alternativa errada é vedado
por padrão pela regra aditiva (`docs/content-authoring-handoff.md`, seções 1 e 11), mas
essa correção específica foi autorizada expressamente. Medido por questão (não por
disciplina): 780 das 5.187 questões da base (15%) tinham a correta com mais de 2,5× o
tamanho médio das erradas — o recorte mais explorável do vício. Para cada uma dessas 780,
reescreveu-se **apenas a alternativa errada mais curta** (não as outras 3), como distrator
"quase certo": mesma estrutura sintática da correta, 70–110% do seu comprimento, mudando
um fato/conceito-chave para permanecer inequivocamente errada. Enunciado, alternativa
correta e as outras 3 erradas de cada questão não foram tocados.

Resultado: questões com razão >2,5× caíram de 780 para 37 (0,7% da base); razão média
caiu de 1,74 para 1,57. As ~2.100 questões na faixa 1,5×–2,5× continuam sem correção —
fica como pendência dimensionada, não silenciosa (`docs/content-authoring-handoff.md`,
seção 11, item 6). Segue como diretriz para conteúdo **novo**: ver regra 5 mais acima
(alternativas com mediana de ~85 caracteres). `audit-answer-key-balance.mjs` continua
só avisando (não bloqueia build) sobre o que resta.

Como a posição das alternativas passou a ser uma propriedade mutável (só a correção
importa para o schema v3, não a ordem), o fingerprint que a trava de baseline usa para
provar "nada foi removido" precisou parar de depender da ordem do array `options` —
detalhe completo em `docs/content-authoring-handoff.md`, seção 8.
