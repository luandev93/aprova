# Auditoria inicial do repositório

Data: 04/10/2026. Branch criada: `content/pmpe-qom-clinica-geral-2026`. Base fixada: `5f2e24a433a014fe30b86ebb00a7071363b424c1`, branch `fix/question-carousel-persistence`.

## Evidências e escolha da base

Default branch é `claude/aprova-gcp-infrastructure-5wia6r`; README inicial é antigo. A linha de aplicação `claude/aprova-app-structure-build-sjjy5p` termina em cf961c2702ba4cf40ba85758d454b32ea1b6b039. A frente Médico Exu integrada termina em 1138717a7c1b8cc7866a727c369eccff464de7a3, 95 commits à frente dessa base. A frente de carrossel diverge da Exu (50 à frente/95 atrás) e de Auxiliar (5 à frente/715 atrás).

Escolha operacional: preservar a linha que contém a correção do carrossel e trabalhar apenas em documentação/pesquisa. Não afirmar que ela incorpora todos os releases ou representa o banco atual. Futuro release deve reconciliar a linha canônica e schema real; não implantar API a partir desta base automaticamente.

Clone Git e `git fetch --all --prune` não puderam ser executados: clone exige credenciais indisponíveis no shell. Inspeção equivalente de refs, árvore e histórico foi feita pelo acesso autenticado ao GitHub. Não registrar fetch como executado. Branch foi criada diretamente no SHA acima.

`docs/STATUS.md`, `docs/HANDOFF.md` e AGENTS.md raiz não existiam na base (404 confirmado). Há AGENTS em apps/web e vendor; nenhum arquivo desses escopos é alterado.

## Histórico recente lido

| Commit | Alteração |
|---|---|
| 5f2e24a | Build isolado do carrossel |
| 2faaa02 | Persistência de respostas no carrossel |
| 422c653 | Runbook admin alunos |
| 042edb5 | Histórico migration Exu 26 |
| d0d2cae | Teste/remover no acompanhamento |

## Arquivos examinados

README integral; docs/content-authoring-handoff.md; docs/content-import.md; apps/api/internal/contentimport/content.go; apps/api/cmd/content-import/main.go; migrations 000002_domain, 000003_lessons, 000007_question_bank e 000008_content_taxonomy; árvore de migrations até 27; scripts/audit_question_bank.py; cloudbuild.yaml e cloudbuild-release.yaml.

Referência editorial consultada na branch `codex/integracao-medico-exu-final`: docs/medico-plantonista-exu-2026-plano.md, handoff, currículo e builder. Estes arquivos não existem integralmente na base escolhida; usar URLs com ref explícita para reler. O handoff de Exu apresenta 82 aulas/1.203 questões produzidas e distingue autoria de validação médica. **Não copiar conteúdo nem importar o manifesto Exu.**

## Compatibilidade

Schema v3: Course → Subjects → Topics/Lessons → Questions → Options. Cinco opções, posições 1–5 e uma correta. Decode rejeita campos desconhecidos. IDs editoriais, licenças, currency, score e revisões detalhadas devem ficar em sidecars de autoria; adapter futuro projeta apenas campos aceitos.

| Estado/proveniência editorial | Manifesto legado |
|---|---|
| VALIDATED com todos gates | VALIDADA |
| DRAFT/PENDING/MEDICAL_REVIEW/EDITORIAL_REVIEW | Excluir do release; PENDENTE somente em staging |
| BLOCKED/REJECTED | Excluir |
| AOCP anterior aprovada | OFICIAL_OUTRA_BANCA + board=Instituto AOCP |
| Original aprovada | INEDITA_APROVA_VALIDADA |

O nome legado INEDITA_APROVA_VALIDADA não prova validação. `-replace` apaga árvore do curso e pode apagar histórico por cascade. Proibido nesta frente. Não reaproveitar cegamente o builder Exu: ele rejeita streak >3, regra incompatível com a especificação PMPE que admite repetições naturais. Auditores legados também têm limiares para amostras pequenas; revisar método antes de incorporá-los.

Migrations: esta árvore termina em 27, mas não há consulta ao banco real. Não reservar número 28/29 sem verificar linha canônica; registro de versões em outra frente não equivale a verificação atual.

## Verificações realizadas

Inspeção read-only de código e documentação; nenhuma suite Go, build web ou consulta a produção executada. Documentação/controle editorial serão verificados nesta sessão. Não confundir esse PASS documental com gates de release.
