# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica concluída

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado fechado

- Harrison confirmado no PDF original: **1.281 questões**.
- Triagem: **1.281/1.281 (100%)**.
- Revisão científica/editorial: **1.281/1.281 (100%)**.
- Questões descartadas/perdidas: **0**.
- Seções concluídas: **10/10**.
- Classificação provisória: **917 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.281**.
- Produção: **intocada**.

## Correções de inventário recuperadas durante revisão

- `III-286`: Seção III possui 286 questões, não 285.
- `VI-45` e `VI-46`: Seção VI possui 46 questões, não 44.
- Total inicial 1.278 foi corrigido para **1.281**.
- VII, VIII, IX e X tiveram último ID confirmado diretamente no PDF: `VII-118`, `VIII-95`, `IX-123`, `X-96`.

## Distribuição final da revisão

- **782 KEEP**
- **343 MODERNIZE**
- **20 REPAIR**
- **135 REBUILD**
- **1 HISTORICAL_BONUS**
- Soma: **1.281**

### Por seção

- I: 156 — 76 KEEP + 46 MODERNIZE + 17 REPAIR + 16 REBUILD + 1 HISTORICAL_BONUS.
- II: 95 — 38 KEEP + 34 MODERNIZE + 23 REBUILD.
- III: 286 — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- IV: 171 — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- V: 95 — 62 KEEP + 22 MODERNIZE + 11 REBUILD.
- VI: 46 — 31 KEEP + 12 MODERNIZE + 3 REBUILD.
- VII: 118 — 72 KEEP + 32 MODERNIZE + 14 REBUILD.
- VIII: 95 — 64 KEEP + 24 MODERNIZE + 7 REBUILD.
- IX: 123 — 81 KEEP + 33 MODERNIZE + 9 REBUILD.
- X: 96 — 61 KEEP + 24 MODERNIZE + 11 REBUILD.

## Regra inviolável

Todo material deve ser preservado e receber destino. Destinos de aderência permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Status científicos são `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`.

`CLASSIFIED`/`REVIEWED` **não significam** `PREPARED`/`APPROVED`.

## Principais bloqueios da Seção X

- `X-10`: status epilepticus — levetiracetam/valproate/fosphenytoin são opções de segunda linha; item antigo é excessivamente único.
- `X-23`: ICH jovem — faltam CTA/MRA/angiografia na investigação etiológica.
- `X-29`: MCI — tornou-se desatualizada após antiamyloid therapies para biomarker-confirmed early AD.
- `X-38`: Parkinson — “first choice” precisa ser individualizada, com levodopa frequentemente oferecendo maior benefício motor.
- `X-49`: trigeminal neuralgia — integrar MRI e carbamazepine/oxcarbazepine.
- `X-68`: generalized MG — item omite corticosteroid/modern immunotherapy e papel de thymectomy.
- `X-73`: ME/CFS — CBT não é cura; graded exercise com incremento fixo não deve ser recomendado.
- `X-75`: GAD — alternativas misturam diagnósticos/comorbidades e tornam o EXCEPT ambíguo.
- `X-78`: duloxetine e venlafaxine têm classificações descritas incorretamente; múltiplas respostas erradas.
- `X-79`: PTSD — priorizar trauma-focused psychotherapy e farmacoterapia baseada em evidência; trazodone não sustenta “all of the above”.
- `X-85`: concentração letal fixa de álcool é inadequada clinicamente.

Modernizações de alto impacto incluem AHA/ASA stroke 2026 (`X-13/16/20`), biomarcadores/anti-amyloid em AD (`X-28/29`), NMOSD/MOGAD (`X-58/59`), MG (`X-66`), schizophrenia/PTSD/depression, alcohol biomarkers e smoking cessation.

## Arquivos canônicos

- `HARRISON_SOURCE_MANIFEST.md`
- `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`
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
- `medical-079/HARRISON_SECTION_IX_SCIENTIFIC_REVIEW.md`
- `medical-080/HARRISON_SECTION_X_SCIENTIFIC_REVIEW.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Iniciar a **fase de remediação e transformação**:

1. corrigir 20 `REPAIR`;
2. atualizar 343 `MODERNIZE`;
3. reconstruir 135 `REBUILD` como itens originais do APROVA;
4. auditar todas as figuras;
5. deduplicar contra banco atual;
6. gerar questões importáveis com gabarito/explicação/dificuldade/tags;
7. validar em staging;
8. canário + smoke test;
9. só então produção.

A próxima etapa deve começar pelos itens de maior impacto do edital médico e pelos `REBUILD`, sem perder rastreabilidade ao ID Harrison.

## Segurança

Não publicar/importar em produção antes da conclusão da remediação, auditoria visual, deduplicação, validação de artefato e canário/smoke test.
