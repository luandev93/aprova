# Deploy — Agente de Trânsito — Trindade/PE 2026

Estado: **pronto para deploy, curso despublicado** (`is_published: false`).

## Situação da branch em relação à base de destino

A branch `content/agente-transito-trindade-2026` fornece **conteúdo + a migration
000029**, mas foi criada sobre uma base antiga: contém apenas as migrations
`000001` e `000002` no diretório `apps/api/db/migrations/`, sem o comando
`content-import` nem as migrations `000003`–`000028`.

A base de destino (produção) já possui as migrations `000001`–`000028` e o
comando `content-import` (linhagem `content/auxiliar-administrativo-trindade-2026`,
commit `7d52026e`). O deploy deve ocorrer **sobre essa linhagem**, não como
checkout isolado da branch de conteúdo.

## Passos de deploy

1. Levar `apps/api/db/migrations/000029_agente_transito_module.up.sql` para o
   diretório de migrations da base de destino, imediatamente após a `000028`.
2. Aplicar a migration:
   ```bash
   make migrate-up   # golang-migrate: migrate -path db/migrations -database "$DATABASE_URL" up
   ```
   A migration é idempotente (`INSERT ... ON CONFLICT (slug) DO NOTHING` + UPDATE
   escopado por slug/course_id). Reaplicá-la não gera erro nem duplica registros.
3. Validar sem gravar:
   ```bash
   content-import -dry-run -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
   ```
   Esperado: `Manifest valid: 4 subject(s), 88 lesson(s), 1010 question(s), 5050 option(s)`.
4. Importar:
   ```bash
   content-import -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
   ```
   O curso entra com `is_published: false`.
5. Publicar depois, no admin (etapa separada, fora desta branch).

## Segurança (preservação de cursos e histórico dos alunos)

- A migration `000029` apenas cria o módulo `agente-transito` e ajusta
  `module_id`/`exam_weight_percent` do próprio curso `agente-transito-trindade-pe-2026`
  (escopado por slug/course_id). Não toca outros cursos.
- A importação é aditiva: escreve somente em `courses`, `subjects`,
  `curriculum_topics`, `lessons`, `lesson_topics`, `questions`, `lesson_questions`,
  `question_topics`, `question_options` e `question_sources`. Não altera
  `users`, `subscriptions`, `study_time`, progresso ou tentativas de simulado.
- Reimportar sem `-replace` recusa (`course slug already exists; refusing
  non-additive import`) — **não gera duplicatas**. Com `-replace`, substitui a
  árvore do mesmo slug de forma limpa (mesmas contagens, sem duplicatas).

## Ressalvas

- A migration `000029` não possui `.down.sql` (rollback não automatizado). É
  forward-only; uma reversão exigiria remoção manual do módulo/curso.
- Revisão cega concluída sobre as 670 questões autorais CTB/CONTRAN: 669/670
  (99,9%). Uma divergência aberta (`AT-CTB-020`, lote CTB-02): adjudicada como
  erro do revisor — o gabarito ("turismo" fora da composição do art. 10) está
  correto. A divergência `AT-CTB-314` (lote CTB-28) era erro de gabarito no
  draft (apontava "infração leve com multa de 50%" como a afirmativa incorreta;
  a incorreta é "cruzar pistas em viadutos, pontes ou túneis" — art. 254, II) e
  foi corrigida nesta sessão. A questão `AT-CTB-056` (lote CTB-05) recebeu flag
  `AMBIGUA` (duas alternativas indefensáveis) para revisão de redação; não afeta
  o gabarito.
- Alertas cosméticos de extensão de comentário/alternativa em
  `validacao/relatorio-lotes.json` (11 alertas, 0 erros) não bloqueiam o deploy.
