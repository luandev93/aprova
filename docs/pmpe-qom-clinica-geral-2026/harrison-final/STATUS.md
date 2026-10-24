# Harrison 20e — STATUS

Branch: `content/pmpe-harrison-section-i-complete`

Inventário e QA estrutural: **1.281/1.281**; cobertura dos IDs de origem contra a numeração do Harrison 20e: **1.281/1.281, sem lacunas**. Fidelidade do conteúdo adaptado: piloto de **60 IDs revisados, 51 realinhados e nove mantidos**; auditoria de conteúdo completa ainda pendente. Perdidas/descartadas: **0**. Produção intocada.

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
- Cobertura dos IDs contra a numeração do PDF original: **1.281/1.281**, sem lacunas nas dez seções. Isso valida a cobertura dos identificadores, não a fidelidade de cada enunciado adaptado.
- Cruzamento textual com os **344 itens** dos nove arquivos de staging versionados: **0 candidatos exatos por hash normalizado**. A deduplicação semântica e contra todo o banco publicado de produção permanece pendente; esse resultado não autoriza importação.
- Validação estrutural dos **57 lotes ativos / 1.281 objetos**: JSON e schema editorial `aprova.harrison-remediation.v1` válidos; campos obrigatórios presentes; cinco alternativas por questão; exatamente uma alternativa correta. Metadados de contagem corrigidos em `BATCH_018_MODERNIZE_SECTION_V.json` (30/30) e `BATCH_019_MODERNIZE_SECTION_VI.json` (14/14).
- Relatórios: `harrison-final/HARRISON_DEDUP_AUDIT.md`, `harrison-final/HARRISON_PREIMPORT_VALIDATION.md`, `harrison-final/HARRISON_SEMANTIC_DEDUP_CANDIDATES.md` e `harrison-final/HARRISON_STAGING_IMPORT_MAPPING.md` e `harrison-final/HARRISON_PRODUCTION_DEDUP_HANDOFF.md`.

### Auditoria-piloto de fidelidade dos IDs de origem

A comparação consolidada com o PDF original registra **59 IDs revisados**, dos quais **50 foram realinhados** ao objetivo de origem e permanecem `PREPARED_QA`; nove foram mantidos por alinhamento original ou modernização defensável. Além do piloto inicial, a revisão mais recente corrigiu objetivos em sepse pós-esplenectomia, apresentação da peritonite bacteriana espontânea, peritonite em diálise peritoneal, fibromialgia, difteria, rastreamento de câncer de pulmão, cessação do tabagismo, anemia megaloblástica/perniciosa, resistência ESBL, coqueluche e epidemiologia de diabetes/tabagismo. `VI-24` e `IX-83` foram revalidadas após regressão do conteúdo ativo, mas não contadas novamente. Relatório: `HARRISON_SOURCE_ID_FIDELITY_AUDIT.md`.

**Importante:** a fidelidade de fonte de todos os 1.281 IDs ainda não foi auditada. A revisão integral deve continuar antes de qualquer importação integral/publicação; sem descartar questões, corrigir cada desvio e documentar os objetivos mantidos.

### Triagem integral de quase-duplicatas

- CI atual: **1.281/1.281 questões em 57 lotes**; zero grupos exatos de enunciado, enunciado + alternativas e texto completo.
- Tópicos repetidos: **9 grupos**, envolvendo **18 questões** e **9 pares** possíveis.
- Fila lexical integral: **1.576 candidatos** para adjudicação; são candidatos, não duplicatas confirmadas. Há falsos positivos por fórmulas de enunciado compartilhadas.
- **III-24/III-150 foi diferenciado**: III-24 pergunta por que metronidazol isolado é inadequado; III-150 recupera a vinheta clínica original e cobra a escolha empírica. Score caiu de 0,346 para 0,174; não permanece como quase-duplicata provável.
- **I-134/VII-28** foi rebaixado a prioridade média após corrigir I-134 com o contexto original de colite ulcerativa, TVP e varfarina e adicionar um distrator pertinente ao diferencial.
- **VI-24/IX-83** foi revalidado: VI-24 cobra retinopatia associada à nefropatia estabelecida do diabetes tipo 1; IX-83 cobra confirmação de albuminúria persistente antes de IECA/BRA. Os objetivos são diferentes.
- Candidatos para distinção/revisão: **I-134/VII-28** e **IV-148/IX-28**. **III-8/III-136** foi diferenciado com cenários e objetivos próprios. VIII-40/VIII-45 e I-85/I-86 foram restaurados aos objetivos originais; I-105/IV-11 foi diferenciado em manobras complementares.
- Os antigos pares **I-31/V-95**, **I-89/III-107**, **X-29/I-73** e **I-35/I-38** foram reavaliados após correções de fidelidade de fonte e agora cobrem objetivos diferentes; removidos da lista de alta prioridade.
- Relatórios: `harrison-final/HARRISON_SEMANTIC_DEDUP_CANDIDATES.md` e `harrison-final/HARRISON_DEDUP_AUDIT.md`. Auditoria de source_id: 60/1.281 IDs revisados, 51 realinhados; revisão integral ainda pendente. A exportação somente-leitura do banco publicado continua pendente.

**Bloqueio de importação no ambiente real:** o endpoint CRUD comum continua incompatível com o lote e seu default de `is_active` é `true`. A CLI dedicada e a migração `000028` passaram pelo workflow de CI em PostgreSQL efêmero, incluindo dry-run dos 57 lotes e teste de inserção/idempotência. A implementação está validada em banco descartável, mas **nenhuma importação foi executada em staging real nem em produção**. A importação permanece bloqueada até adjudicação dos candidatos semânticos, exportação somente-leitura do banco publicado e revisão editorial/QA.

### Validação CI dedicada — aprovada em banco descartável

Execução dedicada mais recente concluída com sucesso: [Harrison importer safety validation — corpus integral e importador seguro](https://github.com/luandev93/aprova/actions/runs/40134978910).

- Migrações do projeto até `000028_harrison_editorial_import` aplicadas com sucesso em PostgreSQL 16 efêmero.
- Testes unitários focados em `cmd/harrison-import` e compilação da CLI: aprovados.
- Dry-run dos **57 lotes ativos** sem conexão ao banco: aprovado.
- Auditoria reprodutível do corpus integral: **1.281 questões**, zero grupos de duplicatas textuais exatas, **9 grupos/18 questões com tópicos repetidos** e **1.576 candidatos lexicais**.
- Teste em curso/discipлина descartáveis não publicados: primeira execução inseriu 28 questões; segunda execução não duplicou linhas (28 skips); as 28 permaneceram `PREPARED_QA`, `review_status=PENDENTE`, `is_active=false`, `difficulty=NULL`; 140 alternativas e um gabarito correto por item; conteúdo divergente para um ID já existente foi rejeitado.
- O script de CI teve uma falha de fixture ao capturar UUIDs por `psql`; o flag `-qAtc` corrigiu a captura e a execução subsequente ficou verde.

### Pendência separada: suíte geral da API

Uma primeira execução de `go test ./...` falhou em `TestMockExamAnswerAndSubmit`, `apps/api/internal/httpserver/mock_exams_test.go:398`, porque `correct_count` foi retornado antes do envio de uma prova tradicional. O workflow dedicado atual roda os testes focados do importador e os testes de integração em banco efêmero; não afirma que essa falha geral foi corrigida. Ela permanece para investigação separada.

A CLI, a migração e a proteção de estado estão **validadas no ambiente efêmero do CI**, não em staging real. Nenhuma escrita em staging real ou produção, publicação ou deploy ocorreu.

## Próximas etapas obrigatórias

1. Adjudicar as duas sobreposições de prioridade média restantes (I-134/VII-28 e IV-148/IX-28) e ampliar a auditoria de fidelidade de source_id além do piloto consolidado de 59 IDs. III-8/III-136, III-24/III-150, VI-24/IX-83, VIII-40/VIII-45 e I-85/I-86 foram reavaliados e diferenciados. VIII-77 e IX-92 foram realinhadas aos objetivos epidemiológicos originais.
2. Obter exportação somente-leitura do banco ativo e executar deduplicação contra todo o conteúdo publicado.
3. Confirmar identificadores existentes de curso/disciplina em um staging real isolado e executar a CLI somente após liberação editorial explícita, mantendo `PREPARED_QA`, `PENDENTE` e `is_active=false`.
4. QA/revisão médica-editorial, auditoria de regressão de figuras e aceitação humana. Qualquer promoção/publicação em produção deve ser deliberada e manual.
5. Investigar separadamente a falha geral `TestMockExamAnswerAndSubmit` antes de considerar toda a suíte da API aprovada.

## Nota de contagem
Para as Seções VIII, IX e X, os totais canônicos foram calculados pela expansão dos IDs individuais, não pela quantidade de linhas agrupadas nas revisões científicas. Cobertura validada contra os lotes KEEP, MODERNIZE e REBUILD: VIII **95/95**, IX **123/123**, X **96/96**, sem IDs ausentes ou duplicados.

Referências: `HARRISON_SOURCE_MANIFEST.md`, `HARRISON_SCIENTIFIC_REVIEW_FINAL.md`, `harrison-final/COUNT_AUDIT_CORRECTION.md`, revisões `medical-071`–`medical-080`.
