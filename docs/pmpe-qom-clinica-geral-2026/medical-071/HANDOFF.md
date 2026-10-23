# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado atual

- Harrison corrigido: **1.281/1.281 questões triadas (100%)**.
- Correções de inventário incorporadas: III = **286**; VI = **46**; VII = **118**; VIII = **95** confirmada diretamente no PDF.
- Classificação provisória corrigida: **917 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.281**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **1.062/1.281 (82,9%)**.
- Seção I: 156/156.
- Seção II: 95/95.
- Seção III: 286/286 — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- Seção IV: 171/171 — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- Seção V: 95/95 — 62 KEEP + 22 MODERNIZE + 11 REBUILD.
- Seção VI: 46/46 — 31 KEEP + 12 MODERNIZE + 3 REBUILD.
- Seção VII: 118/118 — 72 KEEP + 32 MODERNIZE + 14 REBUILD.
- Seção VIII: **95/95 — 64 KEEP + 24 MODERNIZE + 7 REBUILD**.
- Restantes no Harrison: **219**.
- Próxima seção: **IX — Endocrinology and Metabolism (inventário inicial 123; confirmar último ID no PDF)**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. `REVIEWED/CLASSIFIED` não significa `PREPARED/APPROVED`.

## Bloqueios críticos mais recentes — Seção VIII

- `VIII-20`: APS não é confirmado por anticardiolipina isolada; exige critério clínico + anticorpos apropriados persistentes.
- `VIII-21`: opções não oferecem anticoagulação prolongada VKA INR 2–3 adequada para APS venosa confirmada.
- `VIII-40`: PsA precisa ser reescrita por domínio clínico/terapias atuais.
- `VIII-58`: critérios modernos de Behçet são pontuados; úlcera oral não é requisito absoluto em todo caso.
- `VIII-61`: “polymyositis” ampla é categoria histórica após reclassificação moderna das miopatias inflamatórias.
- `VIII-85`: diferença sexual de fibromialgia ~9:1 é artefato de critérios históricos.
- `VIII-91`: corticoide em epicondilalgia lateral não deve ser apresentado como opção equivalente de longo prazo.

Modernizar também: `VIII-3`, `VIII-7`, `VIII-9`, `VIII-11`, `VIII-15`, `VIII-18/19`, `VIII-22–28`, `VIII-30`, `VIII-34`, `VIII-36–39`, `VIII-41–49`, `VIII-51/52/55`, `VIII-57/59/60`, `VIII-62–64`, `VIII-67`, `VIII-72–77`, `VIII-80/83/86/89/95`.

## Fontes contemporâneas-chave da VIII

- ACR 2025 SLE guideline: hydroxychloroquine quando possível, menor exposição a glicocorticoides, imunossupressão/biológicos precoces conforme órgão e gravidade.
- EULAR 2022 RA: treat-to-target, MTX como componente central, ajuste se sem melhora em 3 meses/alvo em 6 meses e atenção a MACE/malignidade/VTE com JAK inhibitors.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART2.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART3.md`
- `medical-074/HARRISON_SECTION_IV_SCIENTIFIC_REVIEW_PART1.md`
- `medical-074/HARRISON_SECTION_IV_SCIENTIFIC_REVIEW_PART2.md`
- `medical-075/HARRISON_SECTION_V_SCIENTIFIC_REVIEW.md`
- `medical-076/HARRISON_SECTION_VI_SCIENTIFIC_REVIEW.md`
- `medical-077/HARRISON_SECTION_VII_SCIENTIFIC_REVIEW.md`
- `medical-078/HARRISON_SECTION_VIII_SCIENTIFIC_REVIEW.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção IX — Endocrinology and Metabolism**, confirmar o último ID diretamente no PDF, atualizar manifesto/handoff e depois fechar Seção X.

## Segurança

Não publicar/importar em produção até finalizar as 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação de artefato e canário/smoke test.
