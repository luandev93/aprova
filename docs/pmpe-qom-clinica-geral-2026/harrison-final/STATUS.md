# Harrison 20e — status da remediação

Branch: `content/pmpe-harrison-section-i-complete`

## Baseline canônica
- Inventário e revisão científica: **1.281/1.281**; itens perdidos/descartados: **0**.
- Classificação de aderência: **917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS = 1.281**.
- Distribuição editorial: **682 KEEP + 443 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS = 1.281**.
- Intervenções científicas/editoriais obrigatórias: **598/598 concluídas**; item histórico contabilizado à parte.
- Produção intocada.

## KEEP adaptados em redação própria APROVA
- Seção I: **76/76**.
- Seção II: **38/38**.
- Seção III: **168/168**, arquivos `BATCH_027_KEEP_SECTION_III_PART1.json` a `PART6.json`.
- Seção IV: **129/129**, arquivos `BATCH_028_KEEP_SECTION_IV_PART1.json` a `PART5.json`; 129 IDs únicos, sem lacunas ou duplicatas.
- Seção V: **28/54**, arquivo `BATCH_029_KEEP_SECTION_V_PART1.json`; 28 IDs esperados, todos únicos, 5 alternativas e exatamente uma correta por item.
- KEEP global adaptado: **439/682 (64,4%)**; **243 restantes**.

## Corpus transformado
- Itens em `PREPARED_QA`: **1.038/1.281 (81,0%)**.
- `PREPARED_QA` não significa `APPROVED` nem produção.

## Próximo lote
Concluir os **26 KEEP restantes da Seção V**; depois avançar Seções VI–X, auditar figuras, deduplicar, consolidar no schema do importador e validar em staging. Produção somente após QA, canário e smoke test.

Arquivos de referência: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071` a `medical-080`.
