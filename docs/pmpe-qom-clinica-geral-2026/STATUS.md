# Status — PMPE QOM · Clínica Geral

## Checkpoint atual 007

100 referências permanecem sem aprovação. UFPA: 50 posições pareadas com definitivo espelhado, todas iguais ao preliminar, sem X na seção; confirmação primária/pareceres ainda pendentes. PMGO: 50 posições com definitivo primário. O corpus não ganhou questões novas neste lote. Onze testes de integridade; nova regra impede VERIFIED com gabarito final sem primária.

CI lote 006: https://github.com/luandev93/aprova/actions/runs/37203103914 . Próximo: corpus HP/GS/SP, confirmação primária UFPA e pendências PMPE; nenhuma autoria inédita antes do marco 1. Os blocos abaixo preservam estados históricos.


Atualizado: 04/10/2026 · phase `2_EDITAL_AUDIT_AND_5_CORPUS_DISCOVERY` · branch `content/pmpe-qom-clinica-geral-2026` · base `5f2e24a433a014fe30b86ebb00a7071363b424c1`.
latest_commit: commit que contém este checkpoint; resolver `git log -1 --format=%H -- docs/pmpe-qom-clinica-geral-2026/STATUS.md`. Não gravar SHA autorreferencial impossível. Estado estruturado em [status.json](status.json).

## Situação atual — checkpoint 006

100 referências, 65 CE e 4 GS com temas candidatos; 50 posições do definitivo PMGO pareadas. UFPA tem apenas preliminar. Zero verificadas/publicáveis/inéditas. Matriz de 62 tópicos comparada com primária CEPE, ainda não congelada. Os blocos históricos abaixo descrevem seus respectivos lotes.

## Entregue

- Branch isolada criada, auditoria de arquitetura/importador/migrations/histórico.
- README da frente e documentação SDD, especificação integral preservada.
- Matriz textual: 62 unidades, 8 HP/21 GS/13 SP/20 CE, Português bloqueado.
- Regras da objetiva/redação e corte legal extraídos do PDF enviado.
- Pesquisa inicial: 7 leads, 1 âncora candidata; nenhuma âncora verificada.
- Blueprint metodológico e currículo provisório de 140h, conflitos de carga documentados.
- Controle de checkpoint e CI documental.

| Métrica | Resultado |
|---|---:|
| past_questions_found (referências de pesquisa) | 100 |
| past_questions_verified | 0 |
| past_questions_publishable | 0 |
| original_questions_drafted / validated | 0 / 0 |
| total_validated | 0 / 3.000 |
| subjects_complete / lessons_complete | 0 / 0 |

medical_review, editorial_review, legal_review, answer_key_review, anti_reuse_review: **NOT_RUN**. critical/high/medium/low: **null (banco não auditado)**; achados documentais conhecidos: 0 CRITICAL, 2 HIGH, 2 MEDIUM. candidate_status=NOT_CREATED; release_status=BLOCKED. Não há progresso de questões aprovado para exibir como percentual positivo.

## Bloqueios e próximo passo

Português: BLOCKED_PENDING_OFFICIAL_CONFIRMATION. Retificações: INCOMPLETE. Capacity ≥2.000 anteriores: NOT_DEMONSTRATED. Autoria inédita bloqueada; corpus/pesquisa podem avançar.

Resolver ED-001 por retificação/esclarecimento oficial e concluir auditoria de retificações/regras PMPE. Obter definitivo primário UFPA e caderno primário PMGO; expandir HP/GS/SP e demonstrar capacidade antes do marco 1/inéditas.

## Histórico significativo

| Lote | Entrega | Resultado |
|---|---|---|
| 001 · 04/10 | Auditoria, SDD, matriz e descoberta inicial | Checkpoint documental; marco 1 não aprovado |

Atualizar esta página e HANDOFF em toda mudança significativa; JSON é fonte dos contadores. Passar no controle de checkpoint não equivale a release PASS.

## Checkpoint 002 — situação mais recente

Commit anterior 02c8fc60bfcc1a896f3e48d871e1ecae0c373caf; CI documental PASS: https://github.com/luandev93/aprova/actions/runs/37201161276 . As contagens deste bloco substituem o quadro inicial do lote 001.

**past_questions_found=50 referências; verified=0; publishable=0; originais=0; total_validated=0.** Sem transcrição integral. 8 LP, 40 CE, 2 Goiás fora do escopo; 3 anuladas já excluídas de qualquer contagem líquida futura. Gabarito definitivo primário e pareceres encontrados; caderno ainda espelhado; âncora não totalmente verificada.

Obter caderno primário AOCP 419 PMGO 2022 e concluir pareamento/revisão dos 50 IDs; em paralelo documental resolver página PMPE 001/2026/Português e retificações. Não iniciar inéditas.

Lote 002: catálogo de 50 IDs sem republicar stems, definitivo/pareceres primários, fontes e rastreabilidade ampliados. Gates médicos/editoriais/direitos/anti-reuso continuam NOT_RUN/PENDING; Português BLOCKED.

## Checkpoint 003 — situação mais recente

50 referências, 50 posições de key histórico pareadas, 40 temas CE candidatos; verified=0/publishable=0/originals=0. Codificação de estilo/tema é preliminar. CI lote 002 success: https://github.com/luandev93/aprova/actions/runs/37201593705 . Caderno primário PMGO e Português PMPE continuam pendentes. Próximo: conferir corpus estruturado e impedir contagem sem gates; expandir fontes GS/SP/HP; nenhuma inédita antes do marco 1.

## Checkpoint 004 — controle de integridade

Validador do corpus integrado ao checkpoint/CI. 8 testes de regressão PASS local: duplicata por prova/tipo/número, anulações, gates, direitos, contagens, tema/tipo e chave histórica. CI lote 003 success: https://github.com/luandev93/aprova/actions/runs/37202121625 . Encontradas=50/verificadas=0/publicáveis=0. Próximo: expandir lead EBSERH CH-UFPA e obter primárias PMPE/PMGO. Validador garante consistência, não aprovação editorial/médica/jurídica.

## Checkpoint 005 — situação mais recente

Encontradas=100 referências; verified=0/publicáveis=0/inéditas=0. 65 CE/18 LP/4 GS candidatas, 13 fora do escopo. PMGO tem 50 posições de definitivo pareadas; UFPA tem somente preliminar, final/anulação pendentes. 10 testes de integridade PASS local. CI lote 004 success: https://github.com/luandev93/aprova/actions/runs/37202320090 . Fontes primárias, direitos, clínica e Português continuam impedindo marco 1. Próximo: definitivo/pareceres UFPA, primária PMGO/PMPE e expansão HP/GS/SP.

## Checkpoint 006 — primária PMPE

SRC-015 e confronto textual do anexo registrados; ED-001/002 confirmados na primária, ainda abertos. Busca posterior CEPE limitada documentada, sem atestar inexistência de retificação. CI lote 005 success: https://github.com/luandev93/aprova/actions/runs/37202525340 . Contagens permanecem 100/0/0; marco 1 e release BLOCKED.
