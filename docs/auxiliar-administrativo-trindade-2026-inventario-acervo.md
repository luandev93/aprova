# Auxiliar Administrativo — inventário técnico e editorial do acervo

Atualizado: 2026-09-22.
Branch de trabalho: `content/auxiliar-administrativo-trindade-2026`.

## Escopo e limite de evidência

Este inventário registra artefatos versionados no GitHub que estão acessíveis na linha atual da branch. Ele **não é uma exportação do PostgreSQL de produção** e, isoladamente, não prova que o banco ativo contém exatamente os mesmos registros.

Consequências:
- os hashes abaixo servem como baseline reproduzível do acervo versionado;
- staging, simulados, questões retificadas/inativas e conteúdo já inserido diretamente no banco precisam ser confrontados com uma exportação de produção sem dados pessoais;
- enquanto essa exportação e a inspeção do schema real não forem obtidas, a auditoria global de unicidade permanece **PENDENTE**;
- nenhuma consulta, escrita, migration, importação, publicação ou deploy em produção foi executada por este lote.

## Manifestos schema v3 presentes na linha da branch

| Curso | Arquivo | Blob SHA | Disciplinas | Tópicos | Aulas | Questões | Alternativas |
|---|---|---|---:|---:|---:|---:|---:|
| ACS | `content/acs-trindade-pe-2026-v3.json` | `f3cca76d57101538c3cddadd265656e9454e54be` | 4 | 800 | 64 | 1.039 | 5.195 |
| Agente de Combate às Endemias | `content/agente-endemias-trindade-pe-2026-v3.json` | `dd35f41b03d3db5d8fed4c8304a640cbe2a8a58a` | 4 | 316 | 64 | 832 | 4.160 |
| Enfermeiro | `content/enfermeiro-trindade-pe-2026-v3.json` | `271d6bf4aa5c32af41461fb522b066e6b2d44d42` | 4 | 998 | 57 | 1.003 | 5.015 |
| Farmacêutico | `content/farmaceutico-trindade-pe-2026-v3.json` | `aded21e4bb2e5ebede5466efe0263cf4770e2d90` | 4 | 280 | 48 | 1.200 | 6.000 |
| Técnico de Enfermagem | `content/tecnico-enfermagem-trindade-pe-2026-v3.json` | `ebc52888a1f6ab0c6defce96914895a96c3b5d17` | 4 | 421 | 59 | 767 | 3.835 |
| Professor do Ensino Infantil | `content/professor-ensino-infantil-trindade-pe-2026-v3.json` | `7da160ff7f56d785a74345802af9ae245f49d3f6` | 4 | 66 | 66 | 690 | 3.450 |
| Professor I — Anos Iniciais | `content/professor-i-anos-iniciais-trindade-pe-2026-v3.json` | `1742def6c18b565d01ef7b9054990efecefda674` | 4 | 289 | 66 | 922 | 4.610 |
| Guarda Civil Municipal | `content/guarda-civil-municipal-trindade-pe-2026-v3.json` | `247ac610c89b1a759677d0761a7e8cf58bc9b048` | 4 | 591 | 35 | 1.300 | 6.500 |
| **Total do baseline versionado** | — | — | **32** | **3.761** | **459** | **7.753** | **38.765** |

Observações:
- os oito manifestos usam `schema_version: 3` e trazem cinco alternativas por questão;
- os manifests de Farmacêutico e GCM na branch atual possuem os mesmos blobs das respectivas branches de retificação consultadas em 22/09/2026, portanto a branch de Auxiliar já contém essas versões editoriais;
- 7.723 das 7.753 questões do baseline usam `INEDITA_APROVA_VALIDADA`; 30 questões do manifesto de Professor do Ensino Infantil usam `OFICIAL_IGEDUC`;
- esses números contam objetos nos manifestos. Não devem ser apresentados como contagem de linhas atuais do banco.

## Conteúdo fora dos manifestos congelados

Comparações entre branches revelam também:
- arquivos `content/module-source/**`, inclusive Português e Informática reutilizáveis em vários cursos;
- arquivos de currículo por curso;
- pacotes de `content/desafio-simulado/**`;
- código de retificação e auditoria de GCM;
- conteúdo histórico/staging em linhas editoriais anteriores.

Essas fontes precisam entrar na deduplicação, porque uma questão semelhante pode existir fora dos oito manifestos principais. O baseline acima é, portanto, **mínimo**, não universo completo.

## Migrações relevantes na linha atual

A branch atual possui:
- `000007_question_bank.up.sql`: campos editoriais legados diretamente em `questions`;
- `000008_content_taxonomy.up.sql`: `curriculum_topics`, `question_sources`, `lesson_topics`, `question_topics`, `questions.source_id`, `questions.difficulty` e `questions.review_status`;
- `000013_curriculum_topic_priority.up.sql`: prioridade OFICIAL/COMPLEMENTAR;
- `000021_question_active.up.sql`: `questions.is_active` e auditoria de retificações;
- migrations posteriores de produto também existem na linha, até pelo menos `000025_single_active_login`.

Identidade de `question_sources` em `000008_content_taxonomy.up.sql`:
`source_type + COALESCE(question_ref, '') + COALESCE(source_url, '')`.

Foi localizada uma linha histórica divergente em que a taxonomia aparecia como `000007_content_taxonomy.up.sql` ao lado de outra migration número 000007. A linha atual corrigiu a numeração para `000008_content_taxonomy`. Isso reforça que **o número/estado real aplicado em produção deve ser consultado no PostgreSQL antes de qualquer carga**; não é seguro inferir o histórico aplicado apenas por branches.

## Risco de fonte compartilhada — correção preparada nesta branch

O importador anterior executava `ON CONFLICT ... DO UPDATE` sobre `question_sources`, podendo alterar metadados de uma fonte já vinculada a outro curso.

Correção da branch:
- fonte nova: insere normalmente;
- identidade existente + metadados equivalentes: reutiliza o mesmo `id`;
- identidade existente + metadados divergentes: aborta a transação;
- nenhuma fonte antiga é atualizada silenciosamente.

Testes de integração adicionados:
1. reutilização de fonte equivalente em dois cursos;
2. divergência de metadados aborta e preserva a fonte anterior e o rollback do curso novo.

**Estado dos testes:** implementados, porém ainda não executados contra PostgreSQL nesta sessão. Não houve workflow automático associado ao commit de testes. Só mudar para APROVADO depois de execução real.

## Slug e módulo do novo curso

Slug planejado:
`auxiliar-administrativo-trindade-pe-2026`.

A existência do módulo correspondente no banco de produção ainda não foi verificada. Não será criada migration apenas por suposição. A decisão entre reutilizar módulo existente ou criar módulo aditivo deve usar o inventário real de produção e manter `is_published=false`.

## Baseline de produção ainda necessário

Exportação mínima, sem PII, necessária antes da auditoria global:
- cursos, módulos e disciplinas: IDs, slugs, estados de publicação e relacionamentos;
- questões ativas e inativas: ID, disciplina/curso, statement, explanation, difficulty, review_status, is_active e source_id;
- alternativas: question_id, posição, texto e correta;
- proveniência: question_sources;
- taxonomia: curriculum_topics, question_topics e lesson_topics;
- vínculos de simulados necessários para localizar questões fora das aulas;
- versão das migrations/schema e indicador de dirty/estado equivalente do mecanismo usado.

Dados de usuários, e-mail, autenticação, respostas pessoais e outros dados identificáveis **não entram no Git**. Para testar preservação de progresso, usar contagens/IDs anonimizados ou banco restaurado isolado.

## Estado da Fase 2 após este lote

- inventário de manifestos versionados: **inicial concluído (8 manifestos / 7.753 questões)**;
- inventário de module-source/staging/simulados: **identificado, expansão pendente**;
- constraints/migrations relevantes no repositório: **reconstruídas parcialmente**;
- risco de sobrescrita de `question_sources`: **correção implementada; teste de integração pendente de execução**;
- exportação do PostgreSQL de produção sem PII: **pendente**;
- migrations realmente aplicadas/dirty em produção: **pendente**;
- colisão real do slug/módulo/fontes no banco: **pendente**;
- auditoria global de unicidade: **não declarada**.
