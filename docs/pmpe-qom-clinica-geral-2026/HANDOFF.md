# Handoff — PMPE QOM · Clínica Geral

## Ponto de retomada

Checkpoint063, 21/10/2026. Branch `content/pmpe-qom-clinica-geral-2026`. Último checkpoint remoto antes desta entrega: `403121166302d04493fa49f823cc815bd12d17a7` (062), CI39647867105 concluído com sucesso. O SHA desta entrega deve ser obtido pelo Git/CI, sem autorreferência fixa.

279 questões completas/comentadas,1.395 alternativas/análises; LP0/HP9/GS119/SP13/CE138. Todas BLOQUEADA,0/2.200 aprovadas;faltam2.200. Corpus519 referências,417 pareamentos históricos (203 com gabarito primário,214 espelhados). Pesquisa e preparação não reduzem o saldo aprovado.

## Continuação

O ciclo iniciado após244 tem35 novas estruturadas; faltam65 até344.063 é checkpoint técnico parcial, não conclusão do lote100. Revisão acumulada em440 (faltam161),depois880/1320/1760/2200. Não ultrapassar o marco sem revisar todos os itens por ID/hash e critérios.

Ler SPEC,STATUS,INCREMENTAL_WORKFLOW e entrega063. As36 pendentes062 foram triadas:23 receberam comentário/manifesto063 e13 continuam retidas com motivo em research-holds-063.json. São análises de primeira autoria, não revisão independente nem revisão acumulada440. Fontes por opção têm limites explícitos; não equivalem a suporte integral das generalizações.

48 referências062 agora têm cadernos primários IBFC188/187/194, com hashes idênticos aos espelhos anteriores. Registro da mudança em primary-provenance-upgrade-063.json; os artefatos062 não foram reescritos. O índice público IBFC também forneceu189/207:34 posições novas só de pesquisa, ainda sem comentários/manifesto. Research063 contém23 referências anteriores comentadas +34 novas; não contar57 como novas referências ou como questões elaboradas.

Priorizar LP/GS/SP. ADM188Q40 tem conflito de gabarito com conceito de ciclos/fases; Q42/44/49 dependem de taxonomias não obtidas; Q45/Q50 não justificar por inferência forçada. SC187Q47/Q50,GH194Q31/32/43/48/49 seguem retidas. GH194Q41 foi fundamentada por texto docenteUFJF, mas é crítica descritiva ao recrutamento, não recomendação para negligenciar trabalhadores. SC187Q36 exige confronto normativo2023/2026.

Entre as novas34,189Q38 menciona RDCs antigas;207Q33 usa contagem histórica de municípios;207Q49 confunde limites de gestão e profissão. Reter para crítica antes de elaborar.189Q40 e207Q43 anuladas excluídas;189Q34/37/49/50 fora desta seleção por CLT/marketing/regime de servidores. Não transferir programas de cargos.

## Restrições e pendências preservadas

Meta LP500/HP100/GS500/SP100/CE1000. A distribuição anteriores/inéditas ficou pendente após a mudança para2.200. Não escrever inéditas antes da aprovação documental do marco1. Matriz de62 tópicos NOT_FROZEN, Português BLOCKED_PENDING_OFFICIAL_CONFIRMATION, retificações INCOMPLETE, zero âncoras verificadas. Não confundir a revisão editorial periódica com o marco1 ou com revisão médica independente.

SES-PE:061 obteve SRC019 em PDF pós-recursos espelhado,40 símbolos iguais à transcrição; continua sem primária/direitos liberados. IAUPE2018:9 estruturadas, Q36 anulada eQ38 retida por figura. IBFC clínica: ambiguidades Q33/34/54 e evidência específica Q44/45 ainda exigem adjudicação; ver acompanhamento058. HUGV/IADES: não transferir gabarito entre instituições/cargos de mesmo código.

AOCP Administração Hospitalar nacional2014/2015 JC47368: gabarito explicitamente preliminar, não registrado como definitivo. IBFC152 catálogo2020/capa2019: gabarito de status final não comprovado. SES-SC2026: tabelas sem identidade de cargo/tipo/versão não permitem conciliação. PCI com CAPTCHA não foi contornado.063 obteve189/207 no índice público do próprioIBFC.

Sem importação no banco ou publicação. Schema v3; conservar fontes/hashes/sidecars. Reuso comercial requer análise própria, não decorre de fonte pública. Não executar substituições destrutivas. Testes não aprovam conteúdo.

## Validação e envio

Executar pmpe_checkpoint.py, pmpe_corpus_test.py (55 testes), os sete builders e pmpe_review_cycle_test.py (8 testes). Regenerar coverage/progress quando os registros mudarem. CI executa importador Go em dry-run nos sete manifestos, sem banco; Go não está disponível localmente.

Checkout local é parcial: criar árvore GitHub com base na árvore remota, verificar nenhuma exclusão e somente paths planejados, conferir hashes dos arquivos locais, atualizar ref com expected_sha. Nunca substituir toda a árvore remota pela pasta local. Não incluir __pycache__. A execução continua apenas na sessão ativa.
