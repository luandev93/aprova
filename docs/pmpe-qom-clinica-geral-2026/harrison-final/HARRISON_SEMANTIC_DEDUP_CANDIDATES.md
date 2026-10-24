# Harrison 20e — triagem de quase-duplicatas semânticas

Branch: `content/pmpe-harrison-section-i-complete`  
Data: 2026-10-24  
Estado: `TOPIC_PREFILTER_COMPLETE / PARTIAL_TEXT_SCAN_COMPLETE / FULL_REVIEW_PENDING`

## Resultado executivo

A triagem ocorreu em duas etapas. O filtro de tópico cobre o índice completo; a varredura lexical de enunciado/alternativas/explicação cobre um subconjunto de lotes e não deve ser confundida com uma auditoria integral.

| Etapa | Cobertura | Resultado |
|---|---:|---|
| Índice e tópico normalizado | 1.281/1.281 questões | 1.252 tópicos distintos; 28 grupos repetidos; 57 questões envolvidas; 30 pares possíveis |
| Similaridade textual/lexical | 482 questões de 20 arquivos ativos | 376 pares passaram por limiares amplos para revisão; não são 376 duplicatas |
| Comparação manual inicial de enunciado, alternativas e explicação | 7 pares examinados diretamente | 4 pares de prioridade alta para adjudicação; 3 pares comparados parecem ter objetivos distintos ou uma diferença de sequência clínica que precisa ser mantida/documentada |

## Método e limitações da varredura lexical

Nos 482 itens carregados, a análise aplicou normalização de caixa/acentos/pontuação, remoção de palavras funcionais, TF-IDF/cosseno nos enunciados e Jaccard de tokens nos enunciados e no texto composto (enunciado + alternativas + explicação). O score combinado ordena candidatos; a repetição de tópico acrescenta somente um pequeno bônus. Um par entrou na fila ampla se passou pelo menos um limiar: cosseno do enunciado ≥ 0,20, Jaccard do enunciado ≥ 0,18, Jaccard do texto composto ≥ 0,18 ou tópico normalizado igual.

Esses limiares são deliberadamente permissivos e **não foram calibrados como probabilidade de duplicação**. Perguntas de áreas diferentes podem compartilhar fórmulas como “qual princípio é correto” ou “qual é a primeira linha” e gerar falsos positivos. A busca lexical parcial também pode deixar de fora pares cujas palavras diferem, e não compara 482 itens com os outros 799 itens ainda não varridos.

## Pares de prioridade alta — bloquear importação conjunta até decisão editorial

| Par | Evidência observada | Triagem inicial |
|---|---|---|
| `I-31` × `V-95` | Cosseno do enunciado 0,761; Jaccard do enunciado 0,615; texto composto 0,444. Ambos descrevem adulto neurologicamente íntegro com cefaleia thunderclap há 3 vs. 4 horas, perguntam o exame inicial e têm resposta correta centrada em TC sem contraste dentro da janela de 6 horas; explicações e distratores também são muito próximos. | **Quase-duplicata provável.** Manter como bloqueio editorial até revisão médica; não importar ambos juntos sem justificativa explícita. |
| `I-89` × `III-107` | Enunciados de epiglotite aguda no adulto com odinofagia intensa, sialorreia/voz abafada e estridor; ambos perguntam a prioridade. Resposta correta em ambos: proteger a via aérea em ambiente controlado, com equipe experiente, e iniciar antimicrobiano sem manipulação orofaríngea indevida. | **Quase-duplicata provável.** O mesmo objetivo clínico é avaliado praticamente com o mesmo padrão de resposta. |
| `X-29` × `I-73` | Cosseno do enunciado 0,294; Jaccard do texto composto 0,296. Ambos tratam de terapia antiamiloide em Alzheimer inicial/MCI com biomarcadores, seleção rigorosa, ARIA e monitorização por RM; as opções corretas e explicações se sobrepõem de modo substancial. | **Quase-duplicata provável.** Exigir decisão médica/editorial sobre manter apenas um ou diferenciar objetivos e elegibilidade de forma material. |
| `I-35` × `I-38` | Cosseno 0,334; Jaccard do texto composto 0,227. Ambos descrevem lombalgia mecânica/aguda sem sinais de alarme e recomendam AINE quando seguro, atividade e medidas não farmacológicas/calor, descartando imagem precoce e repouso absoluto. | **Candidato forte.** Comparar a utilidade pedagógica antes de importar em conjunto; a diferença de redação parece pequena frente ao objetivo e à resposta. |

As classificações acima são uma triagem editorial orientada por evidência textual, não um veredito automático. Nenhuma questão foi apagada, fundida, aprovada ou publicada.

## Pares examinados que precisam de uma distinção explícita

| Par | Leitura inicial | Encaminhamento |
|---|---|---|
| `III-157` × `VII-78` — infecção latente por tuberculose | Ambos favorecem regime curto baseado em rifamicina. `III-157` também menciona excluir TB ativa, revisar interações e o uso de IGRA em pessoas vacinadas com BCG; `VII-78` foca a escolha do regime terapêutico. Há sobreposição relevante, mas os objetivos não são idênticos em toda a extensão. | Revisão editorial adicional; avaliar se basta manter a questão mais abrangente ou se a parte diagnóstica justifica a segunda. |
| `I-85` × `I-86` — perda auditiva assimétrica/tinnitus unilateral | Ambas chegam à investigação retrococlear por RM, mas `I-85` parte de assimetria sensorioneural já confirmada; `I-86` inclui a sequência audiometria → confirmação da assimetria → RM. | Podem ser distintas se a sequência diagnóstica for o objetivo explícito de `I-86`; registrar a decisão. |
| `I-50` × `I-51` — febre de origem indeterminada | `I-50` cobra a definição/conceito moderno de FOI; `I-51` cobra a heterogeneidade etiológica e a variação por população/região. Similaridade lexical existe, mas os objetos avaliados são diferentes. | **Manter como distintas provisoriamente**, documentando os objetivos de aprendizagem. |

Outros candidatos lexicais continuam na fila, entre eles `VI-24` × `IX-83` (doença renal diabética e albuminúria), `VI-35` × `VI-36` (nefrite intersticial aguda), `III-23` × `III-24` (abscesso pulmonar) e os itens sobre fasciíte necrosante `III-9`, `III-31` e `III-85`. Similaridade de tópico não basta para os classificar: é necessário comparar gabarito, distratores e alvo clínico.

## Pré-filtro integral de tópicos repetidos

A partir de `HARRISON_DEDUP_INDEX.json`: 1.281 entradas, 1.252 tópicos normalizados, 28 grupos repetidos, 57 questões e 30 pares possíveis. A lista integral de IDs:

| Tópico | IDs |
|---|---|
| Síndrome de lise tumoral | `II-17`, `II-18` |
| Anemia megaloblástica | `I-143`, `II-62` |
| Neutropenia febril | `II-12`, `V-78` |
| Fibromialgia | `VIII-85`, `VIII-86` |
| ME/CFS | `I-57`, `X-73` |
| Rastreamento de câncer de pulmão | `I-10`, `II-24` |
| Cefaleia thunderclap e HSA | `I-31`, `V-95` |
| Estenose lombar | `I-36`, `I-37` |
| Febre de origem indeterminada | `I-50`, `I-51` |
| Paralisia de Bell | `I-84`, `X-51` |
| Compressão medular metastática | `II-16`, `X-52` |
| Câncer de cabeça e pescoço | `II-22`, `II-23` |
| Asplenia e sepse | `III-5`, `III-6` |
| *Vibrio vulnificus* | `III-8`, `III-136` |
| Fasciíte necrosante | `III-9`, `III-31`, `III-85` |
| Quimioprofilaxia da malária | `III-15`, `III-258` |
| Abscesso pulmonar | `III-23`, `III-24` |
| Peritonite bacteriana espontânea | `III-35`, `VII-91` |
| ESBL | `III-72`, `III-73` |
| Difteria | `III-91`, `III-92` |
| Listeriose na gestação | `III-93`, `III-95` |
| Coqueluche | `III-114`, `III-115` |
| Pneumonia associada à ventilação | `III-20`, `III-127` |
| Lesão renal aguda associada a contraste | `VI-6`, `X-4` |
| Peritonite em diálise peritoneal | `III-36`, `VI-19` |
| Doença renal diabética | `VI-24`, `IX-83` |
| Demência frontotemporal | `I-72`, `X-32` |
| Cessação do tabagismo | `I-11`, `X-95` |

## Varredura integral reprodutível adicionada

O script `scripts/harrison_semantic_audit.py` é a próxima fonte reproduzível para o corpus inteiro. Lê os 57 lotes ativos, confere a lista de 1.281 IDs contra `HARRISON_DEDUP_INDEX.json`, valida schema/contagens/alternativas, mede cosseno TF-IDF e Jaccard e lista duplicatas textuais exatas, grupos de tópico repetido e candidatos de similaridade. Ele não exclui nem aprova itens. O workflow de CI deve anexar o JSON gerado como artefato; os resultados só serão consolidados neste relatório depois de a execução ser concluída e inspecionada.

## Bloqueios que permanecem

1. A comparação lexical integral dos 1.281 itens ainda não foi executada; os outros 799 itens precisam entrar na próxima varredura.
2. A exportação somente-leitura do banco publicado continua pendente. Os 344 itens de staging versionados no repositório não substituem essa fonte.
3. Todo candidato deve receber decisão registrada e justificativa; não deduplicar automaticamente por tópico ou score.
4. A revisão médica/editorial e a aprovação final continuam independentes da validação estrutural.

Estado: `TOPIC_PREFILTER_COMPLETE`; `PARTIAL_TEXT_SCAN_482_OF_1281`; `HIGH_PRIORITY_NEAR_DUPLICATES_PENDING_REVIEW`; `PRODUCTION_DB_DEDUP_PENDING`; `FULL_SEMANTIC_REVIEW_PENDING`.