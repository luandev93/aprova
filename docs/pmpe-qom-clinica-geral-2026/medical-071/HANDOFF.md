# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

Base anterior: `content/pmpe-qom-clinica-geral-2026`

## Estado atual

- Harrison completo: **1.278/1.278 questões triadas (100%)**.
- Classificação provisória: **914 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **451/1.278 (35,3%)**.
- Seção I revisada: **156/156**.
- Seção II revisada: **95/95**.
- Seção III revisada parcialmente: **200/285**.
  - `III-1`–`III-100`: 62 KEEP + 29 MODERNIZE + 9 REBUILD.
  - `III-101`–`III-200`: 66 KEEP + 27 MODERNIZE + 7 REBUILD.
  - acumulado Seção III: **128 KEEP + 56 MODERNIZE + 16 REBUILD = 200**.
- Restantes da Seção III: **85 (`III-201`–`III-285`)**.
- Restantes no Harrison inteiro: **827**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Bloqueios críticos novos da Seção III

### `III-1`–`III-100`
- `III-12`: vacinação pneumocócica conforme CDC 2026.
- `III-26`: migrar Modified Duke para 2023 Duke-ISCVID.
- `III-27`: profilaxia de endocardite — reconstruir para resposta única.
- `III-37`: abscesso hepático — item ambíguo entre drenagem e cobertura antimicrobiana.
- `III-38`: profilaxia de diarreia do viajante desatualizada.
- `III-42`: CDI recorrente — incorporar fidaxomicina/vancomicina conforme guideline atual.
- `III-45`: pielonefrite complicada com choque precisa de risco de resistência/local epidemiology.
- `III-55`: meningite — antibióticos + dexametasona sem atraso; aciclovir apenas quando encefalite/HSV for suspeita.
- `III-97`: tétano — TIG sistêmica; não ensinar antitoxina intratecal como rotina.
- `III-100`: separar intoxicação alimentar de bacteremia verdadeira por *C. perfringens*.

### `III-101`–`III-200`
- `III-104`: gonorreia na gestação — ceftriaxona **500 mg IM dose única**; remover dose histórica de 250 mg.
- `III-120`: mastite puerperal + leite rosado é ambígua; REBUILD.
- `III-124/125`: atualizar *H. pylori* para ACG 2024 e teste de cura ≥4 semanas, com PPI suspenso 2 semanas.
- `III-126`: *Stenotrophomonas maltophilia* grave — atualizar para AMR guidance moderna; monoterapia TMP-SMX não deve ser ensinada como regra universal.
- `III-143`: cat-scratch disease — conduta depende de gravidade; item atual tem alternativas defensáveis concorrentes.
- `III-161`: MAC pulmonar — duração ≥12 meses após conversão de cultura.
- `III-167`: sífilis ocular isolada confirmada não exige LP obrigatória antes de tratar.
- `III-169`: retirar critérios antigos de LP baseados apenas em CD4 ≤350 ou RPR ≥1:32.
- `III-181`: incluir *Mycoplasma genitalium* em uretrite não gonocócica persistente/recorrente.
- `III-190`: atualizar Shingrix para ≥50 anos e imunocomprometidos ≥19 anos.
- `III-199`: atualizar cronograma HPV; rastreamento cervical continua mesmo após vacinação.

## Arquivos canônicos

- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md`
- `medical-072/HARRISON_SECTION_II_SCIENTIFIC_REVIEW.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART1.md`
- `medical-073/HARRISON_SECTION_III_SCIENTIFIC_REVIEW_PART2.md`
- `HARRISON_SOURCE_MANIFEST.md`
- `medical-071/HANDOFF.md`

## Próxima ação exata

Revisar **III-201 a III-285 (85 questões)** diretamente contra o PDF original e fontes atuais. Fechar soma exata da Seção III, atualizar manifesto/handoff e só então seguir para a Seção IV.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
