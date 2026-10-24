# HANDOFF — PMPE QOM Clínica Geral — Harrison 20e

Branch: `content/pmpe-harrison-section-i-complete`

## Baseline
- Inventário/revisão científica: **1.281/1.281**, 10/10 seções.
- Itens perdidos/descartados: **0**; produção intocada.
- Aderência: **917 EDITAL médico + 13 TRANSVERSAL + 351 BONUS = 1.281**.
- Distribuição editorial: **682 KEEP + 443 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS**.
- REPAIR 20/20, REBUILD 135/135, MODERNIZE 443/443 e item histórico 1/1 concluídos. Intervenções obrigatórias únicas: 598/598.

## KEEP adaptados em redação própria APROVA
- I **76/76**
- II **38/38**
- III **168/168** — BATCH_027 Parts 1–6
- IV **129/129** — BATCH_028 Parts 1–5; IDs únicos e completos
- V **54/54** — BATCH_029 Parts 1–2; IDs únicos e completos, 5 alternativas e 1 correta por item
- KEEP adaptados: **465/682 (68,2%)**; restam **217**
- Corpus em `PREPARED_QA`: **1.064/1.281 (83,1%)**. Isso não equivale a `APPROVED`.

## Próxima ação
Adaptar os **29 KEEP da Seção VI**, depois concluir Seções VII–X. Em seguida: auditoria de figuras, deduplicação, consolidação no schema real do importador, QA em staging, canário e smoke test. Não publicar em produção antes de todos os gates.

## Arquivos canônicos
`HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, `harrison-final/STATUS.md`, revisões científicas `medical-071` a `medical-080`.

Regra: preservar todos os source IDs e seus destinos EDITAL/TRANSVERSAL/BONUS; usar redação própria, sem reproduzir trechos extensos do livro. Produção continua intocada.
