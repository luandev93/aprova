# Retomar o Intensivão APROVA

## Contexto mínimo

Feature progressiva inspirada no hábito do Duolingo, com identidade própria, dentro do APROVA e liberada por aluno. Português e Matemática geral vão do zero ao intermediário; Raciocínio Lógico pertence a Matemática e vai do zero ao avançado. É base transversal robusta, sem promessa de aprovação universal. Nenhum conteúdo está publicado e nenhum deploy foi autorizado.

## Fonte de verdade

1. Repositório `luandev93/aprova`, branch `feat/intensivao-adaptativo`.
2. Ler primeiro `docs/intensivao/status.json`, `PLANO_MESTRE.md` e este arquivo.
3. Base inicial: `cf961c2702ba4cf40ba85758d454b32ea1b6b039`, branch `claude/aprova-app-structure-build-sjjy5p`.
4. A branch padrão do GitHub é de infraestrutura; não usá-la como base funcional por engano.

## Estado editorial atual

Há três matrizes, todas com chaves estáveis:

- `MATRIZ_PORTUGUES.md`: 12 unidades, 72 missões, zero ao intermediário.
- `MATRIZ_MATEMATICA.md`: 12 unidades, 72 missões, zero ao intermediário.
- `MATRIZ_RACIOCINIO_LOGICO.md`: 12 unidades, 72 missões, zero ao avançado.

Conteúdo escrito em rascunho:

- Português `PT-U01-M01` a `PT-U01-M06`: Unidade 1 completa em autoria inicial, 72 atividades.
- Matemática `MT-U01-M01`: 12 atividades.
- Raciocínio Lógico — Unidade 1, Missão 1: 12 atividades.

Total atual: 216 missões planejadas, 8 missões redigidas e 96 atividades em rascunho. O Português está completo apenas em autoria inicial. Todas as missões exigem segunda revisão, variantes próprias de diagnóstico/revisão, acessibilidade e verificação de similaridade antes de validação.

## Apresentação do progresso

Usar barras horizontais como visão principal, conforme `docs/intensivao/PROGRESSO_HORIZONTAL.md`. Não substituir estados diferentes por uma porcentagem única: redigido, validado, publicado e domínio do aluno são métricas separadas.

## Próxima ação concreta

1. Escrever integralmente as Missões 2–6 da Unidade 1 de Matemática.
2. Completar as Missões 2–6 da Unidade 1 de Raciocínio Lógico.
3. Fazer segunda revisão das missões e produzir variantes distintas de diagnóstico/revisão, começando por Português.
4. Depois concluir os contratos técnicos de acesso/modalidade, sessão, idempotência, publicação e critérios de domínio.
5. Só então preparar migration/importador e validar baseline com Postgres de teste.

Não reiniciar o plano nem declarar funcionalidade existente.

## Evidência e limites

O relatório técnico 2015–2025 do responsável foi integralmente roteado em `INCORPORACAO_RELATORIO_2015_2025.md`. Estrelas, percentuais, tendências, pesos e cotas sem corpus continuam hipóteses: não entram na interface ou marketing. Redação Oficial segue o MRPR 3ª edição e é extensão por edital. Matemática avançada/setorial também é extensão por edital.

Preservar Go/Next/PostgreSQL/Firebase Auth. Acesso por `user_modules`, com proposta de módulo único `intensivao`. Progresso do intensivão é separado de aulas e simulados; correção é do servidor; atividades são inéditas.

## Cuidados permanentes

- Não mesclar automaticamente `feat/admin-student-monitoring`.
- Não reservar migration sem reler a branch atual.
- Não criar outro `StudyTimeTracker`.
- Não presumir que o importador v3 aceita numérico/lacunas.
- Não cruzar liberações entre intensivão e cursos.
- Não inventar preço, expiração ou roles.
- Não publicar conteúdo, aplicar SQL em produção ou executar release sem autorização.
- Não confundir fonte parcial local com checkout completo.

## Checkpoint obrigatório

Ao encerrar: atualizar status/evidências, registrar decisões e bloqueios, commitar na branch, confirmar o SHA remoto e deixar a próxima tarefa explícita. Não guardar credenciais nem dados de alunos.

## Texto para outro chat

> Continue o Intensivão do APROVA em luandev93/aprova, branch feat/intensivao-adaptativo. Leia docs/intensivao/CONTINUAR_AQUI.md, status.json e PLANO_MESTRE.md. Retome a próxima tarefa; preserve cursos existentes e atualize o checkpoint. Não faça deploy sem autorização.
