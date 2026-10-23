# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado atual

- Harrison corrigido: **1.279/1.279 questões triadas (100%)**.
- Correção crítica já incorporada: Seção III possui **286 questões (`III-1`–`III-286`)**, não 285.
- Classificação provisória: **915 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.279**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **637/1.279 (49,8%)**.
- Seção I: **156/156 revisada**.
- Seção II: **95/95 revisada**.
- Seção III: **286/286 revisada** — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- Seção IV: **100/171 revisadas** — 79 KEEP + 16 MODERNIZE + 5 REBUILD.
- Restantes na Seção IV: **71 (`IV-101`–`IV-171`)**.
- Restantes no Harrison inteiro: **642**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos consolidados mais recentes

### Seção III
- `III-211/214/216/217`: atualizar testagem HIV, PrEP e ART.
- `III-223`: atualizar PEP antirrábica.
- `III-227`: Ebola possui terapias monoclonais aprovadas para Zaire ebolavirus; REBUILD.
- `III-230`: meningite por coccidioides — fluconazol em dose alta como padrão inicial.
- `III-253/254`: PJP — critérios atuais e corticoide adjuvante correto.
- `III-256`: malária grave — IV artesunato confirmado.
- `III-285`: neurocisticercose — reconstruir conforme número/localização/viabilidade + corticoide.
- `III-286`: hidatidose hepática — manejo por estágio/tamanho/localização.

### Seção IV — `IV-1`–`IV-100`
- `IV-40`: REBUILD — taquicardia sinusal secundária/possível TEP, sem tratar frequência isoladamente.
- `IV-41`: REBUILD — duração não satisfaz critério contemporâneo de POTS.
- `IV-75`: REBUILD — HFpEF não pode permanecer no paradigma “nenhuma terapia”; SGLT2i e evidências atuais devem entrar.
- `IV-78`: REBUILD — HFrEF precisa refletir GDMT de quatro pilares: ARNI/RASi + betabloqueador + MRA + SGLT2i.
- `IV-82`: REBUILD — miocardite de células gigantes inclui imunossupressão combinada precoce e avaliação para suporte/transplante.
- `IV-18`: atualizar estratégia não invasiva para CAD/dor torácica.
- `IV-36`: atualizar WPW/atleta e estratificação de risco.
- `IV-37`: atualizar anticoagulação em FA; DOAC preferido, exceto estenose mitral relevante/reumática ou válvula mecânica.
- `IV-48/49`: FA pré-excitada — evitar bloqueadores nodais AV; modernizar terapia aguda.
- `IV-80`: PH — mPAP >20 mmHg e confirmação por cateterismo direito.
- `IV-89/91/92`: atualizar LVAD/HeartMate 3 e papel de BAV/TAVR/SAVR.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART2.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART3.md`
- `medical-074/HARRISON_SECTION_IV_SCIENTIFIC_REVIEW_PART1.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **`IV-101` a `IV-171` (71 questões)** diretamente contra o PDF original e fontes atuais. Fechar soma exata da Seção IV, atualizar manifesto/handoff e seguir para a Seção V.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
