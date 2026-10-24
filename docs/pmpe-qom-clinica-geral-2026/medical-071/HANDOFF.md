# HANDOFF — PMPE QOM Clínica Geral — Harrison 20e

Branch: `content/pmpe-harrison-section-i-complete`

## Estado científico
- PDF canônico: Harrison Self-Assessment 20e, original em inglês.
- Inventário/revisão científica: **1.281/1.281 (100%)**; 10/10 seções.
- Itens perdidos/descartados: **0**; produção: **intocada**.
- Aderência: **917 EDITAL médico + 13 TRANSVERSAL + 351 BONUS = 1.281**.

## Distribuição editorial canônica
- **682 KEEP**, **443 MODERNIZE**, **20 REPAIR**, **135 REBUILD**, **1 HISTORICAL_BONUS**.
- Total: **1.281**. Contagem corrigida em `harrison-final/COUNT_AUDIT_CORRECTION.md`.

## Intervenções científicas/editoriais
- REPAIR **20/20**, REBUILD **135/135**, MODERNIZE **443/443**, HISTORICAL_BONUS **1/1**.
- Intervenções obrigatórias únicas: **598/598**; item histórico contabilizado separadamente.
- Estado editorial: `PREPARED_QA`, não `APPROVED`.

## KEEP adaptados em redação própria APROVA
- Seção I: **76/76**.
- Seção II: **38/38**.
- Seção III: **168/168** — `BATCH_027_KEEP_SECTION_III_PART1.json` a `PART6.json`.
- Seção IV: **129/129** — `BATCH_028_KEEP_SECTION_IV_PART1.json` a `PART5.json`; 129 IDs esperados e encontrados, únicos, sem lacunas/duplicatas; cinco alternativas e uma correta por item.
- KEEP adaptados: **411/682 (60,3%)**; restantes: **271**.
- Corpus transformado: **1.010/1.281 (78,8%)**.

## Próxima ação exata
1. Adaptar os **54 KEEP da Seção V**.
2. Continuar Seções VI–X até fechar os 271 KEEP restantes.
3. Auditar figuras e referências visuais.
4. Deduplicar contra o banco existente.
5. Consolidar os 1.281 source IDs no schema real do importador e validar gabaritos, justificativas, dificuldade, tags, destino e rastreabilidade.
6. QA em staging, canário e smoke test.
7. Só considerar produção após todos os gates.

## Arquivos canônicos
- `HARRISON_SOURCE_MANIFEST.md`
- `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`
- `harrison-final/COUNT_AUDIT_CORRECTION.md`
- `harrison-final/STATUS.md`
- Revisões científicas `medical-071` a `medical-080`.

Regra: nada é descartado; todo item preserva `source_id` e destino EDITAL/TRANSVERSAL/BONUS. Usar redação própria, sem reproduzir trechos extensos do livro. Não importar em produção antes do copyedit dos KEEP, auditoria visual, deduplicação, validação do artefato e canário/smoke test.
