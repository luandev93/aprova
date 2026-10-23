# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

## Estado atual

- Harrison corrigido: **1.279/1.279 questões triadas (100%)**.
- Correção crítica já incorporada: Seção III possui **286 questões (`III-1`–`III-286`)**, não 285.
- Classificação provisória: **915 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS = 1.279**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **708/1.279 (55,4%)**.
- Seção I: **156/156 revisada**.
- Seção II: **95/95 revisada**.
- Seção III: **286/286 revisada** — 168 KEEP + 85 MODERNIZE + 3 REPAIR + 30 REBUILD.
- Seção IV: **171/171 revisada** — 129 KEEP + 31 MODERNIZE + 11 REBUILD.
- Restantes no Harrison inteiro: **571**.
- Próxima seção: **V — Respiratory System and Critical Care Illness (95)**.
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

### Seção IV — principais bloqueios
- `IV-40`: REBUILD — taquicardia sinusal secundária/possível TEP.
- `IV-41`: REBUILD — duração não satisfaz critério contemporâneo de POTS.
- `IV-75`: REBUILD — HFpEF pré-SGLT2.
- `IV-78`: REBUILD — HFrEF sem quatro pilares de GDMT.
- `IV-82`: REBUILD — miocardite de células gigantes.
- `IV-118`: REBUILD — pericardite aguda deve incorporar AAS/NSAID + colchicina.
- `IV-132`: REBUILD — vasoespasmo coronariano com alternativas concorrentes.
- `IV-134`: REBUILD — CK-MB como eixo diagnóstico histórico; usar hs-troponina.
- `IV-141`: REBUILD — cirurgia precoce após DES/DAPT exige avaliação atual de timing e risco.
- `IV-152`: REBUILD — D-dímero/TEP requer probabilidade pré-teste e algoritmos atuais.
- `IV-154`: REBUILD — TEP alto risco pós-operatório requer estratégia de reperfusão individualizada.
- `IV-107`: modernizar TR grave e papel de intervenção transcateter.
- `IV-127/128`: chronic coronary disease/ACS com hs-troponina.
- `IV-139`: mobilização precoce pós-IAM, não repouso rígido histórico.
- `IV-145/146`: emergência hipertensiva e linguagem contemporânea sobre disparidades raciais.
- `IV-155`: substituir “submassive” por estratificação moderna de risco intermediário.
- `IV-170`: atualizar critérios de vasorreatividade em HAP.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART2.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART3.md`
- `medical-074/HARRISON_SECTION_IV_SCIENTIFIC_REVIEW_PART1.md`
- `medical-074/HARRISON_SECTION_IV_SCIENTIFIC_REVIEW_PART2.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção V — Disorders of the Respiratory System and Critical Care Illness (95 questões)** diretamente contra o PDF original e fontes atuais. Fechar soma exata da seção, atualizar manifesto/handoff e seguir para VI.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
