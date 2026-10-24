# HANDOFF — PMPE QOM Clínica Geral — Harrison 20e

Branch: `content/pmpe-harrison-section-i-complete`

## Estado científico
- PDF canônico: Harrison Self-Assessment 20e, original em inglês.
- Inventário/revisão científica: **1.281/1.281 (100%)**.
- Seções: **10/10**; itens perdidos/descartados: **0**.
- Aderência: **917 EDITAL médico + 13 TRANSVERSAL + 351 BONUS = 1.281**.
- Produção: **intocada**.

## Distribuição editorial canônica
- **682 KEEP**
- **443 MODERNIZE**
- **20 REPAIR**
- **135 REBUILD**
- **1 HISTORICAL_BONUS**
- Total: **1.281**.
- Correção das contagens: `harrison-final/COUNT_AUDIT_CORRECTION.md`.

## Intervenções científicas/editoriais
- REPAIR: **20/20**.
- REBUILD: **135/135**.
- MODERNIZE únicos: **443/443**.
- HISTORICAL_BONUS: **1/1**.
- Intervenções obrigatórias: **598/598**; item histórico contabilizado separadamente.
- Estado editorial: `PREPARED_QA`, não `APPROVED`.

## KEEP adaptados em redação própria APROVA
- Seção I: **76/76**.
- Seção II: **38/38**.
- Seção III: **168/168**, nos arquivos `BATCH_027_KEEP_SECTION_III_PART1.json` a `PART6.json`.
- Auditoria da Seção III: **168 IDs únicos, zero duplicatas, zero lacunas** no conjunto KEEP; cinco alternativas e uma correta por item.
- Total KEEP adaptados: **282/682 (41,3%)**; restantes: **400**.
- Corpus transformado: **881/1.281 (68,8%)**, incluindo intervenções científicas e item histórico.

## Próxima ação
1. Adaptar os **129 KEEP da Seção IV**.
2. Continuar Seções V–X até concluir os 400 KEEP restantes.
3. Auditar figuras e referências visuais.
4. Deduplicar contra o banco existente.
5. Consolidar os 1.281 itens no schema real do importador e validar gabaritos, justificativas, dificuldade, tags, destino e rastreabilidade.
6. QA em staging, canário e smoke test.
7. Só considerar produção após todos os gates.

## Arquivos canônicos
- `HARRISON_SOURCE_MANIFEST.md`
- `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`
- `harrison-final/COUNT_AUDIT_CORRECTION.md`
- `harrison-final/STATUS.md`
- Revisões científicas em `medical-071` a `medical-080`.

Regra: nada é descartado; todo item preserva `source_id` e destino EDITAL/TRANSVERSAL/BONUS. Usar redação própria, sem reproduzir trechos extensos do livro. Não importar em produção antes do copyedit dos KEEP, auditoria visual, deduplicação, validação do artefato e canário/smoke test.
