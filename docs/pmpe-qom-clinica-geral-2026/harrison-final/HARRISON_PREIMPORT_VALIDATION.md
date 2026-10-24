# Harrison 20e — validação estrutural pré-importação

Data da conferência: 2026-10-24  
Branch: `content/pmpe-harrison-section-i-complete`  
Estado: `STRUCTURAL_QA_PASS / IMPORT_MAPPING_BLOCKED`

## Escopo conferido

- **57 arquivos de lote ativos** do conjunto de remediação; o agregado `BATCH_030_KEEP_SECTION_VI.json` foi excluído por `SUPERSEDED_NOT_FOR_IMPORT`.
- **1.281 questões** no conjunto ativo.
- Todos os lotes ativos analisados contêm JSON válido, schema editorial `aprova.harrison-remediation.v1`, raiz `PREPARED_QA`, contagem consistente com `questions.length`, campos obrigatórios e estado por questão consistente.
- Em cada questão: `source_id`, `topic`, `statement` e `explanation` não vazios; cinco alternativas com texto e posição inteira; exatamente uma alternativa marcada `is_correct: true`.
- Foi corrigida a contagem editorial stale em dois lotes: Seção V MODERNIZE tinha 30 objetos mas declarava 22; Seção VI MODERNIZE tinha 14 objetos mas declarava 12. Os metadados agora refletem 30/30 e 14/14.

## Integridade de IDs e duplicidade textual

- Índice dos lotes ativos: **1.281 entradas / 1.281 IDs de origem únicos**.
- Hashes normalizados internos (FNV-1a 32-bit): **0 colisões/repetições** de enunciado e **0** de enunciado + alternativas no índice.
- Foram recontadas as questões dos nove arquivos de staging versionados: `iaupe-2018-hp.json` (9), `ibfc-2023.json` (38), `incremental-061.json` (100), `incremental-062.json` (12), `incremental-063.json` (23), `incremental-064.json` (25), `incremental-065.json` (40), `pmgo-2022.json` (37) e `pmrn-2022.json` (60), totalizando **344**.
- O cruzamento de hash do enunciado normalizado Harrison × staging encontrou **0 candidatos exatos**. A auditoria anterior também registra zero correspondências exatas de enunciado + alternativas.
- Limitação importante: isto **não** comprova ausência de duplicatas semânticas e **não** cobre todo o banco publicado em produção. É necessária exportação somente-leitura do banco ativo e revisão de candidatos semânticos antes de importar.

## Contrato de API — bloqueio de mapeamento

O handler atual `apps/api/internal/httpserver/questions.go` aceita `statement`, `explanation` e `options[]` com `body`, `is_correct` e `position`, e recebe `subjectID` pela rota. A parte nuclear de questão/alternativas dos lotes está compatível com esse formato.

Entretanto, o payload de lote também contém `source_id`, `topic` e `status`, que o handler atual não persiste. A tabela `questions` tem colunas para `topic` e proveniência, mas `000007_question_bank.up.sql` limita `source_type` a `OFICIAL_IGEDUC`, `OFICIAL_OUTRA_BANCA` ou `INEDITA_APROVA_VALIDADA`. Não se deve marcar material `PREPARED_QA` como validado nem importar por um fluxo que perca a proveniência.

**Ação antes de qualquer importação:** definir e testar um adaptador/importer explícito para o modelo de lote, mapear módulo/curso, disciplina e tópico, preservar proveniência Harrison e status editorial em campos compatíveis, e executar integração apenas em staging. Não houve acesso de escrita ao banco nem publicação.

## Progresso após a validação estrutural

Foi criado o contrato de mapeamento seguro em `harrison-final/HARRISON_STAGING_IMPORT_MAPPING.md`. A revisão do código confirmou que o endpoint administrativo comum não preserva todos os metadados editoriais e a coluna `is_active` tem default `true`; por isso, nenhuma importação deve usar esse endpoint. Ainda não existe importador dedicado executado/testado em staging.

A triagem semântica avançou: o pré-filtro por tópico completo encontrou 28 grupos repetidos (57 itens; 30 pares possíveis), e uma varredura lexical parcial analisou 482/1.281 questões, destacando quatro pares de prioridade alta para decisão humana: `I-31/V-95`, `I-89/III-107`, `X-29/I-73` e `I-35/I-38`. Relatório: `HARRISON_SEMANTIC_DEDUP_CANDIDATES.md`. Isso **não** fecha a deduplicação semântica integral nem a comparação com o banco publicado.

## Implementação inicial de importação segura (não executada)

Após a inspeção do contrato, foram versionados a migração `000028_harrison_editorial_import`, a CLI `apps/api/cmd/harrison-import` (dry-run por padrão, guardas de staging, transação/idempotência e proveniência) e testes unitários de validação. O desenho inclui `PREPARED_QA` como estado editorial explícito, `review_status=PENDENTE`, `is_active=false` e dificuldade nula para não inventar metadados.

Esses arquivos **ainda não foram compilados, testados nem aplicados a um banco**. A validação estrutural dos lotes é independente e não representa validação do importador. Não houve conexão de escrita em staging ou produção.

## Resultado parcial da primeira execução de CI

A migração `000028` e as anteriores aplicaram sem erro em PostgreSQL 16 efêmero. O comando `go test ./...` compilou e executou com sucesso o pacote `cmd/harrison-import`, mas terminou em falha no teste existente `TestMockExamAnswerAndSubmit` (`apps/api/internal/httpserver/mock_exams_test.go:398`): `correct_count` aparece antes de submeter uma prova tradicional. A causa ainda precisa ser investigada; essa falha não pode ser ignorada para declarar a suíte geral verde.

O workflow foi ajustado para separar o teste focado do importador e não interromper os testes de lote/idempotência por essa falha de escopo mais amplo. Execução atual: [Harrison importer safety validation](https://github.com/luandev93/aprova/actions). A validação completa do importador permanece pendente até o pipeline atualizado terminar.

## Automação de QA criada

A validação de importação agora possui workflow de CI dedicado em `.github/workflows/validate-harrison-import.yml`, usando apenas PostgreSQL efêmero. Ele cobre as migrações, compilação/testes Go, dry-run dos lotes ativos e invariantes de staging. O status da execução está pendente; até a conclusão, a nova CLI/migração não deve ser considerada validada.

## Resultado

- Validação estrutural dos lotes: **APROVADA**.
- Deduplicação textual contra 344 questões versionadas no repositório: **sem candidatos exatos**.
- Deduplicação semântica e contra o banco completo de produção: **PENDENTES**.
- Importação/publicação: **BLOQUEADA** até resolver mapeamento, revisão médica/editorial e QA em staging.
