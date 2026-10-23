# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

Base anterior: `content/pmpe-qom-clinica-geral-2026`

## Estado atual

- Harrison completo: **1.278/1.278 questões triadas (100%)**.
- Classificação provisória: **914 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **351/1.278 (27,5%)**.
- Seção I revisada: **156/156** — 76 KEEP + 46 MODERNIZE + 17 REPAIR + 16 REBUILD + 1 HISTORICAL_BONUS.
- Seção II revisada: **95/95** — 38 KEEP + 34 MODERNIZE + 23 REBUILD.
- Seção III revisada parcialmente: **100/285** (`III-1`–`III-100`) — 62 KEEP + 29 MODERNIZE + 9 REBUILD.
- Restantes da Seção III: **185** (`III-101`–`III-285`).
- Restantes no Harrison inteiro: **927**.
- Próximo checkpoint: **III-101 a III-200**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos acumulados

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
- `II-43`: item RCC sem resposta única robusta.
- `II-49`: incorporar PSA/risco/mpMRI no fluxo atual.
- `II-51`: seminoma I — vigilância pós-orquiectomia é padrão válido.
- `II-61`: síndrome torácica aguda — retirar alvo simplista de hematócrito >30%.
- `II-62`: esfregaço megaloblástico não diagnostica anemia perniciosa sozinho.
- `II-69`: não prescrever aspirina automaticamente para qualquer trombocitose.
- `II-70/II-71`: PV — EPO/JAK2 e causas secundárias; meta hematócrito <45%.
- `II-73`: APL — tratamento risco-adaptado com ATRA + ATO.
- `II-80`: smoldering myeloma — seguimento anual isolado inadequado.
- `II-86`: HIT — lepirudina obsoleta.
- `II-88`: iTTP — plasma exchange + imunossupressão, com caplacizumabe no paradigma atual.
- `II-90`: item de trombofilia deve ser reconstruído.
- `II-91`: integrar probabilidade clínica e D-dímero ajustado à idade.

### Seção III — checkpoint `III-1` a `III-100`
- `III-12`: reconstruir vacinação pneumocócica conforme CDC 2026 (PCV15/20/21 e histórico vacinal).
- `III-26`: atualizar Modified Duke para **2023 Duke-ISCVID**.
- `III-27`: profilaxia de endocardite tem mais de uma alternativa defensável no formato atual; REBUILD.
- `III-37`: abscesso hepático — drenagem e antibioticoterapia tornam o item ambíguo; REBUILD.
- `III-38`: profilaxia rotineira de diarreia do viajante desatualizada; REBUILD.
- `III-42`: recorrência de CDI — fidaxomicina é preferida em guideline atual; vancomicina segue alternativa.
- `III-45`: pielonefrite complicada/choque precisa de risco de resistência e epidemiologia local para resposta única.
- `III-55`: meningite — antimicrobianos/dexametasona sem atraso; aciclovir apenas quando encefalite/HSV for suspeita.
- `III-97`: tétano — CDC 2026 usa TIG sistêmica; não ensinar antitoxina intratecal como rotina.
- `III-100`: não banalizar hemoculturas positivas para *C. perfringens*; separar intoxicação alimentar de bacteremia real.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **III-101 a III-200** diretamente contra o PDF original em inglês e fontes atuais; depois revisar `III-201`–`III-285` para fechar a Seção III. Manter soma exata, preservar 285/285, atualizar manifesto/handoff e só então seguir para Seção IV.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
