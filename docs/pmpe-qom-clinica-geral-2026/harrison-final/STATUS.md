# Harrison 20e — STATUS

Branch: `content/pmpe-harrison-section-i-complete`

Inventário/revisão científica: **1.281/1.281**. Perdidas/descartadas: **0**. Produção intocada.

Distribuição editorial canônica: **682 KEEP + 443 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS = 1.281**. Aderência: **917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS**. Intervenções científicas/editoriais obrigatórias: **598/598 concluídas**.

## KEEP adaptados em redação própria APROVA
- I **76/76**
- II **38/38**
- III **168/168** — BATCH_027, Parts 1–6
- IV **129/129** — BATCH_028, Parts 1–5
- V **54/54** — BATCH_029, Parts 1–2
- VI **29/29** — `BATCH_030_KEEP_SECTION_VI_PART1.json` (14) + `BATCH_030_KEEP_SECTION_VI_PART2.json` (15). `VI-18` permanece em MODERNIZE. O lote agregado antigo foi marcado `SUPERSEDED_NOT_FOR_IMPORT`; importar apenas os dois lotes separados.
- VII **53/53** — `BATCH_031_KEEP_SECTION_VII_PART1.json` (28) + `BATCH_031_KEEP_SECTION_VII_PART2.json` (25). `VII-115` conta exclusivamente como REBUILD. `VII-94` foi mantida em KEEP segundo a distribuição canônica e adaptada com nomenclatura atual de colangite biliar primária.
- VIII **38/38** — `BATCH_032_KEEP_SECTION_VIII_PART1.json` (19) + `BATCH_032_KEEP_SECTION_VIII_PART2.json` (19). Validação de cobertura: 95/95 IDs da Seção VIII presentes uma única vez nos lotes KEEP/MODERNIZE/REBUILD; sem IDs ausentes ou duplicados.
- IX **41/41** — `BATCH_033_KEEP_SECTION_IX_PART1.json` (20) + `BATCH_033_KEEP_SECTION_IX_PART2.json` (21). Validação de cobertura: 123/123 IDs da Seção IX presentes uma única vez nos lotes KEEP/MODERNIZE/REBUILD; sem IDs ausentes ou duplicados.

KEEP adaptados: **626/682 (91,8%)**. Restantes: **56**, todos na Seção X. Corpus em `PREPARED_QA`: **1.225/1.281 (95,6%)**. Esse estado não equivale a aprovação ou publicação.

## Auditoria de figuras pendente
- Seção VIII: itens originalmente associados a figuras incluem `VIII-12`, `VIII-68`, `VIII-82` e `VIII-88`.
- Seção IX: `IX-82` (retinopatia diabética) e `IX-109` (doença de Paget) eram associados a figuras no material original.
As redações adaptadas explicitam os achados clínicos, mas a associação/preservação das figuras originais ainda precisa ser confirmada na auditoria consolidada de todas as seções. Não considerar a etapa de figuras concluída.

## Próximo
Adaptar os **56 KEEP da Seção X**. Ao concluir os 682 KEEP: auditar figuras, deduplicar contra o banco ativo, validar o artefato e fazer QA em staging. Produção somente após canário e smoke test.

## Nota de contagem
Para as Seções VIII e IX, os totais canônicos são calculados por expansão dos IDs individuais, não pela quantidade de linhas agrupadas nas revisões científicas. A cobertura de IDs foi conferida contra os lotes KEEP, MODERNIZE e REBUILD.

Referências: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071`–`medical-080`.
