# Harrison 20e — contrato de mapeamento para importação em staging

Branch: `content/pmpe-harrison-section-i-complete`  
Data: 2026-10-24  
Estado: `CI_VERIFIED_IN_DISPOSABLE_DB / REAL_STAGING_PENDING / IMPORT_BLOCKED`

## Implementação versionada e verificada em CI

Foram adicionados à branch, sem deploy e sem acesso ao banco:

- `apps/api/db/migrations/000028_harrison_editorial_import.up.sql` e `000028_harrison_editorial_import.down.sql`: estado editorial separado, proveniência bibliográfica da obra, identidade externa única, bloqueio de ativação de `PREPARED_QA` e auditoria de execuções.
- `apps/api/cmd/harrison-import/main.go`: CLI dedicado; modo padrão é validação a seco sem conexão; o modo de escrita exige `-apply -target staging`, `APROVA_IMPORT_TARGET=staging`, allowlists explícitas de host e nome de banco, curso/disciplina existentes e curso não publicado. Não cria nem publica curso/disciplina. A operação é transacional e recusa divergência para IDs já existentes.
- `apps/api/cmd/harrison-import/main_test.go`: testes unitários de formato, status, contagem, gabarito, IDs duplicados e guardas de destino.
- `apps/api/Makefile`: alvos explícitos `harrison-dry-run` e `harrison-import-staging`.
- `scripts/harrison_export_published_questions.sql`, `scripts/harrison_compare_published_export.py` e `scripts/test_harrison_compare_published_export.py`: exportação read-only da base publicada + comparação local com fixtures sintéticas.

O importador grava cada questão como `editorial_status=PREPARED_QA`, `review_status=PENDENTE`, `is_active=false` e `difficulty=NULL` (não inventa dificuldade), com proveniência `MATERIAL_REFERENCIA_ADAPTADO` e referência estável `HARRISON20E:{source_id}`. Reimportação idêntica pula o item sem alterar seu estado de revisão; conteúdo divergente aborta a transação. Constraints do banco impedem que itens `PREPARED_QA` fiquem ativos.

**Resultado de CI:** migrations, compilação, testes unitários, dry-run e integração de importação/idempotência passaram em PostgreSQL 16 descartável. Foi inserido um lote de teste com 28 questões, a reimportação produziu 28 skips, as invariantes editoriais foram confirmadas e conteúdo divergente foi rejeitado.

**Limitação restante:** isso não equivale à execução em staging real. A migração não foi aplicada ao staging do projeto; nenhum lote Harrison foi importado no ambiente real, e nenhum deploy/publicação foi feito. A importação continua bloqueada até adjudicação semântica, exportação somente-leitura do banco publicado e aprovação médica/editorial.

## Observação sobre a suíte global

Uma primeira execução de `go test ./...` falhou em `TestMockExamAnswerAndSubmit` (`mock_exams_test.go:398`), porque `correct_count` foi retornado antes da submissão de uma prova tradicional. Para evitar misturar essa falha fora do escopo com o teste de segurança do importador, o workflow dedicado bloqueia em `go test ./cmd/harrison-import` e executa a integração efêmera separadamente. A suíte geral da API não está declarada aprovada e essa falha precisa de investigação própria.

## Verificação automatizada adicionada

O workflow `.github/workflows/validate-harrison-import.yml` usa somente PostgreSQL efêmero e não contém etapa de deploy. A execução [40125712834](https://github.com/luandev93/aprova/actions/runs/40125712834) passou: migrations, teste focal, build, dry-run dos 57 lotes, análise integral do corpus e teste de inserção/idempotência/divergência. O artefato `harrison-semantic-audit` foi publicado no workflow. Nenhuma escrita em staging real ou produção foi feita.

## Decisão operacional

**Não importar o corpus pelo endpoint administrativo atual de questões.** O endpoint é adequado ao CRUD comum, mas seu contrato não preserva todos os metadados Harrison e o schema aplica defaults que podem ativar uma questão. A importação exige migração e um adaptador dedicado, executável exclusivamente contra staging. Nenhuma escrita em banco foi feita.

## Contrato atual verificado no código

Referências no branch atual:

- Handler: `apps/api/internal/httpserver/questions.go`.
- Queries SQL: `apps/api/db/queries/questions.sql`.
- Migração da proveniência: `apps/api/db/migrations/000007_question_bank.up.sql`.
- Migração de taxonomia/revisão: `apps/api/db/migrations/000008_content_taxonomy.up.sql`.
- Migração de ativação: `apps/api/db/migrations/000021_question_active.up.sql`.

O handler `POST /api/admin/courses/{courseID}/subjects/{subjectID}/questions` aceita `statement`, `explanation` e `options[]` (`body`, `is_correct`, `position`). Recebe `subjectID` pela rota. Não aceita/persiste `source_id`, `topic`, `status`, referência de origem, estado editorial nem `is_active`.

O schema já tem partes reutilizáveis, mas com semânticas incompletas para o corpus:

- `questions.source_type`: restrição atual limitada a `OFICIAL_IGEDUC`, `OFICIAL_OUTRA_BANCA` e `INEDITA_APROVA_VALIDADA`.
- `question_sources.source_type`: a migração 008 também permite `LEGADO_NAO_OFICIAL`, mas não possui uma categoria explícita para questão própria adaptada de obra de referência.
- `questions.review_status`: `PENDENTE`, `VALIDADA` ou `BLOQUEADA`; não guarda o valor editorial exato `PREPARED_QA`.
- `questions.is_active`: a migração 021 cria a coluna com default `true`. Usar o POST comum sem reforçar o fluxo pode deixar questões elegíveis em aulas/simulados antes de revisão.
- `questions.topic` existe como texto, enquanto `curriculum_topics` e `question_topics` guardam a taxonomia por IDs. O texto Harrison não deve ser ligado a um tópico do edital por correspondência aproximada sem crosswalk explícito.
- `questions.difficulty` tem default de banco `MEDIO` no contrato atual. O lote Harrison não fornece necessariamente essa classificação; aceitar o default silenciosamente inventaria metadado editorial.

## Contrato proposto para o adaptador

### 1. Proveniência explícita

Adicionar migração compatível que permita uma categoria, por exemplo `MATERIAL_REFERENCIA_ADAPTADO`, nas restrições pertinentes de proveniência e guarde, sem se passar por prova oficial:

- título da obra: *Harrison's Principles of Internal Medicine — Self-Assessment and Board Review*;
- edição 20; publicação 2021;
- ID original estável, por exemplo `HARRISON20E:I-41`;
- observação de que o item foi reescrito/adaptado editorialmente para o APROVA e não é uma questão oficial de banca.

Preferir campos genéricos de fonte (título, edição e ano de publicação) na tabela `question_sources`, em vez de preencher `board`, `exam_title` ou `exam_year` com valores semanticamente falsos. Manter também uma referência estável no item para facilitar reconciliação/idempotência. Não promover um item a `INEDITA_APROVA_VALIDADA` apenas por ter passado na validação estrutural.

### 2. Estado editorial separado do estado operacional

Adicionar um campo editorial explícito, com validação, que preserve pelo menos `PREPARED_QA`, `APPROVED`, `REJECTED` e `SUPERSEDED`. Para o lote atual, gravar exatamente `PREPARED_QA` e mapear para:

- `review_status = 'PENDENTE'`;
- `is_active = false`;
- sem marcar `VALIDADA`;
- sem publicar ou incluir em aulas/simulados.

O novo campo editorial deve ser adicionado sem reclassificar automaticamente as questões legadas existentes. O valor de estado do lote não pode ser inferido a partir de um hash, nem do sucesso de inserção.

### 3. Disciplina, tópico e dificuldade

- Resolver curso e disciplina por identificadores canônicos existentes no banco de staging; falhar se não houver mapeamento explícito. Não criar curso/disciplina por nome aproximado durante a importação.
- Manter `topic` textual de origem e gerar um crosswalk revisado para `curriculum_topics.id` / `question_topics`. Não inferir vínculo oficial ao edital exclusivamente pelo texto do tópico.
- Preservar cinco alternativas e as posições originais do lote.
- Não inventar dificuldade. Antes da importação, definir regra editorial de dificuldade ou tornar o valor ausente representável para questões não aprovadas; bloquear se o schema obrigar default `MEDIO` sem decisão editorial.

### 4. Idempotência e integridade

- Usar a referência de fonte estável e o ID Harrison como chave externa de reconciliação.
- Se uma referência já existir, comparar hashes de enunciado/alternativas e a proveniência. Conteúdo divergente para a mesma referência deve interromper o lote e exigir resolução manual; não sobrescrever questão existente.
- Executar cada lote em transação; rollback integral em falha.
- Criar um manifesto de importação com versão do adaptador, lote, hash do arquivo, contagem esperada, contagem inserida/rejeitada e timestamp.
- Não tratar `counts.total` do arquivo como fonte de verdade sem compará-lo com `questions.length`.

### 5. Proteção obrigatória de ambiente

O importador deve ter guarda dupla: configuração explícita `target=staging` e verificação positiva do host/banco de staging permitido. Qualquer target desconhecido ou identificado como produção deve abortar antes da primeira escrita. O importador não deve disponibilizar opção de promoção/publicação. Não executar `migrate up`, importação ou deploy neste checkpoint.

## Testes de aceitação antes de conectar a staging

1. Migração reversível/compatível e geração de SQLC conferida.
2. Testes unitários para mapeamento de cada campo e rejeição de estados desconhecidos.
3. Teste com lote pequeno em banco de teste: cinco alternativas por questão, um único gabarito, IDs e tópicos preservados, proveniência íntegra.
4. Assertiva pós-importação de que todos os itens recém-criados estão `PREPARED_QA`, `PENDENTE` e `is_active=false`.
5. Reimportação idempotente: nenhuma duplicação; divergência de conteúdo interrompe o lote.
6. Testes de falha/rollback e recusa explícita quando o destino não é staging.
7. Exportação somente-leitura do banco publicado para deduplicação antes da importação integral em staging.
8. Revisão semântica e médica/editorial e aprovação humana separadas da validação estrutural.

## Situação

O mapeamento foi analisado contra o handler e as migrações versionadas. **O adaptador ainda não foi implementado nem testado**; a importação continua bloqueada. Próximo passo de engenharia: propor e testar a migração de proveniência/estado editorial, criar o adaptador dedicado e cobrir os testes acima em ambiente local ou staging.