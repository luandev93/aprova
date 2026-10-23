# Harrison 20e — fase final de remediação

Branch: `content/pmpe-harrison-section-i-complete`

## Baseline científico

- Fonte canônica: PDF original em inglês fornecido pelo usuário.
- Inventário: **1.281/1.281**.
- Revisão científica: **1.281/1.281**.
- Distribuição: 782 KEEP + 343 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS.
- Classificação: 917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS.
- Perdidas/descartadas: 0.

## Remediação executada

### Batch 001 — REPAIR

- **20/20 REPAIR transformados em redação própria APROVA**.
- Estado: `PREPARED_QA` (ainda não `APPROVED`/produção).
- Artefato: `BATCH_001_REPAIR.json`.
- IDs: I-41, I-42, I-43, I-54, I-58, I-66, I-71, I-80, I-83, I-91, I-110, I-116, I-117, I-121, I-124, I-148, I-156, III-234, III-267, III-282.
- Correções críticas aplicadas incluem gabarito de I-58 (UMN), pseudohiponatremia em I-124, anatomia do ducto coletor em I-121, prevenção de convulsão febril em I-41 e atualização editorial do O&P/esquistossomose.

## Progresso da intervenção

- Intervenções obrigatórias na baseline: **478**.
- Concluídas em corpus transformado: **20/478 (4,2%)**.
- Restam: **458** = 343 MODERNIZE + 135 REBUILD.
- KEEP aguardando adaptação/copyedit: 782.
- HISTORICAL_BONUS aguardando adaptação histórica: 1.

## Gates antes de produção

1. Fechar 135 REBUILD.
2. Fechar 343 MODERNIZE.
3. Adaptar 782 KEEP + 1 HISTORICAL_BONUS para redação própria APROVA.
4. Auditoria visual/figuras.
5. Deduplicação contra o banco ativo.
6. Montar artefato no schema do importador.
7. Validar integridade: 1 correta por questão, 5 opções quando aplicável, explicação, tags, dificuldade e rastreabilidade.
8. Staging/canário/smoke.
9. Produção somente depois dos gates.

Produção permanece intocada.
