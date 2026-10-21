# Handoff — PMPE QOM · Clínica Geral

## Ponto de retomada

Checkpoint064, 21/10/2026. Branch `content/pmpe-qom-clinica-geral-2026`. Último checkpoint remoto antes desta entrega: `af031f48c044d4414f4a7f173b87ec02a8838271` (063), CI39651382349 concluído com sucesso. O SHA desta entrega deve ser obtido pelo Git/CI, sem autorreferência fixa.

304 questões completas/comentadas, 1.520 alternativas/análises; LP0/HP9/GS142/SP14/CE139. Todas BLOQUEADA; 0/2.200 aprovadas, faltam 2.200. Corpus 567 referências, 465 pareamentos históricos (251 com gabarito primário, 214 espelhados). Pesquisa e preparação não reduzem o saldo aprovado.

## Continuação

Ciclo após 244: 60/100; faltam 40 até 344. Checkpoint técnico parcial. Revisão acumulada em 440 (faltam 136), depois 880/1320/1760/2200. Não ultrapassar o marco sem revisar todos os itens por ID/hash e critérios.

Ler SPEC, STATUS, INCREMENTAL_WORKFLOW e INCREMENTAL_BATCH_064. Das 34 referências novas em 063, 16 foram comentadas e 18 retidas. Outras 48 referências primárias IBFC Medicina de Emergência (22) e Medicina Preventiva e Social (26) foram pesquisadas: 9 comentadas/staging, 1 retida com crítica, 38 apenas pesquisa. Research064 tem 64 registros (16 anteriores + 48 novos), não 64 novas questões.

Cinco comentários críticos estão fora do staging: 189Q31, 207Q31/Q38/Q42 e M66Q50. Esta última repete alternativas A/C; não reescrever a prova para criar questão inédita antes do marco1. Retenções detalhadas em research-holds-064.json; as13 de063 permanecem. Corrigida a continuação de E de207Q42, cortada por mudança de página; ambiguidade A/B persiste e a questão não foi estruturada. Registro de hashes em extraction-corrections-064.json.

Revisões064 são de primeira autoria, não independentes nem acumuladas. Fontes selecionadas por alternativa não liberam atualidade, aderência integral ou direitos. Questões médicas de tratamento/emergência ainda em pesquisa exigem fontes clínicas atuais antes da elaboração. Priorizar LP/GS/SP sem transferir programas de cargos ou forçar justificativas para coincidir com gabarito.

## Restrições e pendências preservadas

Meta LP500/HP100/GS500/SP100/CE1000. A distribuição anteriores/inéditas ficou pendente após a mudança para2.200. Não escrever inéditas antes da aprovação documental do marco1. Matriz de62 tópicos NOT_FROZEN, Português BLOCKED_PENDING_OFFICIAL_CONFIRMATION, retificações INCOMPLETE, zero âncoras verificadas. Não confundir a revisão editorial periódica com o marco1 ou com revisão médica independente.

SES-PE:061 obteve SRC019 em PDF pós-recursos espelhado,40 símbolos iguais à transcrição; continua sem primária/direitos liberados. IAUPE2018:9 estruturadas, Q36 anulada eQ38 retida por figura. IBFC clínica: ambiguidades Q33/34/54 e evidência específica Q44/45 ainda exigem adjudicação; ver acompanhamento058. HUGV/IADES: não transferir gabarito entre instituições/cargos de mesmo código.

AOCP Administração Hospitalar nacional2014/2015 JC47368: gabarito explicitamente preliminar, não registrado como definitivo. IBFC152 catálogo2020/capa2019: gabarito de status final não comprovado. SES-SC2026: tabelas sem identidade de cargo/tipo/versão não permitem conciliação. PCI com CAPTCHA não foi contornado.063 obteve189/207 no índice público do próprioIBFC.

Sem importação no banco ou publicação. Schema v3; conservar fontes/hashes/sidecars. Reuso comercial requer análise própria, não decorre de fonte pública. Não executar substituições destrutivas. Testes não aprovam conteúdo.

## Validação e envio

Executar pmpe_checkpoint.py, pmpe_corpus_test.py (55 testes), os oito builders e pmpe_review_cycle_test.py (8 testes). Regenerar coverage/progress quando os registros mudarem. CI executa importador Go em dry-run nos oito manifestos, sem banco; Go não está disponível localmente.

Checkout local é parcial: criar árvore GitHub com base na árvore remota, verificar nenhuma exclusão e somente paths planejados, conferir hashes dos arquivos locais, atualizar ref com expected_sha. Nunca substituir toda a árvore remota pela pasta local. Não incluir __pycache__. A execução continua apenas na sessão ativa.
