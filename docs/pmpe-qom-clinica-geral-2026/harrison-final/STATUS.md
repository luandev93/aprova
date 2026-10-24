# Harrison 20e — STATUS

Branch: `content/pmpe-harrison-section-i-complete`

Inventário/revisão científica: **1.281/1.281**. Perdidas/descartadas: **0**. Produção intocada.

Distribuição editorial canônica: **682 KEEP + 443 MODERNIZE + 20 REPAIR + 135 REBUILD + 1 HISTORICAL_BONUS = 1.281**. Aderência: **917 EDITAL_CE + 13 TRANSVERSAL + 351 BONUS**. Intervenções científicas/editoriais obrigatórias: **598/598 concluídas**.

## KEEP adaptados em redação própria APROVA
- I **76/76**
- II **38/38**
- III **168/168** — BATCH_027, Parts 1–6
- IV **129/129** — BATCH_028, Parts 1–5
- V **54/54** — BATCH_029, Parts 1–2
- VI **29/29** — `BATCH_030_KEEP_SECTION_VI_PART1.json` (14) + `BATCH_030_KEEP_SECTION_VI_PART2.json` (15). `VI-18` permanece em MODERNIZE. O lote agregado antigo foi marcado `SUPERSEDED_NOT_FOR_IMPORT`; importar apenas os dois lotes separados.
- VII **53/53** — `BATCH_031_KEEP_SECTION_VII_PART1.json` (28) + `BATCH_031_KEEP_SECTION_VII_PART2.json` (25). `VII-115` conta exclusivamente como REBUILD. `VII-94` foi mantida em KEEP segundo a distribuição canônica e adaptada com nomenclatura atual de colangite biliar primária.
- VIII **38/38** — `BATCH_032_KEEP_SECTION_VIII_PART1.json` (19) + `BATCH_032_KEEP_SECTION_VIII_PART2.json` (19). Cobertura validada: 95/95 IDs únicos, sem ausências ou duplicações.
- IX **41/41** — `BATCH_033_KEEP_SECTION_IX_PART1.json` (20) + `BATCH_033_KEEP_SECTION_IX_PART2.json` (21). Cobertura validada: 123/123 IDs únicos, sem ausências ou duplicações.
- X **56/56** — `BATCH_034_KEEP_SECTION_X_PART1.json` (28) + `BATCH_034_KEEP_SECTION_X_PART2.json` (28). Cobertura validada: 96/96 IDs únicos, sem ausências ou duplicações.

**KEEP adaptados: 682/682 (100%). Corpus em `PREPARED_QA`: 1.281/1.281 (100%).** Todos os itens foram preservados e adaptados/revisados no fluxo editorial. `PREPARED_QA` não equivale a aprovação editorial final, integração no banco ativo ou publicação.

## Auditoria de figuras concluída

Inventário consolidado: `docs/pmpe-qom-clinica-geral-2026/HARRISON_FIGURE_AUDIT.md`. **119/119 vínculos explícitos** nas Seções I–IX cruzados com os objetos ativos e classificados como `TEXT_SUBSTITUTE_VALIDATED`. A inspeção visual das páginas impressas **667–681** da Seção X também foi concluída: não foram encontradas figuras clínicas, radiografias ou gráficos associados às questões; apenas um motivo decorativo na abertura. A conferência visual deverá ser repetida depois da deduplicação como teste de regressão. A autonomia textual não equivale a aprovação médica/editorial integral.

## Deduplicação e validação estrutural

- Índice dos lotes Harrison ativos: **1.281 entradas, 1.281 IDs únicos**, sem hashes repetidos de enunciado ou de enunciado + alternativas.
- Cruzamento textual com os **344 itens** dos nove arquivos de staging versionados: **0 candidatos exatos por hash normalizado**. A deduplicação semântica e contra todo o banco publicado de produção permanece pendente; esse resultado não autoriza importação.
- Validação estrutural dos **57 lotes ativos / 1.281 objetos**: JSON e schema editorial `aprova.harrison-remediation.v1` válidos; campos obrigatórios presentes; cinco alternativas por questão; exatamente uma alternativa correta. Metadados de contagem corrigidos em `BATCH_018_MODERNIZE_SECTION_V.json` (30/30) e `BATCH_019_MODERNIZE_SECTION_VI.json` (14/14).
- Relatórios: `harrison-final/HARRISON_DEDUP_AUDIT.md`, `harrison-final/HARRISON_PREIMPORT_VALIDATION.md`, `harrison-final/HARRISON_SEMANTIC_DEDUP_CANDIDATES.md` e `harrison-final/HARRISON_STAGING_IMPORT_MAPPING.md`.

### Triagem de quase-duplicatas

- Pré-filtro integral por tópico: **1.281/1.281** itens, **28 grupos** repetidos, **57 questões** e **30 comparações em pares** possíveis.
- Varredura lexical parcial: **482/1.281** questões em 20 arquivos de lote; **376 pares** atingiram limiares amplos de similaridade para revisão (não são duplicatas confirmadas).
- Comparação manual inicial: **4 pares de prioridade alta** — `I-31/V-95`, `I-89/III-107`, `X-29/I-73` e `I-35/I-38` — devem ficar bloqueados para importação conjunta até adjudicação médica/editorial.
- Relatório: `harrison-final/HARRISON_SEMANTIC_DEDUP_CANDIDATES.md`. A varredura integral dos demais **799 itens** e a exportação somente-leitura de produção continuam pendentes.

**Bloqueio de importação:** o endpoint CRUD comum continua incompatível com o lote e seu default de `is_active` é `true`. Uma implementação inicial foi adicionada na branch: migrações `000028`, CLI dedicado com dry-run por padrão, guardas explícitas de staging, checks editoriais no banco e testes unitários. **Ainda não foi compilada nem testada, a migração não foi aplicada e nenhuma importação foi executada.** Só avançar após executar testes, revisar migrations e validar o comportamento contra uma base de staging isolada. Nenhuma escrita no banco ou publicação ocorreu.

### Resultado parcial do CI

- As migrações até `000028_harrison_editorial_import` passaram aplicadas em PostgreSQL 16 efêmero.
- Na primeira execução da suíte `go test ./...`, o pacote novo `cmd/harrison-import` passou (`ok .../cmd/harrison-import 0.005s`), mas a suíte completa falhou em `TestMockExamAnswerAndSubmit`, arquivo `apps/api/internal/httpserver/mock_exams_test.go:398`: a resposta de prova tradicional não finalizada expôs `correct_count`, contrariando a asserção do teste.
- Isso é uma falha do conjunto de testes da API a investigar separadamente; ainda não há evidência suficiente para atribuí-la a uma regressão ou declará-la preexistente.
- O workflow foi ajustado para executar o teste focado do importador primeiro e continuar os testes de staging mesmo se a suíte geral voltar a falhar. A execução atual dessa revisão ainda está pendente.

### Automação de validação em andamento

- Foi adicionada a CLI `apps/api/cmd/harrison-import`, sua migração `000028`, testes unitários e os alvos `harrison-dry-run` / `harrison-import-staging`.
- O workflow `.github/workflows/validate-harrison-import.yml` usa PostgreSQL efêmero; não recebe secrets de produção nem possui etapas de deploy. O plano é testar todas as migrações, a suíte Go, dry-run dos 57 lotes ativos, inserção de 28 questões, reimportação sem duplicar e bloqueio de conteúdo divergente.
- A varredura lexical completa foi automatizada em `scripts/harrison_semantic_audit.py`; o workflow produz um artefato para análise, sem editar os lotes.
- **CI pendente:** a execução atual ainda não terminou. A implementação permanece `UNVERIFIED` até resultado verde e revisão dos logs/artefato. Nenhuma execução contra staging real ou produção foi feita.

## Próximas etapas obrigatórias

1. Adjudicar primeiro os quatro pares de prioridade alta; ampliar a comparação lexical para os 799 itens ainda não varridos e revisar os demais candidatos; obter exportação somente-leitura do banco ativo para a deduplicação final. A conexão de produção não foi utilizada.
2. Implementar e testar o adaptador/importer dedicado conforme `harrison-final/HARRISON_STAGING_IMPORT_MAPPING.md`, incluindo status `PREPARED_QA`, proveniência, idempotência e `is_active=false`.
3. Reexecutar auditoria de regressão das figuras, deduplicar e executar QA/revisão médica-editorial em staging.
4. Somente após aprovação: canário e smoke test; qualquer publicação em produção deve ser deliberada e manual.

## Nota de contagem
Para as Seções VIII, IX e X, os totais canônicos foram calculados pela expansão dos IDs individuais, não pela quantidade de linhas agrupadas nas revisões científicas. Cobertura validada contra os lotes KEEP, MODERNIZE e REBUILD: VIII **95/95**, IX **123/123**, X **96/96**, sem IDs ausentes ou duplicados.

Referências: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071`–`medical-080`.
