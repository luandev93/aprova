# Harrison 20e — fase final de remediação

Branch: `content/pmpe-harrison-section-i-complete`

## Baseline científico corrigido
- Inventário/revisão científica: **1.281/1.281 (100%)**.
- Distribuição canônica: **682 KEEP + 443 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS = 1.281**.
- Classificação de aderência: 917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS.
- Perdidas/descartadas: 0.
- Auditoria: `COUNT_AUDIT_CORRECTION.md`.

## Fechamentos
- REPAIR: **20/20 (100%)**.
- REBUILD: **135/135 (100%)**.
- MODERNIZE únicos: **443/443 (100%)**.
- HISTORICAL_BONUS: **1/1 (100%)**.

## KEEP / copyedit próprio APROVA
- Seção I: **76/76** — BATCH_024 Parts 1–4.
- Seção II: **38/38** — `BATCH_026_KEEP_SECTION_II_PART1.json` + `PART2.json`.
- Seção III: **168/168 (100%)** — `BATCH_027_KEEP_SECTION_III_PART1.json` a `PART6.json`; 168 IDs únicos, sem duplicatas/lacunas e com cinco alternativas/uma correta.
- Seção IV: **84/129** — `BATCH_028_KEEP_SECTION_IV_PART1.json` a `PART3.json`.
  - Auditoria: 84 IDs únicos, sem duplicatas entre os três lotes; todas as questões têm cinco alternativas e exatamente uma correta.
- KEEP global adaptado: **366/682 (53,7%)**; **316 restantes**.

## Progresso do corpus transformado
- Redação própria APROVA em `PREPARED_QA`: **965/1.281 (75,3%)**.
- Restam **316 KEEP** para copyedit/adaptação.
- `PREPARED_QA` não equivale a `APPROVED` nem a importação em produção.

## Próximo lote
**KEEP Seção IV: continuar os 45 itens restantes.**

Depois: Seções V–X, auditoria consolidada de figuras, deduplicação contra o banco existente, consolidação no schema real de importação, QA, staging e canário/smoke. Produção permanece intocada.
