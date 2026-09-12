# Calibração de questões pelo padrão IGEDUC

Especificação do alvo de redação de questões, medida em provas reais da banca que
organiza o concurso de Trindade/PE. Serve para que conteúdo novo nasça no calibre da
prova em vez de no calibre que o projeto praticava até aqui.

## Amostra

| Prova | Cargo | Questões |
|---|---|---:|
| Edital 001/2026 — Jati (CE) | Agente Comunitário de Saúde | 50 |
| Edital 001/2026 — Jati (CE) | Farmacêutico | 50 |
| Edital 001/2026 — município do PI | Farmacêutico | 50 |

Todas organizadas pelo **Instituto IGEDUC**, a mesma banca de Trindade/PE, com a mesma
estrutura de 50 questões e cinco alternativas. A prova de Farmacêutico/PI traz as
disciplinas Língua Portuguesa, Saúde Pública e Conhecimentos Profissionais, idênticas
em nome e recorte às do nosso edital.

Os cadernos **não** ficam no repositório e seu texto **não** é reproduzido em nenhuma
questão nossa. O que se extrai aqui é padrão: extensão, estrutura, taxonomia de
comando e incidência. Questão nova é inédita, calibrada por esse padrão.

## O alvo, medido

| Métrica | IGEDUC real | Nosso acervo antes desta calibração |
|---|---:|---:|
| Enunciado — média | **653** caracteres | 78 a 147 |
| Enunciado — mediana | **490** caracteres | 49 a 149 |
| Enunciado acima de 300 caracteres | **73%** | 0% |
| Enunciado até 120 caracteres | **1%** | 27% a 79% |
| Questões multi-item (I, II, III) | **35%** | 0% a 2% |
| Enquadramento em situação/contexto | 24% | 6% a 11% |
| Citação explícita de norma | 16% | — |
| Alternativa — mediana | 85 caracteres | 26 a 111 |
| Alternativa acima de 100 caracteres | 36% | — |

A leitura resumida: **a banca escreve cerca de quatro vezes mais enunciado do que
escrevíamos, e um terço da prova usa um formato que o nosso acervo não tinha.** Treinar
em questão curta não prepara para a carga de leitura nem para o raciocínio multi-item
da prova real.

## Taxonomia de comando

Proporções sobre as 150 questões (uma questão pode combinar mais de um elemento):

| Elemento | Frequência |
|---|---:|
| "Considerando" / "Considere" abrindo o enunciado | 43% |
| "assinale a alternativa correta" fechando | 42% |
| "analise as afirmativas / os itens / as assertivas" | 20% |
| "é correto afirmar" | 12% |
| "de acordo com" / "conforme" | 15% |
| "julgue" | 3% |
| pedido da alternativa **incorreta** | 1% |

O padrão dominante, que deve ser a maioria do que escrevemos:

> **Considerando** [um a três períodos apresentando a norma, o conceito ou a situação
> concreta do cargo], **assinale a alternativa correta** a respeito de [recorte
> específico].

Note que pedir a alternativa *incorreta* é raro (1%). Não faça disso um recurso
frequente.

## Formato multi-item

35% das questões. Estrutura observada:

- **3 itens** é o caso mais comum; 4 e 5 itens aparecem com frequência menor;
- itens numerados em romano (`I.`, `II.`, `III.`);
- alternativas construídas por combinação, começando por "apenas": *apenas I*,
  *apenas I e II*, *apenas II e III*, *I, II e III*, *nenhuma*.

Modelo:

```
Considerando [contexto de uma a três frases], analise as afirmativas a seguir.

I. [afirmação verificável]
II. [afirmação verificável]
III. [afirmação verificável]

Assinale a alternativa correta.

A) apenas I
B) apenas I e II
C) apenas II e III
D) apenas I e III
E) I, II e III
```

Ao escrever multi-item, cada item precisa ser verdadeiro ou falso por um motivo
próprio e nomeável — não use item redundante só para compor a combinatória.

## Regras de redação derivadas

1. **Enunciado com preâmbulo.** Alvo de 400 a 700 caracteres. Abra situando norma,
   conceito ou situação do cargo; feche com o comando. Enunciado-tronco curto
   terminado em dois-pontos está fora do padrão da banca.
2. **Mistura de formatos.** Em um lote de 16 questões: cerca de 10 no padrão
   "considerando… assinale a correta" e cerca de 6 multi-item, o que aproxima os 35%
   observados.
3. **Um quarto contextualizado.** Ao menos 4 em 16 com situação concreta do cotidiano
   do cargo (visita domiciliar, dispensação, acolhimento, inspeção).
4. **Norma citada quando couber.** Em disciplinas normativas, cite o diploma
   (Lei 8.080/1990, Portaria GM/MS 2.436/2017) — 16% das questões reais fazem isso.
   Só cite o que você tem certeza; nunca invente número de artigo.
5. **Alternativas substantivas.** Mediana de 85 caracteres, com cauda acima de 100.
   Alternativa de duas palavras não discrimina candidato.
6. **Distrator com erro nomeável.** Cada alternativa errada deve errar por um motivo
   específico: troca de competência entre entes, inversão de princípio, extrapolação
   de regra, confusão entre dois conceitos vizinhos. Alternativa descartável à
   primeira leitura é desperdício de item.
7. **Explicação que desmonta a pegadinha**, não só confirma a correta.

## Como validar um lote novo

```bash
python3 - <<'PY'
import json, re, statistics, sys
f = sys.argv[1] if len(sys.argv)>1 else "content/staging/<arquivo>.json"
qs = json.load(open(f))["lesson"]["questions"]
novas = [q for q in qs if int(re.sub(r'\D','',q["id"])[-3:]) >= 101]
L = [len(q["statement"]) for q in novas]
multi = sum(1 for q in novas if re.search(r'afirmativas|assertivas|itens', q["statement"], re.I))
print(f"novas={len(novas)} média={statistics.mean(L):.0f} mediana={statistics.median(L):.0f}")
print(f">300 chars: {sum(1 for x in L if x>300)/len(L):.0%} (alvo 73%)")
print(f"multi-item: {multi/len(novas):.0%} (alvo 35%)")
PY
```

Alvos de aceite do lote: média de enunciado acima de 400, pelo menos 60% dos
enunciados acima de 300 caracteres, e 25% a 40% de multi-item.

## Onde escrever

Ver `docs/content-authoring-handoff.md`, seções 3 e 9 — em especial a tabela de qual
curso lê de qual diretório, e a ressalva de que os manifestos de ACE, Farmacêutico e
Técnico estão congelados. Para que um lote novo chegue ao app **hoje**, o caminho de
menor atrito é o bloco compartilhado `content/staging/saude-publica-*.json`, que
alimenta ACS e Enfermeiro na regeneração e serve quatro cursos no total.
