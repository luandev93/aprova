# Análise do repositório — Intensivão

Data: 19/09/2026. Snapshot: `cf961c2702ba4cf40ba85758d454b32ea1b6b039`.

## Escopo e método

Inventário recursivo completo da árvore GitHub, não truncado: 880 arquivos próprios fora de `apps/api/vendor/`. Leitura direcionada dos contratos centrais de arquitetura, autorização, conteúdo, navegação, progresso, tempo, importação, testes e release. Isso é análise arquitetural para planejar a feature, **não auditoria linha a linha dos 880 arquivos, revisão integral do banco de questões nem certificação de segurança**.

O clone Git HTTPS não dispunha de credencial nesta sessão. As leituras e a criação da branch foram feitas pelo conector autenticado GitHub. A pasta local contém somente fontes selecionadas para inspeção, não um checkout completo; não executar build nessa pasta como se fosse o monorepo completo. Nenhuma conexão ao PostgreSQL ou GCP foi feita.

## Base e trabalhos simultâneos

- Repositório: `luandev93/aprova`.
- Branch padrão do GitHub: `claude/aprova-gcp-infrastructure-5wia6r`, SHA `0254b13b53f0923ead5bf036e11c5405cdd20c3c`.
- Branch canônica do aplicativo, confirmada pelo handoff e código: `claude/aprova-app-structure-build-sjjy5p`, SHA `cf961c2702ba4cf40ba85758d454b32ea1b6b039`.
- Branch nova criada explicitamente nessa base: `feat/intensivao-adaptativo`.
- `feat/admin-student-monitoring`: `9adfea18bafc6c885fae0609c793ed1005cd5bcb`; comparação retornou ahead=1, behind=0. Altera router, admin students, admin API, CSS e cria DESIGN.md. Não integrada aqui.
- Inventário de migrations: última na base é `000021_question_active`; numeração futura ainda não reservada.

## Achados e consequência para a implementação

| Evidência lida | Achado | Consequência |
|---|---|---|
| `docs/app-handoff.md`, `README.md`, `docs/infra-handoff.md` | Go + Next.js + PostgreSQL privado em GCP; Firebase autentica | Manter infraestrutura e contratos; não introduzir Neon ou outro backend |
| `apps/api/internal/httpserver/router.go` | API autenticada; `/admin` usa middleware próprio | Montar rotas novas nos grupos apropriados |
| `apps/api/internal/httpserver/access.go`, migration 000004 | Acesso por `modules`/`user_modules`; admin por email; PUT substitui conjunto de módulos | Reusar concessão e preservar seleções existentes ao adicionar intensivão |
| `student_modules.go` | Lista módulos ativos liberados, com LEFT JOIN de cursos publicados | Intensivão sem curso pode aparecer como módulo vazio se UI não distinguir modalidade |
| `course_study.go`, `student_experience.go` | Cursos e progresso derivados de joins de aulas/questões; métricas por módulo | Criar domínio próprio para missões; não misturar indicadores |
| `apps/web/src/lib/use-selected-module.ts` | Um seletor persistido em `aprova-selected-module` | Filtrar modalidades e impedir que intensivão vire seleção inválida em Matérias/Simulados |
| `app-shell.tsx`, `dashboard.tsx`, `/materias/page.tsx` | Shell único, navegação móvel, módulos de concurso, estudo livre | Criar destino Intensivão e seção própria, sem trocar função de Matérias |
| `question-carousel.tsx`, `student-api.ts` | Alternativas por posição, correção no servidor; pulos locais, esquecidos no reload | Reaproveitar UI com cautela; nova sessão precisa IDs e pulos persistentes |
| `internal/contentimport/content.go`, `docs/content-import.md` | Schema v3 estrito, alternativas A–E, transação e replace destrutivo | Schema/importador separado para atividades variadas e versões |
| `docs/question-reuse-and-answer-key-policy.md` | Proíbe reúso literal de questões autorais entre cursos | Reusar conceitos, produzir exercícios próprios e auditar duplicação |
| `content/staging/portugues-07-emprego-crase.json` | Amostra possui teoria, questões e fontes de calibração | Fonte possível para objetivos, sem certificar todo o Português |
| Inventário `content/` | Matemática aparece em tópico profissional de Professor; não há trilha dedicada evidente | Planejar matriz e autoria específicas, verificar lacunas em F1 |
| `StudyTimeTracker`, layout, migration 000014 e heartbeat | Tracker global, não por matéria; melhor esforço; API acumula segundos em CURRENT_DATE | Não criar segundo tracker nem usar esse dado para conceder domínio/XP |
| `apps/web/public/sw.js` | Fallback de navegação pode devolver shell; não há sincronização de tentativas offline | MVP online com retomada; revisar fronteira API/cache |
| `globals.css`, layout e DESIGN.md da branch admin | Azul, Geist, tema claro/escuro e controles próprios | Preservar identidade e reconciliar documento na implementação |
| `apps/web/AGENTS.md` | Exige ler documentação local do Next antes de escrever código | Gate F1/F4 em checkout completo com dependências |
| `admin_test.go`, `mock_exams_test.go`, Makefile | Integração pode ser ignorada se Postgres indisponível | Exigir banco de teste e registrar skips; não confundir verde com cobertura |
| `cloudbuild.yaml`, `cloudbuild-release.yaml` | Validação separada de release; release constrói, publica e direciona tráfego | Não executar release durante planejamento |

## Limites de verificação nesta sessão

Executados: leitura do snapshot e metadados de branches; comparação com monitoramento; criação remota da branch; conferência dos documentos e do diff remoto final.

Não executados: Go tests/vet, lint/build/TypeScript, importação/dry-run, migrations, navegador, auditoria pedagógica integral, medição de desempenho e consulta de produção. São gates de implementação e release descritos no plano, não pendências ocultas da documentação.

Nenhum código de aplicação, banco, pipeline, credencial ou conteúdo publicado foi modificado nesta entrega.
