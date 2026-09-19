# Retomar o Intensivão APROVA

## Contexto mínimo

O usuário pediu uma feature grande inspirada no aprendizado progressivo do Duolingo, com identidade própria, dentro do APROVA, liberada por aluno. Escopo confirmado: Português e Matemática geral começam do zero e avançam até o nível intermediário; Raciocínio Lógico fica dentro de Matemática e vai do zero ao avançado, priorizando os conteúdos recorrentes em concursos. Trata-se de uma base transversal robusta, sem promessa absoluta de aprovação em todo edital. Nesta primeira etapa foram solicitados análise, branch e plano durável; somente documentação foi entregue.

## Fonte de verdade

1. Repositório `luandev93/aprova`, branch `feat/intensivao-adaptativo`.
2. Ler `docs/intensivao/status.json` e `PLANO_MESTRE.md` nessa branch.
3. Consultar `ANALISE_REPOSITORIO.md` para caminhos e limitações da inspeção.
4. A base inicial é `cf961c2702ba4cf40ba85758d454b32ea1b6b039`, da branch `claude/aprova-app-structure-build-sjjy5p`. A branch padrão do GitHub é outra, de infraestrutura.

## Próxima ação concreta

Começar F1: obter checkout completo da branch, conferir AGENTS.md e mudanças desde o checkpoint, comparar a canônica e `feat/admin-student-monitoring`, derivar as matrizes de Português e Matemática do blueprint consolidado, revisar a matriz de 12 unidades/72 missões de Raciocínio Lógico, completar as missões 2–6 da Unidade 1 e escrever o contrato de acesso/modalidade, sessões, idempotência, publicação e critérios pedagógicos. Em seguida validar baseline com Postgres de teste antes da primeira migration. Não reiniciar o plano e não declarar funcionalidade existente.

O relatório técnico 2015–2025 fornecido pelo responsável foi integralmente roteado em `docs/intensivao/INCORPORACAO_RELATORIO_2015_2025.md`. Tratar estrelas, percentuais, tendências e cotas como hipóteses não verificadas; não levá-las à interface ou marketing sem auditoria reproduzível. Redação Oficial segue o MRPR 3ª edição e extensões matemáticas avançadas continuam condicionadas ao edital.

Arquivos novos já iniciados: `docs/intensivao/MATRIZ_RACIOCINIO_LOGICO.md` e `content/intensivao/raciocinio-logico/unidade-01-atencao-regras-conclusoes.md`. A Missão 1 possui 12 atividades em rascunho e exige segunda revisão antes de validação.

Preservar stack Go/Next/PostgreSQL/Firebase Auth. Liberação por `user_modules`; proposta de módulo único `intensivao` com Português/Matemática. Progresso de missões separado do progresso de aulas e simulados. Corrigir no servidor. Novos exercícios sem cópia literal do banco de cursos. Piloto planejado: 12 missões e pelo menos 96 atividades revisadas.

## Cuidados que não podem se perder

- Não mesclar automaticamente a branch de monitoramento: ela contém trabalho válido que precisa de integração consciente.
- Não usar a maior migration conhecida (000021) para reservar número sem reler a branch atual.
- Não criar outro StudyTimeTracker: já existe um global, com dados aproximados.
- Não usar o importador v3 como se suportasse numérico/lacunas; ele exige cinco alternativas.
- Não liberar intensivão automaticamente para quem já possui curso, nem cursos para quem possui intensivão.
- Não alterar cobrança, expiração ou roles por suposição.
- Não publicar conteúdo, aplicar SQL em produção ou executar Cloud Build de release sem autorização correspondente.
- Não confundir fonte parcial local com checkout; obter o repositório completo para testes.

## Checkpoint ao encerrar cada sessão

Atualizar status das tarefas e evidências; registrar decisões novas e bloqueios; commitar/push na branch; confirmar SHA remoto; deixar a próxima tarefa explícita. Não armazenar credenciais ou dados de alunos nos documentos. Percentual global de implementação fica indefinido até haver escopo estimável; planejamento concluído não significa feature concluída.

## Texto curto para abrir outro chat

> Continue o Intensivão do APROVA no repositório luandev93/aprova, branch feat/intensivao-adaptativo. Leia primeiro docs/intensivao/CONTINUAR_AQUI.md, status.json e PLANO_MESTRE.md. Retome a próxima tarefa pendente, preserve os cursos atuais e atualize o checkpoint a cada entrega. Não faça deploy sem autorização.
