# Harrison 20e — triagem inicial de quase-duplicatas semânticas

Branch: `content/pmpe-harrison-section-i-complete`  
Data: 2026-10-24  
Estado: `TOPIC_PREFILTER_COMPLETE / TEXT_LEVEL_REVIEW_PENDING`

## Resultado do pré-filtro reproduzível

A triagem foi calculada sobre `HARRISON_DEDUP_INDEX.json`, que contém os 1.281 IDs do corpus ativo. Os rótulos de tópico foram normalizados (caixa, acentos, pontuação e espaços) e agrupados apenas para gerar candidatos de comparação.

- Itens indexados: **1.281**.
- Tópicos distintos após normalização: **1.252**.
- Grupos com tópico repetido: **28**.
- Questões incluídas nesses grupos: **57**.
- Comparações em pares possíveis dentro dos grupos: **30**.
- Duplicatas semânticas confirmadas por esta etapa: **nenhuma** — esta etapa só detecta rótulos de tópico repetidos; não compara enunciados, alternativas ou explicações.

## Fila de comparação por prioridade

| Prioridade | Tópico normalizado | IDs a comparar |
|---|---|---|
| Alta — três itens no mesmo tópico | Fasciíte necrosante | `III-9`, `III-31`, `III-85` |
| Alta — seções diferentes | Anemia megaloblástica | `I-143`, `II-62` |
| Alta — seções diferentes | Neutropenia febril | `II-12`, `V-78` |
| Alta — seções diferentes | ME/CFS | `I-57`, `X-73` |
| Alta — seções diferentes | Rastreamento de câncer de pulmão | `I-10`, `II-24` |
| Alta — seções diferentes | Cefaleia thunderclap e HSA | `I-31`, `V-95` |
| Alta — seções diferentes | Paralisia de Bell | `I-84`, `X-51` |
| Alta — seções diferentes | Compressão medular metastática | `II-16`, `X-52` |
| Alta — seções diferentes | Peritonite bacteriana espontânea | `III-35`, `VII-91` |
| Alta — seções diferentes | Lesão renal aguda associada a contraste | `VI-6`, `X-4` |
| Alta — seções diferentes | Peritonite em diálise peritoneal | `III-36`, `VI-19` |
| Alta — seções diferentes | Doença renal diabética | `VI-24`, `IX-83` |
| Alta — seções diferentes | Demência frontotemporal | `I-72`, `X-32` |
| Alta — seções diferentes | Cessação do tabagismo | `I-11`, `X-95` |
| Média | Síndrome de lise tumoral | `II-17`, `II-18` |
| Média | Fibromialgia | `VIII-85`, `VIII-86` |
| Média | Estenose lombar | `I-36`, `I-37` |
| Média | Febre de origem indeterminada | `I-50`, `I-51` |
| Média | Câncer de cabeça e pescoço | `II-22`, `II-23` |
| Média | Asplenia e sepse | `III-5`, `III-6` |
| Média | *Vibrio vulnificus* | `III-8`, `III-136` |
| Média | Quimioprofilaxia da malária | `III-15`, `III-258` |
| Média | Abscesso pulmonar | `III-23`, `III-24` |
| Média | ESBL | `III-72`, `III-73` |
| Média | Difteria | `III-91`, `III-92` |
| Média | Listeriose na gestação | `III-93`, `III-95` |
| Média | Coqueluche | `III-114`, `III-115` |
| Média | Pneumonia associada à ventilação | `III-20`, `III-127` |

## Regra de revisão humana

Tópico igual não implica questão duplicada. Para cada par, comparar, nesta ordem:

1. Enunciado normalizado e similaridade lexical por tokens/n-gramas.
2. Cenário clínico, população, contexto e decisão clínica que a questão exige.
3. Alternativa correta, distratores e explicação/raciocínio clínico.
4. Se a segunda questão acrescenta competência relevante ou apenas testa a mesma decisão com redação superficialmente diferente.
5. Decisão registrada por revisor: `DISTINCT`, `NEAR_DUPLICATE_KEEP_BOTH_WITH_JUSTIFICATION`, `DUPLICATE_BLOCK_IMPORT` ou `NEEDS_MEDICAL_REVIEW`.

A normalização/hash existente segue como detector de igualdade textual, não como prova de equivalência semântica. Não eliminar nem fundir itens automaticamente com base em assunto, tópico ou similaridade textual.

## Cobertura e limitações

Este relatório é o primeiro filtro de candidatos por tópico repetido; **não é uma auditoria semântica completa dos 1.281 itens**. Rótulos diferentes podem cobrir o mesmo conceito, e rótulos iguais podem representar objetivos clínicos distintos. Também não cobre o banco publicado: a exportação somente-leitura de produção continua pendente. A comparação dos enunciados contra os 344 itens de staging versionados no repositório continua sem candidatos textuais exatos, conforme `HARRISON_DEDUP_AUDIT.md`.

Próximo passo: comparar o texto integral dos 57 itens listados, expandir a busca por similaridade para o corpus completo e registrar evidência/decisão por par antes de liberar qualquer lote para QA editorial final.