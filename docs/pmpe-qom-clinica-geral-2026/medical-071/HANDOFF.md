# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

Base anterior: `content/pmpe-qom-clinica-geral-2026`

## Estado atual

- Harrison corrigido: **1.279/1.279 questões triadas (100%)**.
- Correção crítica: a Seção III possui **286 questões (`III-1`–`III-286`)**, não 285; `III-286` foi recuperada diretamente do PDF original.
- Classificação provisória corrigida: **915 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.279**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **537/1.279 (42,0%)**.
- Seção I revisada: **156/156**.
- Seção II revisada: **95/95**.
- Seção III revisada: **286/286**.
  - `III-1`–`III-100`: 62 KEEP + 29 MODERNIZE + 9 REBUILD.
  - `III-101`–`III-200`: 66 KEEP + 27 MODERNIZE + 7 REBUILD.
  - `III-201`–`III-286`: 40 KEEP + 29 MODERNIZE + 3 REPAIR + 14 REBUILD.
  - total III: **168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD = 286**.
- Restantes no Harrison inteiro: **742**.
- Próxima seção: **IV — Disorders of the Cardiovascular System (171)**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos recentes — Seção III

- `III-104`: gonorreia na gestação — atualizar ceftriaxona.
- `III-124/125`: *H. pylori* — guideline moderno e teste de cura.
- `III-126`: *S. maltophilia* — AMR guidance atual.
- `III-167/169`: sífilis ocular/CSF — retirar critérios antigos de LP.
- `III-190`: Shingrix — ≥50 anos e imunocomprometidos ≥19 anos.
- `III-207`: risco ocupacional HIV + supressão viral requer contexto próprio.
- `III-208`: múltiplas associações farmacológicas problemáticas; REBUILD.
- `III-211`: screening HIV de rotina 13–64 anos pelo CDC.
- `III-212/214`: remover Western blot como algoritmo atual; usar Ag/Ab + HIV-1 RNA quando indicado.
- `III-216`: PrEP pode ser prescrita a qualquer pessoa elegível que solicite; não limitar a lista rígida de risco.
- `III-217`: reconstruir monitorização/ART.
- `III-223`: PEP rabies = limpeza + HRIG + vacina conforme status vacinal.
- `III-227`: Ebola dispõe de terapias monoclonais aprovadas para Zaire ebolavirus; item histórico precisa REBUILD.
- `III-230`: meningite por coccidioides — fluconazol em dose alta como padrão inicial.
- `III-235`: criptococose meníngea — indução anfotericina + flucitosina e fases subsequentes.
- `III-241`: candidemia/oftalmo — recomendações de sociedades divergem; fixar referência editorial antes de APPROVED.
- `III-253/254`: PJP — critérios modernos de profilaxia e esquema correto de corticoide adjuvante.
- `III-256`: malária grave — IV artesunato confirmado como tratamento atual.
- `III-257`: reconstruir diagnóstico/especies de *Plasmodium*.
- `III-258`: atualizar quimioprofilaxia e contraindicações por G6PD.
- `III-264`: tripanossomíase africana exige espécie/estágio para selecionar terapia.
- `III-265`: toxoplasmose — incluir leucovorina quando aplicável.
- `III-268`: tricomoníase — NAAT é superior a wet mount e parceiros devem ser tratados.
- `III-285`: neurocisticercose — número/localização/viabilidade das lesões + corticoide definem tratamento; reconstruir.
- `III-286`: hidatidose hepática — manejo por estágio/tamanho/localização; não ensinar punção/biópsia indiscriminada.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART2.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART3.md`
- `medical-073/README.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção IV — `IV-1` a `IV-171`** diretamente contra o PDF original e fontes atuais. Idealmente manter checkpoints de aproximadamente 100 questões, atualizar manifesto/handoff por grande bloco e preservar todas as figuras/IDs.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
