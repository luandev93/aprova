# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

Base anterior: `content/pmpe-qom-clinica-geral-2026`

## Estado atual

- Harrison completo: **1.278/1.278 questões triadas (100%)**.
- Classificação provisória: **914 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **251/1.278 (19,6%)**.
- Seção I revisada: **156/156** — 76 KEEP + 46 MODERNIZE + 17 REPAIR + 16 REBUILD + 1 HISTORICAL_BONUS.
- Seção II revisada: **95/95** — 38 KEEP + 34 MODERNIZE + 23 REBUILD.
- Restantes para revisão científica: **1.027**.
- Próxima seção: **III — Infectious Diseases (285 questões)**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos já identificados

### Seção I
- `I-58`: chave corrigida conceitualmente para neurônio motor superior (D).
- `I-124`: pseudohiponatremia, não pseudohipernatremia.
- `I-18`, `I-21`, `I-45`, `I-48`, `I-59`, `I-76`, `I-98`, `I-101`, `I-119`, `I-120`, `I-125`, `I-130`, `I-133`, `I-141`, `I-145`, `I-151`: REBUILD.
- `I-153`: esplenectomia de estadiamento de Hodgkin obsoleta; HISTORICAL_BONUS ou reconstrução.

### Seção II
- `II-11`: separar vacina viva varicela de RZV/Shingrix pós-HCT.
- `II-18`: remover alcalinização urinária rotineira de prevenção de TLS.
- `II-25`: KRAS G12C possui terapia-alvo; item histórico deve ser reconstruído.
- `II-27`: nódulo pulmonar >8 mm requer estratificação; CT/PET-CT/tissue sampling, não VATS automática.
- `II-43`: item RCC sem resposta única robusta; tríade clássica não é apresentação mais comum e VHL é associação verdadeira.
- `II-49`: incorporar PSA/risco/mpMRI no fluxo atual.
- `II-51`: seminoma I — vigilância pós-orquiectomia é padrão válido e cura aproxima-se de 100%.
- `II-61`: síndrome torácica aguda — retirar alvo simplista de hematócrito >30%.
- `II-62`: esfregaço megaloblástico não diagnostica anemia perniciosa sozinho.
- `II-69`: não prescrever aspirina automaticamente para qualquer trombocitose.
- `II-70/II-71`: PV — EPO/JAK2 e causas secundárias; meta hematócrito <45%, não Hb <14.
- `II-73`: APL — tratamento risco-adaptado com ATRA + ATO, e quimioterapia conforme alto risco.
- `II-80`: smoldering myeloma — seguimento anual isolado inadequado; ASCO 2026 inclui monitoramento ativo e opção daratumumabe em alto risco.
- `II-86`: HIT — lepirudina obsoleta; usar anticoagulante não heparínico conforme contexto.
- `II-88`: iTTP — plasma exchange + imunossupressão, com caplacizumabe no paradigma atual.
- `II-90`: item de trombofilia com alternativas mecanisticamente erradas; reconstruir.
- `II-91`: integrar probabilidade clínica e D-dímero ajustado à idade quando aplicável.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **Seção III (III-1 a III-285)** diretamente contra o PDF original em inglês e fontes atuais, mantendo as **285/285** contabilizadas. Esta seção é de alta aderência ao CE-08 (Doenças infecciosas e terapia antibiótica). Gerar checkpoint com soma exata 285, atualizar manifesto/handoff e seguir para IV.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
