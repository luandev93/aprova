# Harrison 20e — validação estrutural pré-importação

Data da conferência: 2026-10-24  
Branch: `content/pmpe-harrison-section-i-complete`  
Estado: `STRUCTURAL_QA_PASS / CI_IMPORTER_VALIDATED_IN_DISPOSABLE_DB / IMPORT_BLOCKED`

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

A triagem semântica integral de repositório analisou **1.281/1.281 itens**, com zero grupos exatos de duplicatas (enunciado, enunciado + alternativas, texto completo), **9 grupos temáticos repetidos (18 questões; 9 pares temáticos possíveis)** e **1.576 pares candidatos lexicais**. Após a reescrita, III-24/III-150 tem score 0,174 e foi reclassificado como objetivos distintos; VI-24/IX-83 foi revalidado como dois objetivos diferentes após restaurar as questões ativas. VIII-40/VIII-45 e I-85/I-86 foram restaurados para os objetivos sequenciais originais. I-105/IV-11 foi diferenciado em resposta a manobras complementares (score 0,342, ante 0,445). VIII-77 e IX-92 foram também restauradas aos objetivos originais da fonte; I-134/VII-28 e IV-148/IX-28 seguem em revisão média. O piloto de fidelidade ao PDF alcança 60 IDs (51 realinhados), mas não representa auditoria integral. Os 1.281 IDs de origem foram conferidos contra os intervalos sequenciais do PDF sem lacunas; isso não substitui a revisão do objetivo clínico de todos os enunciados. Detalhes em `HARRISON_SEMANTIC_DEDUP_CANDIDATES.md`; não substitui revisão médico-editorial nem comparação com o banco publicado.

## Cobertura dos IDs de origem

A numeração de origem foi reconciliada entre PDF e lotes: I-1–I-156, II-1–II-95, III-1–III-286, IV-1–IV-171, V-1–V-95, VI-1–VI-46, VII-1–VII-118, VIII-1–VIII-95, IX-1–IX-123 e X-1–X-96. Total: **1.281/1.281 IDs presentes, sem lacunas**. A cobertura de IDs não comprova a fidelidade de conteúdo em cada questão; a auditoria-piloto atual registra 60 IDs revisados, 51 realinhados.

## Implementação e validação automatizada

Foram versionados a migração `000028_harrison_editorial_import`, a CLI `apps/api/cmd/harrison-import`, os testes unitários e o workflow `.github/workflows/validate-harrison-import.yml`. O modo padrão é dry-run sem conexão; a escrita exige allowlists explícitas para staging e um curso existente não publicado. A importação registra `PREPARED_QA`, `review_status=PENDENTE`, `is_active=false` e `difficulty=NULL`, preservando a proveniência Harrison.

A execução anterior [40126374927](https://github.com/luandev93/aprova/actions/runs/40126374927) terminou **verde** em PostgreSQL 16 descartável; a validação integral atual concluiu com sucesso em [40134395710](https://github.com/luandev93/aprova/actions/runs/40134978910):
- migrations até `000028`: aprovadas;
- teste unitário focado e compilação da CLI: aprovados;
- dry-run dos 57 lotes ativos: aprovado;
- análise semântica dos 1.281 itens: concluída, com artefato JSON anexado;
- teste de importação controlada: **28 inseridos**; reimportação idêntica: **28 ignorados, zero novos registros**;
- invariantes pós-importação: 28 questões `PREPARED_QA/PENDENTE/inactive`, dificuldade `NULL`, 140 alternativas, exatamente um gabarito correto por questão;
- lote divergente para ID Harrison já existente: rejeitado como esperado.

A primeira tentativa de integração falhou antes de chamar o importador porque `psql` incluiu a etiqueta `INSERT 0 1` junto do UUID capturado. O teste foi corrigido com `-qAtc` e a execução subsequente ficou verde.

**Escopo da validação:** banco efêmero no CI, não um staging real. A CLI/migração está verificada em ambiente descartável; a exportação real da produção ainda não foi feita. Importação integral, migração em staging real, adjudicação editorial e publicação permanecem bloqueadas.

## Resultado

- Validação estrutural dos lotes: **APROVADA**.
- Deduplicação textual contra 344 questões versionadas no repositório: **sem candidatos exatos**.
- Geração integral de candidatos semânticos no repositório: **CONCLUÍDA** (1.576 pares na fila lexical; adjudicação pendente). Adjudicação editorial e comparação contra o banco publicado: **PENDENTES**.
- Importação/publicação: **BLOQUEADA** até resolver mapeamento, revisão médica/editorial e QA em staging.
