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
- Seção III: **168/168 (100%)** — `BATCH_027_KEEP_SECTION_III_PART1.json` a `PART6.json`.
  - Auditoria: 168 IDs únicos, sem duplicatas ou lacunas no conjunto KEEP da Seção III; cada questão tem 5 alternativas e exatamente uma correta.
- Seção IV: **28/129** — `BATCH_028_KEEP_SECTION_IV_PART1.json`.
  - Auditoria do lote: 28 IDs únicos; todas as questões têm 5 alternativas e exatamente uma correta.
- KEEP global adaptado: **310/682 (45,5%)**; **372 restantes**.

## Progresso do corpus transformado
- Redação própria APROVA em `PREPARED_QA`: **909/1.281 (71,0%)**.
- Restam **372 KEEP** para copyedit/adaptação.
- `PREPARED_QA` não equivale a `APPROVED` nem a importação em produção.

## Próximo lote
**KEEP Seção IV: continuar os 101 itens restantes.**

Depois: Seções V–X, auditoria consolidada de figuras, deduplicação contra o banco existente, consolidação no schema real de importação, QA, staging e canário/smoke. Produção permanece intocada.
