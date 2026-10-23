# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado atual

- Harrison corrigido: **1.281/1.281 questões triadas (100%)**.
- Correções de inventário incorporadas: Seção III = **286**; Seção VI = **46**; Seção VII confirmada em **118**.
- Classificação provisória corrigida: **917 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.281**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **967/1.281 (75,5%)**.
- Seção I: **156/156 revisada**.
- Seção II: **95/95 revisada**.
- Seção III: **286/286 revisada** — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- Seção IV: **171/171 revisada** — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- Seção V: **95/95 revisada** — 62 KEEP + 22 MODERNIZE + 11 REBUILD.
- Seção VI: **46/46 revisada** — 31 KEEP + 12 MODERNIZE + 3 REBUILD.
- Seção VII: **118/118 revisada** — 72 KEEP + 32 MODERNIZE + 14 REBUILD.
- Restantes no Harrison inteiro: **314**.
- Próxima seção: **VIII — Rheumatology and Immunology (inventário inicial 95; confirmar último ID no PDF)**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos novos da Seção VII

- `VII-14`: EoE — PPI não é passo obrigatório único; integrar dieta/corticoide tópico e terapia avançada selecionada.
- `VII-20`: erros farmacológicos (cimetidina/famotidina, Mg/Al); reconstrução integral.
- `VII-24`: osmotic gap de diarreia precisa ser reformulado.
- `VII-30`: Crohn — tratar por estratégia treat-to-target/terapias avançadas atuais.
- `VII-41`: chronic mesenteric ischemia — CTA como diagnóstico inicial na maioria, não angiografia invasiva automática.
- `VII-44`: apendicite — opções de imagem adultas inadequadas; reconstruir.
- `VII-71`: HBV aguda — não ensinar observação universal em doença grave.
- `VII-76`: prevenção de hepatites/vacina HEV — disponibilidade não universal.
- `VII-87`: alcohol-associated hepatitis — prednisolona depende de gravidade e contraindicações; avaliar infecção e Lille.
- `VII-89`: NAFLD/NASH histórico; atualizar para MASLD/MASH e resmetirom aprovado em 2024 para MASH F2–F3 não cirrótica.
- `VII-96`: variceal bleeding — reconstruir com vasoativo + antibioticoprofilaxia + EVL e TIPS precoce selecionado.
- `VII-99`: HRS-AKI — modernizar vasoconstritor/albumina; midodrina+octreotida não é opção preferida onde terlipressina está disponível.
- `VII-103`: acalculous cholecystitis em crítico — integrar diagnóstico e drenagem precoce quando indicada.
- `VII-115`: pancreatite — ressuscitação moderada guiada por resposta, não queda isolada de hematócrito.

## Fontes atuais de alto impacto usadas na VII

- ACG 2024 *H. pylori*: BQT otimizada 14 dias empiricamente quando susceptibilidade é desconhecida; teste de cura obrigatório.
- FDA 2024: resmetirom aprovado para MASH não cirrótica com fibrose F2–F3.
- AASLD: guidance atual para portal hypertension/varices.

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
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção VIII — Rheumatology and Immunology**, conferindo o último ID no PDF antes de fechar. Atualizar manifesto/handoff e seguir para IX.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
