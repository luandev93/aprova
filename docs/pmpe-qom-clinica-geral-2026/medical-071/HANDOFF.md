# HANDOFF — PMPE QOM Clínica Geral — Harrison revisão científica

Branch de continuidade: `content/pmpe-harrison-section-i-complete`

Base anterior: `content/pmpe-qom-clinica-geral-2026`

## Estado atual

- Harrison completo: **1.278/1.278 questões triadas (100%)**.
- Classificação provisória: **914 EDITAL médico + 13 TRANSVERSAL + 351 BÔNUS**.
- Questões descartadas/perdidas: **0**.
- Revisão científica/editorial: **156/1.278 (12,2%)**.
- Seção I revisada integralmente: **156/156**.
- Resultado Seção I: **76 KEEP + 46 MODERNIZE + 17 REPAIR + 16 REBUILD + 1 HISTORICAL_BONUS**.
- Restantes para revisão científica: **1.122**.
- Próxima seção: **II — Oncology and Hematology (95 questões)**.
- Produção: **intocada**.

## Regra inviolável

Todo material do usuário deve ser preservado e receber destino. Não omitir questões por falta de aderência ao edital. Destinos de triagem permanecem `EDITAL_CE`, `EDITAL_TRANSVERSAL` e `BONUS`. Na revisão, usar `KEEP`, `MODERNIZE`, `REPAIR`, `REBUILD` ou `HISTORICAL_BONUS`. Nenhum item vira `PREPARED/APPROVED` apenas por ter sido classificado ou revisado.

## Resultado crítico da Seção I

- `I-58`: gabarito-fonte registrado como A está incorreto para o quadro descrito; espasticidade + hiperreflexia = **upper motor neuron (D)**.
- `I-124`: uniformizar para **pseudohyponatremia / pseudohiponatremia**, não pseudohipernatremia.
- `I-18`, `I-21`, `I-45`, `I-48`, `I-59`, `I-76`, `I-98`, `I-101`, `I-119`, `I-120`, `I-125`, `I-130`, `I-133`, `I-141`, `I-145`, `I-151`: `REBUILD` antes de uso.
- `I-153`: esplenectomia de estadiamento para Hodgkin é obsoleta; manter apenas como `HISTORICAL_BONUS` ou reconstruir para ensinar PET-CT moderno.
- Rastreamento, vacinas, Alzheimer, SAH, faringite, profilaxia de endocardite, UGIB, eletrólitos, hipercalcemia e trombofilia foram marcados para atualização conforme diretrizes atuais.

## Arquivos canônicos

- `medical-071/harrison-section-i-complete.json` — classificação original e gabarito-fonte.
- `medical-071/HARRISON_SECTION_I_SCIENTIFIC_REVIEW.md` — revisão científica completa da Seção I.
- `HARRISON_SOURCE_MANIFEST.md` — progresso global.
- `medical-071/HANDOFF.md` — este estado de continuidade.

## Próxima ação exata

Revisar **Seção II (II-1 a II-95)** diretamente contra o PDF original em inglês e fontes atuais. Não refazer a triagem. Gerar checkpoint de revisão com soma exata 95, atualizar manifesto e handoff e seguir para III.

## Segurança

Não publicar/importar em produção até finalizar revisão das 10 seções, auditoria de figuras, deduplicação, transformação editorial em itens próprios do APROVA, validação do artefato e canário/smoke test.
