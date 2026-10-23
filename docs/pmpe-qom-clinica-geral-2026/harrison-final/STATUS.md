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
- Estado: `PREPARED_QA`.
- Artefato: `BATCH_001_REPAIR.json`.
- IDs: I-41, I-42, I-43, I-54, I-58, I-66, I-71, I-80, I-83, I-91, I-110, I-116, I-117, I-121, I-124, I-148, I-156, III-234, III-267, III-282.

### Batch 002 — REBUILD Seção I

- **16/16 REBUILD da Seção I reconstruídos em redação própria APROVA**.
- Estado: `PREPARED_QA`.
- Artefato: `BATCH_002_REBUILD_SECTION_I.json`.
- IDs: I-18, I-21, I-45, I-48, I-59, I-76, I-98, I-101, I-119, I-120, I-125, I-130, I-133, I-141, I-145, I-151.
- Bloqueios históricos removidos: conversão opioide insegura, DRESS com latência inadequada, neurite óptica inadequada no idoso, sobrecorreção de hiponatremia, correção excessiva de hipernatremia, morfologia errada no etilenoglicol, múltiplos fotossensibilizantes, resposta não exclusiva na falciforme e rastreio coagulométrico pré-operatório indiscriminado.

## Progresso da intervenção

- Intervenções obrigatórias na baseline: **478**.
- Concluídas em corpus transformado: **36/478 (7,5%)**.
- REPAIR: **20/20 concluídos**.
- REBUILD: **16/135 concluídos**; **119 restantes**.
- MODERNIZE: **0/343 concluídos**; 343 restantes.
- KEEP aguardando adaptação/copyedit: 782.
- HISTORICAL_BONUS aguardando adaptação histórica: 1.

## Gates antes de produção

1. Fechar os 119 REBUILD restantes.
2. Fechar 343 MODERNIZE.
3. Adaptar 782 KEEP + 1 HISTORICAL_BONUS para redação própria APROVA.
4. Auditoria visual/figuras.
5. Deduplicação contra o banco ativo.
6. Montar artefato no schema do importador.
7. Validar integridade: uma correta por questão, opções, explicação, tags, dificuldade e rastreabilidade.
8. Staging/canário/smoke.
9. Produção somente depois dos gates.

Produção permanece intocada.
