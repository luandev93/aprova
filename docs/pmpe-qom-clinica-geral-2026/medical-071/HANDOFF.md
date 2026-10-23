# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado atual

- Harrison corrigido: **1.281/1.281 questões triadas (100%)**.
- Correções de inventário incorporadas:
  - Seção III possui **286 (`III-1`–`III-286`)**, não 285.
  - Seção VI possui **46 (`VI-1`–`VI-46`)**, não 44.
- Classificação provisória corrigida: **917 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.281**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **849/1.281 (66,3%)**.
- Seção I: **156/156 revisada**.
- Seção II: **95/95 revisada**.
- Seção III: **286/286 revisada** — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- Seção IV: **171/171 revisada** — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- Seção V: **95/95 revisada** — 62 KEEP + 22 MODERNIZE + 11 REBUILD.
- Seção VI: **46/46 revisada** — 31 KEEP + 12 MODERNIZE + 3 REBUILD.
- Restantes no Harrison inteiro: **432**.
- Próxima seção: **VII — Gastrointestinal System**; inventário inicial = 118, mas o último ID deverá ser confirmado no PDF antes de fechar, pois III e VI revelaram subcontagens no inventário inicial.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos mais recentes

### Seção V
- `V-17`: SABA-only desatualizado; incorporar ICS-containing reliever/GINA.
- `V-32`: DPOC com roflumilast/macrolídeo sem fenótipo suficiente; REBUILD.
- `V-34`: LTOT sem hipoxemia crônica documentada; REBUILD.
- `V-44`: pneumotórax espontâneo primário; atualizar estratégia conservadora/aspiração/dreno.
- `V-65/66`: ARDS/NIV — reconstruir frente à evidência atual.
- `V-77`: remover “severe sepsis”; usar Sepsis-3.
- `V-78`: febre neutropênica — não usar vancomicina/antifúngico automaticamente.
- `V-80`: morfina não é rotina em edema pulmonar.
- `V-87`: pós-ROSC — temperature control 32–37,5°C, não 32–34°C obrigatório.
- `V-94`: hiponatremia pós-HSA não pode ser rotulada automaticamente como CSW.

### Seção VI
- `VI-11`: CKD progression precisa integrar SGLT2i/RAAS e terapia contemporânea.
- `VI-14`: ESA/anemia CKD precisa seguir KDIGO 2026; evitar alvo fixo alto.
- `VI-23`: “expanded donor criteria” é terminologia histórica; reconstruir com KDPI/crossmatch/risco atual.
- `VI-6`: modernizar contrast-associated AKI/causalidade.
- `VI-30`: ADPKD intracranial aneurysm conforme KDIGO 2025.
- `VI-35/36`: AIN — eosinófilos não confirmam; papel de corticoide deve ser contextualizado.
- `VI-41`: prevenção de cálculos — dieta/hidratação e thiazide conforme risco/evidência atual.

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
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção VII — Disorders of the Gastrointestinal System**, conferindo o último ID diretamente no PDF antes de fechar o inventário. Atualizar manifesto/handoff e seguir para VIII.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
