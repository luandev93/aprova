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
- VIII **38/38** — `BATCH_032_KEEP_SECTION_VIII_PART1.json` (19) + `BATCH_032_KEEP_SECTION_VIII_PART2.json` (19). Cobertura validada: 95/95 IDs únicos, sem ausências ou duplicações.
- IX **41/41** — `BATCH_033_KEEP_SECTION_IX_PART1.json` (20) + `BATCH_033_KEEP_SECTION_IX_PART2.json` (21). Cobertura validada: 123/123 IDs únicos, sem ausências ou duplicações.
- X **56/56** — `BATCH_034_KEEP_SECTION_X_PART1.json` (28) + `BATCH_034_KEEP_SECTION_X_PART2.json` (28). Cobertura validada: 96/96 IDs únicos, sem ausências ou duplicações.

**KEEP adaptados: 682/682 (100%). Corpus em `PREPARED_QA`: 1.281/1.281 (100%).** Todos os itens foram preservados e adaptados/revisados no fluxo editorial. `PREPARED_QA` não equivale a aprovação editorial final, integração no banco ativo ou publicação.

## Auditoria de figuras pendente
Inventário consolidado criado em `docs/pmpe-qom-clinica-geral-2026/HARRISON_FIGURE_AUDIT.md`: **119 rótulos explícitos** nas Seções I–IX; a Seção X ainda exige inspeção visual mesmo sem rótulos explícitos. O inventário está pronto. Nas duas rodadas concluídas, **61/119 vínculos explícitos** foram conferidos contra lotes ativos e validados como substituições textuais autossuficientes; **58/119** ainda aguardam revisão item a item. A inspeção visual da Seção X (páginas impressas 667–681) também segue pendente. Também foi criado `medical-071/section-i-figures.md` para a Seção I.

- Seção VIII: itens originalmente associados a figuras incluem `VIII-12`, `VIII-68`, `VIII-82` e `VIII-88`.
- Seção IX: `IX-82` (retinopatia diabética) e `IX-109` (doença de Paget) eram associados a figuras no material original.
- Outras seções também têm dependências de figuras catalogadas; consultar a auditoria por seção antes de consolidar os lotes.
As redações adaptadas explicitam os achados clínicos em vários desses itens, mas a associação/preservação das figuras originais ainda precisa ser confirmada na auditoria consolidada. Não considerar a etapa de figuras concluída.

## Próximas etapas obrigatórias
1. Inspecionar visualmente as páginas 667–681 da Seção X; depois da deduplicação, repetir a auditoria visual e revisar qualquer item que ainda dependa de imagem.
2. Deduplicar contra o banco ativo e verificar equivalência com questões já publicadas.
3. Executar validação real contra o schema de importação do APROVA, incluindo campos obrigatórios, alternativas, gabarito, metadados e proveniência.
4. Executar revisão editorial/médica final e QA em staging.
5. Somente após aprovação: canário e smoke test; qualquer publicação em produção deve ser deliberada e manual.

## Nota de contagem
Para as Seções VIII, IX e X, os totais canônicos foram calculados pela expansão dos IDs individuais, não pela quantidade de linhas agrupadas nas revisões científicas. Cobertura validada contra os lotes KEEP, MODERNIZE e REBUILD: VIII **95/95**, IX **123/123**, X **96/96**, sem IDs ausentes ou duplicados.

Referências: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071`–`medical-080`.
