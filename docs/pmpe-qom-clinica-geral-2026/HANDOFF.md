# Handoff — PMPE QOM · Clínica Geral

## Ponto de retomada

Checkpoint062, 21/10/2026. Branch `content/pmpe-qom-clinica-geral-2026`. Último checkpoint remoto antes desta entrega: `2fa5fef384b56d4ce871d25332a9499ad2f46cf8` (061), CI39644325009 concluído com sucesso. O SHA desta entrega deve ser obtido pelo Git/CI, sem autorreferência fixa.

256 questões completas/comentadas,1.280 alternativas/análises; LP0/HP9/GS98/SP12/CE137. Todas BLOQUEADA,0/2.200 aprovadas;faltam2.200. Corpus485 referências,383 pareamentos históricos (169 com gabarito primário,214 espelhados). Pesquisa e preparação não reduzem o saldo aprovado.

## Continuação

O lote iniciado após244 contém12 novas estruturadas; faltam88 até o reporte344.062 é checkpoint técnico parcial, não um segundo lote100. Revisão acumulada obrigatória em440 (faltam184), depois880/1320/1760/2200. Fracionar a produção no marco, revisar todos os itens por identificação/hash e critérios; HOLD não equivale a aprovação independente.

Ler SPEC, STATUS, INCREMENTAL_WORKFLOW e [entrega062](INCREMENTAL_BATCH_062.md). Preservar o061. As48 referências062 têm texto/opções e pareamento com gabaritos primários188/187/194. Só12 receberam comentário e manifesto;36 continuam apenas pesquisa. Comentários têm localizadores por alternativa, mas não auditoria normativa integral nem revisão independente.

Priorizar os déficits LP/GS/SP. Adjudicar aderência dos itens genéricos de administração antes de promovê-los. SC187Q31/Q32 são próximas; Q40 tem lacunas de suporte em C/D e PNAB; Q47 está apenas em pesquisa por ambiguidade sobre art14. Não inferir revisão ou decisão oficial. Ver research-exclusions-062.json.

## Restrições e pendências preservadas

Meta LP500/HP100/GS500/SP100/CE1000. A distribuição anteriores/inéditas ficou pendente após a mudança para2.200. Não escrever inéditas antes da aprovação documental do marco1. Matriz de62 tópicos NOT_FROZEN, Português BLOCKED_PENDING_OFFICIAL_CONFIRMATION, retificações INCOMPLETE, zero âncoras verificadas. Não confundir a revisão editorial periódica com o marco1 ou com revisão médica independente.

SES-PE:061 obteve SRC019 em PDF pós-recursos espelhado,40 símbolos iguais à transcrição; continua sem primária/direitos liberados. IAUPE2018:9 estruturadas, Q36 anulada eQ38 retida por figura. IBFC clínica: ambiguidades Q33/34/54 e evidência específica Q44/45 ainda exigem adjudicação; ver acompanhamento058. HUGV/IADES: não transferir gabarito entre instituições/cargos de mesmo código.

AOCP Administração Hospitalar nacional2014/2015 JC47368: gabarito explicitamente preliminar, não registrado como definitivo. IBFC152 catálogo2020/capa2019: gabarito de status final não comprovado. SES-SC2026: tabelas sem identidade de cargo/tipo/versão não permitem conciliação. PCI com CAPTCHA: cadernos189/207 não obtidos; não contornar acesso.

Sem importação no banco ou publicação. Schema v3; conservar fontes/hashes/sidecars. Reuso comercial requer análise própria, não decorre de fonte pública. Não executar substituições destrutivas. Testes não aprovam conteúdo.

## Validação e envio

Executar pmpe_checkpoint.py, pmpe_corpus_test.py (55 testes), os seis builders e pmpe_review_cycle_test.py (8 testes). Regenerar coverage/progress quando os registros mudarem. CI executa importador Go em dry-run nos seis manifestos, sem banco; Go não está disponível localmente.

Checkout local é parcial: criar árvore GitHub com base na árvore remota, verificar nenhuma exclusão e somente paths planejados, conferir hashes dos arquivos locais, atualizar ref com expected_sha. Nunca substituir toda a árvore remota pela pasta local. Não incluir __pycache__. A execução continua apenas na sessão ativa.
