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
- VII **53/53** — `BATCH_031_KEEP_SECTION_VII_PART1.json` (28) + `BATCH_031_KEEP_SECTION_VII_PART2.json` (25). IDs únicos, cinco alternativas e uma resposta correta por item.

KEEP adaptados: **547/682 (80,2%)**. Restantes: **135**, todos nas Seções VIII–X. Corpus em `PREPARED_QA`: **1.146/1.281 (89,5%)**. Esse estado não equivale a aprovação ou publicação.

## Auditoria de classificação — Seção VII
A revisão científica antiga agrupou `VII-92/94` em MODERNIZE, mas o lote MODERNIZE existente contém `VII-92`, não `VII-94`. Para fechar a distribuição canônica do `COUNT_AUDIT_CORRECTION.md` (**53 KEEP / 51 MODERNIZE / 14 REBUILD**), `VII-94` foi mantida em KEEP: o conceito diagnóstico foi reescrito com nomenclatura atual de colangite biliar primária. `VII-115` conta exclusivamente como REBUILD, apesar da variante no lote MODERNIZE.

## Próximo
Adaptar os **38 KEEP da Seção VIII**, depois IX (41) e X (56). Ao concluir os 682 KEEP: auditar figuras, deduplicar contra o banco ativo, validar o artefato e fazer QA em staging. Produção somente após canário e smoke test.

Referências: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071`–`medical-080`.
