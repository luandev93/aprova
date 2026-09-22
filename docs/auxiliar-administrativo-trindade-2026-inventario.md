# OBSOLETO COMO BASELINE CANÔNICO — manter apenas como histórico da varredura inicial

> O baseline canônico de manifests é `docs/auxiliar-administrativo-trindade-2026-inventario-acervo.md` (8 manifests / 7.753 questões / 38.765 alternativas). Este arquivo documenta uma varredura anterior de 7 manifests e os bancos `desafio-simulado`; suas contagens menores não devem ser usadas como estado atual do acervo versionado.

# Auxiliar Administrativo — inventário técnico/editorial do acervo

Atualizado: 2026-09-22.
Escopo deste lote: GitHub/staging acessível na branch `content/auxiliar-administrativo-trindade-2026`.
Limitação crítica: este documento NÃO é uma exportação do PostgreSQL de produção. Ele não prova que o conteúdo versionado é idêntico ao banco ativo, não inclui respostas/progresso de usuários e não certifica o estado de `is_active` em produção.

## 1. Manifests schema v3 versionados

| Curso | Slug | SHA do blob | Disciplinas | Tópicos | Aulas | Questões | Alternativas | Publicado no manifesto |
|---|---|---|---:|---:|---:|---:|---:|---|
| ACS | `acs-trindade-pe-2026` | `f3cca76d57101538c3cddadd265656e9454e54be` | 4 | 800 | 64 | 1.039 | 5.195 | false |
| Agente de Endemias | `agente-endemias-trindade-pe-2026` | `dd35f41b03d3db5d8fed4c8304a640cbe2a8a58a` | 4 | 316 | 64 | 832 | 4.160 | false |
| Enfermeiro | `enfermeiro-trindade-pe-2026` | `271d6bf4aa5c32af41461fb522b066e6b2d44d42` | 4 | 998 | 57 | 1.003 | 5.015 | false |
| Farmacêutico | `farmaceutico-trindade-pe-2026` | `aded21e4bb2e5ebede5466efe0263cf4770e2d90` | 4 | 280 | 48 | 1.200 | 6.000 | false |
| Técnico de Enfermagem | `tecnico-enfermagem-trindade-pe-2026` | `ebc52888a1f6ab0c6defce96914895a96c3b5d17` | 4 | 421 | 59 | 767 | 3.835 | false |
| Professor I — Anos Iniciais | `professor-i-anos-iniciais-trindade-pe-2026` | `1742def6c18b565d01ef7b9054990efecefda674` | 4 | 289 | 66 | 922 | 4.610 | false |
| Guarda Civil Municipal | `guarda-civil-municipal-trindade-pe-2026` | `247ac610c89b1a759677d0761a7e8cf58bc9b048` | 4 | 591 | 35 | 1.300 | 6.500 | false |
| Professor — Ensino Infantil | `professor-ensino-infantil-trindade-pe-2026` | `7da160ff7f56d785a74345802af9ae245f49d3f6` | 4 | 66 | 66 | 690 | 3.450 | false |
| **Total versionado** | — | — | **32** | **3.761** | **459** | **7.753** | **38.765** | — |

Observações:
- todos os 7.753 itens desses manifests estão com `review_status=VALIDADA`;
- 7.723 estão classificados como `INEDITA_APROVA_VALIDADA` e 30 itens do curso Professor — Ensino Infantil estão classificados como `OFICIAL_IGEDUC`;
- nenhum desses manifests, isoladamente, comprova publicação ou presença em produção;
- os manifests não carregam `is_active`; essa coluna existe no banco por migration posterior e precisa ser exportada diretamente do PostgreSQL para uma auditoria global real.

## 2. Distribuição de dificuldade e gabarito dos manifests

### Dificuldade

| Curso | Fácil | Médio | Difícil |
|---|---:|---:|---:|
| ACS | 228 | 355 | 456 |
| Agente de Endemias | 221 | 291 | 320 |
| Enfermeiro | 206 | 322 | 475 |
| Farmacêutico | 174 | 232 | 794 |
| Técnico de Enfermagem | 215 | 273 | 279 |
| Professor I | 198 | 264 | 460 |
| Guarda Civil Municipal | 257 | 330 | 713 |
| Professor — Ensino Infantil | 198 | 264 | 228 |

O acervo existente não segue uma única proporção 30/40/30. Farmacêutico e GCM concentram itens difíceis. Para Auxiliar Administrativo, manter a meta própria definida no handoff; não copiar automaticamente a distribuição histórica dos outros cursos.

### Gabarito A–E

| Curso | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| ACS | 208 | 208 | 207 | 208 | 208 |
| Agente de Endemias | 166 | 167 | 167 | 165 | 167 |
| Enfermeiro | 200 | 201 | 201 | 201 | 200 |
| Farmacêutico | 240 | 240 | 240 | 240 | 240 |
| Técnico de Enfermagem | 154 | 152 | 154 | 154 | 153 |
| Professor I | 185 | 184 | 183 | 184 | 186 |
| Guarda Civil Municipal | 260 | 260 | 260 | 260 | 260 |
| Professor — Ensino Infantil | 138 | 139 | 140 | 135 | 138 |

O balanceamento agregado por letra é muito regular. Para o novo curso, preservar faixa aproximada de 18%–22% sem produzir alternância artificial perceptível.

## 3. Banco separado de `desafio-simulado`

Arquivos versionados encontrados e quantidade de questões:

| Arquivo | SHA | Questões |
|---|---|---:|
| `content/desafio-simulado/acs-trindade-pe-2026.json` | `edb38b77c5daf38dc80b361c1e38cdc297a5d97d` | 90 |
| `content/desafio-simulado/agente-endemias-trindade-pe-2026.json` | `3dd9a93f422fbda520bd47c91ef16ebd26aa9a9b` | 190 |
| `content/desafio-simulado/enfermeiro-trindade-pe-2026.json` | `593f524d8b10f098226056596422364b62bcd3b2` | 90 |
| `content/desafio-simulado/farmaceutico-trindade-pe-2026.json` | `10f62d114d1442d76c2c2ea7efe7f905752a8740` | 376 |
| `content/desafio-simulado/professor-i-anos-iniciais-trindade-pe-2026.json` | `70ac08857e7d714469560392387b90ce1338dab7` | 130 |
| `content/desafio-simulado/tecnico-enfermagem-trindade-pe-2026.json` | `11fe82e3a906bfff7fbb59aae9736dab6a601831` | 240 |
| **Total** | — | **1.116** |

Nesta varredura textual normalizada, não houve enunciado exatamente igual entre as 1.116 questões de `desafio-simulado` e os 7.063 enunciados dos manifests principais. Isso não exclui similaridade semântica.

## 4. Baseline de duplicidade já existente no GitHub

Foi executada normalização dos 7.753 enunciados principais:
- remoção de acentos para comparação;
- caixa baixa;
- remoção de pontuação;
- compactação de espaços.

Resultado:
- questões analisadas: **7.753**;
- enunciados normalizados únicos: **6.216**;
- grupos com repetição exata normalizada: **1.015**;
- grupos que atravessam cursos: **896**;
- grupos restritos ao mesmo curso: **119**;
- questões pertencentes a grupos de repetição entre cursos: **2.228**.

Exemplos observados no baseline existente incluem enunciados idênticos de Português e interpretação reaproveitados entre ACS, Enfermeiro e GCM.

Consequência para Auxiliar Administrativo:
- a nova frente NÃO deve perpetuar esse legado;
- toda questão nova será comparada contra o universo versionado, e posteriormente contra a exportação real de produção;
- coincidência com questão existente implicará reescrita substancial ou bloqueio, não mera troca de nomes, números ou ordem de alternativas;
- o requisito de unicidade do novo curso é mais rigoroso que o padrão histórico encontrado.

## 5. Schema/migrations relevantes

Arquivos confirmados na branch:
- `000007_question_bank.up.sql`: colunas editoriais legadas de fonte/tópico/dificuldade;
- `000008_content_taxonomy.up.sql`: `curriculum_topics`, `question_sources`, `lesson_topics`, `question_topics`, `source_id`, `review_status`;
- `000013_curriculum_topic_priority.up.sql`: prioridade `OFICIAL/COMPLEMENTAR`;
- `000021_question_active.up.sql`: `questions.is_active` e auditoria de retificação;
- migrations de módulos existentes até `000020_guarda_civil_municipal_module`;
- migrations posteriores de produto até pelo menos `000025_single_active_login`.

A migration `000008` define a identidade de `question_sources` por:
`source_type + COALESCE(question_ref,'') + COALESCE(source_url,'')`.

## 6. Correção preventiva do importador nesta branch

Risco confirmado: o importador fazia `ON CONFLICT ... DO UPDATE` em `question_sources`, podendo sobrescrever silenciosamente metadados de uma fonte compartilhada por curso antigo.

Correção versionada e refinada:
- `9e452e06cf9f6ece19a5fca4a81e76bdf90018fb`: remove o `DO UPDATE` destrutivo;
- `1515d80c044724fd0eb6513bf1aa2874e8558621`: trata a identidade autoral compartilhada sem quebrar manifests históricos;
- fontes oficiais/identificadas usam `DO NOTHING` + leitura e comparação de metadados;
- metadados equivalentes reutilizam o mesmo `source_id`;
- metadados divergentes de uma fonte identificada abortam a transação;
- `INEDITA_APROVA_VALIDADA` sem `question_ref/source_url` reutiliza a fonte compartilhada existente sem sobrescrever seus metadados;
- notas por questão presentes em manifests antigos não são promovidas a metadado global da fonte compartilhada, porque o índice atual não consegue representá-las individualmente;
- nenhum metadado preexistente é atualizado silenciosamente.

A varredura dos manifests mostrou por que esse refinamento é necessário: ACS, ACE, Enfermeiro, Farmacêutico e Técnico possuem duas variantes de objeto autoral (sem notas e com nota de expansão); Professor I possui dezenas de notas autorais por tópico; GCM usa uma única variante. Todas colidem na mesma identidade do índice quando `question_ref/source_url` estão vazios.

Testes adicionados:
- `89fa39cf4b8814d6799fa76b186952f7af34dd4e`: reutilização segura de fonte identificada e colisão divergente;
- `2e9d0613a320bc973c9d317f2d616b9312ec8783`: fonte autoral compartilhada não pode ter metadados antigos sobrescritos por notas novas;
- verificação de rollback do curso novo;
- verificação de que os metadados antigos permanecem intactos;
- `cdac63ef55123848843395558fc25ee4f17d916f`: slug já existente sem `--replace` deve falhar preservando a árvore anterior; módulo inexistente deve abortar sem criar curso.

Status dos testes: **versionados, ainda não executados em PostgreSQL isolado nesta sessão**. Não contabilizar como aprovados até execução real.

## 7. Slug e módulo do novo curso

Slug de planejamento já definido:
- `auxiliar-administrativo-trindade-pe-2026`.

Não foi identificada migration versionada que crie módulo `auxiliar-administrativo`. O importador exige que `module_slug` exista antes da carga.

Decisão provisória:
- não criar nem executar migration agora;
- confirmar primeiro o estado real de produção e a linha de migrations aplicada;
- quando necessário, preparar inclusão aditiva do módulo em commit próprio, sem tocar cursos existentes;
- importação continua proibida até autorização expressa.

## 8. O que falta para a Fase 2 ser considerada concluída

Pendente por depender do PostgreSQL de produção:
1. exportação sem dados pessoais de cursos, disciplinas, aulas, questões, alternativas, tópicos, fontes, vínculos e `is_active`;
2. exportação/contagem das questões efetivamente usadas em simulados e staging não representados pelos JSONs;
3. `schema_migrations` real e confirmação `dirty=false`;
4. lista de módulos/slugs existentes;
5. constraints/cascatas reais da versão aplicada;
6. hash e data do baseline de produção;
7. comparação do export real com os manifests versionados.

Até esses itens existirem, usar a expressão **inventário GitHub/staging**, nunca **auditoria global de produção**.
