# Deploy — Agente de Trânsito — Trindade/PE 2026

Estado: **ensaio isolado registrado e manifesto com `is_published: false`**. A execução em produção cabe ao DSH após o fechamento editorial.

## Situação da branch em relação à base de destino

A branch `content/agente-transito-trindade-2026` fornece **conteúdo + a migration
000029**, mas foi criada sobre uma base antiga: contém apenas as migrations
`000001` e `000002` no diretório `apps/api/db/migrations/`, sem o comando
`content-import` nem as migrations `000003`–`000028`.

A linhagem de referência do ensaio inclui as migrations `000001`–`000028` e o comando `content-import` do release do Auxiliar Administrativo (`7d52026e`). Antes de executar em produção, conferir o SHA da aplicação implantada, a versão real em `schema_migrations` e se `000029` está livre nessa linhagem. Em caso de colisão, reconciliar a numeração com a base de destino.

## Passos de deploy

1. Conferir o SHA final do conteúdo, o hash do manifesto usado no ensaio, a versão das migrations e a existência prévia do slug `agente-transito-trindade-pe-2026`. Levar `apps/api/db/migrations/000029_agente_transito_module.up.sql` para o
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
5. Conferir 4 disciplinas, 88 aulas, 1.010 questões e 5.050 alternativas, carrosséis, pesos e acesso com uma conta de teste. Validar a publicação e a liberação pelo admin conforme a autorização do proprietário.

## Segurança (preservação de cursos e histórico dos alunos)

- A migration `000029` apenas cria o módulo `agente-transito` e ajusta
  `module_id`/`exam_weight_percent` do próprio curso `agente-transito-trindade-pe-2026`
  (escopado por slug/course_id). Não toca outros cursos.
- A importação é aditiva: escreve somente em `courses`, `subjects`,
  `curriculum_topics`, `lessons`, `lesson_topics`, `questions`, `lesson_questions`,
  `question_topics`, `question_options` e `question_sources`. Não altera
  `users`, `subscriptions`, `study_time`, progresso ou tentativas de simulado.
- Reimportar sem `-replace` recusa (`course slug already exists; refusing
  non-additive import`) e preserva a árvore existente. Se o slug já estiver presente, conferir se a importação anterior corresponde ao SHA pretendido. Para ajustes após publicação, preservar as referências usadas pelo histórico dos alunos.

## Ressalvas

- A migration `000029` não possui `.down.sql` (rollback não automatizado). É
  forward-only. Para conter um incidente de acesso, despublique o curso pelo admin e preserve os registros.
- Revisão cega concluída sobre as 670 questões autorais CTB/CONTRAN: 669/670
  (99,9%). O relatório histórico mantém uma divergência (`AT-CTB-020`, lote CTB-02), adjudicada como
  erro do revisor — o gabarito ("turismo" fora da composição do art. 10) está
  correto. A divergência `AT-CTB-314` (lote CTB-28) era erro de gabarito no
  draft (apontava "infração leve com multa de 50%" como a afirmativa incorreta;
  a incorreta é "cruzar pistas em viadutos, pontes ou túneis" — art. 254, II) e
  foi corrigida nesta sessão. A questão `AT-CTB-056` (lote CTB-05) recebeu flag
  `AMBIGUA` para revisão da redação. Conferir o fechamento desse item e dos demais alertas editoriais no SHA final.
- Alertas cosméticos de extensão de comentário/alternativa em
  `validacao/relatorio-lotes.json` (11 alertas, 0 erros) não bloqueiam o deploy.

## Conferência dos simulados

No commit `04cea3aa`, os quatro simulados contêm 200 IDs distintos e cobrem os 88 tópicos de aula. Os enunciados, textos das alternativas, respostas corretas e comentários coincidem com os arquivos editoriais nesse SHA. Repetir a geração e a conferência se um item selecionado for alterado.

## Reprodução do pacote

A partir do commit `2dadbfa`, a reconstrução local reproduziu byte a byte o manifesto, o banco consolidado, os vínculos e os quatro cadernos versionados. O manifesto reproduzido tem SHA-256 `c568c85ee9bb3d69339582eb2273cf964fbe5651b6f394ef033dfa45ec091535`.

O [log versionado](validacao/ensaio-importacao.log) registra o ensaio em PostgreSQL isolado. Como o log disponível não inclui o hash do manifesto, registrar juntos o SHA final da branch, o SHA-256 do manifesto e o log na próxima execução, após as correções editoriais. A reprodução dos arquivos acima foi local e não executou o importador.
