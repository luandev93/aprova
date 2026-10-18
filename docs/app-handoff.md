# APROVA — Aplicação (estado oficial)

> Última atualização: 2026-09-08. Este documento registra as decisões e o
> estado do workstream de aplicação (backend + frontend). A infraestrutura
> GCP é coberta separadamente em [`infra-handoff.md`](infra-handoff.md).

## Decisões fixas

- **Monorepo**: `/apps/api` (Go), `/apps/web` (Next.js), `/infra/terraform`,
  `/docs` no mesmo repositório `luandev93/aprova`.
- **Backend**: Go, `chi`, `pgx/v5`, `sqlc`, `golang-migrate`. Firebase Admin
  SDK é usado somente para verificar ID tokens; o backend é dono de
  entitlement e autorização.
- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS, PWA
  instalável.
- **Autenticação**: Firebase Authentication no client; a API Go verifica o
  ID token em cada requisição autenticada.
- **CRUD/admin**: mesmo backend Go e mesmo app Next.js, com seção `/admin`.
  Não criar outra stack ou outro serviço para administração.
- **Navegação do aluno**: menu lateral único, presente em todas as telas do
  aluno e recolhível. Itens, nesta ordem: `Meu Perfil`, `Página Inicial`,
  `Cursos`, `Matérias`, `Simulados`.
- **Tema**: `Automático`, `Claro` e `Escuro` aparecem somente em `Meu Perfil`.
- **Relógio/data**: fica fixo no topo da aplicação e não é duplicado dentro
  do dashboard.
- **Design**: somente informação útil ao aluno deve ocupar a interface.
  Indicadores técnicos, mensagens de infraestrutura e slogans decorativos
  ficam fora da navegação principal.

## Modelo de conteúdo e experiência do aluno

A hierarquia de navegação é deliberadamente simples:

`Módulo → Curso → Disciplina → Tópico do edital → Aula → Questões`

- **Página Inicial**: apresenta primeiro os **módulos liberados** para o
  aluno. O aluno escolhe um módulo sem precisar atravessar o catálogo inteiro.
- **Módulo**: reúne os cursos publicados daquele módulo e mostra a data da
  prova quando cadastrada.
- **Curso**: é o conjunto organizado de materiais do módulo. A experiência
  principal segue o ciclo **aula → questões da aula → correção/explicação**.
- **Matérias**: permite estudar uma matéria isoladamente, fora da sequência
  completa do curso, preservando o mesmo ciclo **aula → questões** e o mesmo
  registro de progresso.
- **Simulados**: é uma área separada de prova, com filtros por módulo,
  matéria, dificuldade, quantidade de questões, tempo e modo de execução.
  O domínio e a execução real (geração respeitando o peso oficial do
  edital, resposta e resultado por disciplina) estão implementados — ver
  seção "Carrossel de questões e simulados" abaixo.

## Estado — backend e domínio (`apps/api`)

A primeira modelagem real foi validada contra PostgreSQL local e posteriormente
levada ao PostgreSQL de produção.

- `plans`, `subscriptions`, `courses`, `subjects`, `questions` e
  `question_options`.
- CRUD administrativo em `/api/admin/*` para cursos, disciplinas, questões,
  planos e subscriptions/entitlements.
- `/api/courses` lista somente cursos publicados e liberados para o módulo do
  usuário autenticado.
- `/api/student/modules` retorna os módulos liberados e os cursos publicados
  dentro de cada módulo para a página inicial.
- `/api/student/subjects/{subjectID}` retorna material isolado da matéria para
  usuários autorizados.
- Questão + alternativas são escritas juntas em transação; update de questão
  substitui as alternativas.
- `/health` é público; `/api/*` exige autenticação conforme a rota. O caminho
  `/healthz` é reservado pelo Cloud Run e não pode ser usado como endpoint
  público do serviço.

### Autorização administrativa

O middleware `adminOnly` restringe atualmente a área administrativa ao e-mail
administrador configurado. O próximo endurecimento continua sendo validar o
papel `users.role` no backend, mantendo a autorização fora do client.

## Estado — frontend (`apps/web`)

- Next.js 16, App Router, TypeScript, Tailwind v4, PWA.
- `/` agora é a seleção de módulos do aluno.
- `/modulos/[moduleSlug]` mostra os cursos disponíveis dentro do módulo.
- `/courses/[courseId]` é a sala de estudo do curso, com aulas e questões.
- `/materias` mostra matérias acessíveis para estudo isolado.
- `/materias/[subjectId]` executa o material isolado da matéria com aulas e
  questões.
- `/simulados` contém os filtros iniciais do futuro banco de simulados.
- `Meu Perfil` concentra foto e preferências de tema.
- A navegação lateral funciona em desktop (recolhida/expandida) e mobile
  (aberta sobre o conteúdo pelo botão de menu).
- A antiga página `/metas` foi removida; planejamento relevante fica integrado
  à página inicial e ao foco de estudo.

## Carrossel de questões e simulados — 2026-09-08 (sessão de continuação)

Branch `claude/aprova-question-carousel`, criada a partir da ponta desta
branch (`claude/aprova-app-structure-build-sjjy5p`) — não confundir com
`claude/aprova-frontend-handoff-1qmaik`, uma branch órfã de uma sessão
anterior que divergiu antes de todo este trabalho existir e não deve ser
usada como base para nada.

- **Carrossel de questões** (`apps/web/src/components/question-carousel.tsx`):
  substitui a lista de questões empilhadas que existia em
  `/courses/[courseId]` e `/materias/[subjectId]` (duas implementações
  quase idênticas, agora unificadas). Uma questão por vez, estados
  `CORRETA`/`ERRADA`/`PULADA`/`NAO_RESPONDIDA`, pular ≠ errar, correção
  travada após confirmar. Reutilizável: recebe `onAnswer` como callback
  em vez de decidir como corrigir, então serve tanto o estudo por
  aula/matéria quanto os simulados.
- **Backend de simulados** (`apps/api/internal/httpserver/mock_exams.go`,
  migration `000009_mock_exams`): `subjects.exam_weight_percent` guarda o
  peso oficial do edital por disciplina (nulo = divide igualmente o que
  sobrar — um curso ainda funciona antes de todas as disciplinas terem
  peso curado). `POST /api/student/mock-exams` gera um simulado: modo
  `complete` distribui a quantidade pedida pelo peso de cada disciplina
  (método dos maiores restos, soma sempre bate exatamente com o pedido),
  `subject` restringe a uma matéria, `wrong` reaproveita questões já
  erradas antes. Resposta e submissão corrigem no servidor, nunca no
  cliente; resultado inclui detalhamento por disciplina.
  `PUT /api/admin/courses/{courseID}/subjects/{subjectID}/exam-weight`
  define o peso de uma disciplina — **ainda não populado para o curso ACS
  real**; alguém com acesso ao admin precisa setar 20/20/30/30 nas quatro
  disciplinas do edital para o simulado completo seguir a distribuição
  oficial de verdade (até lá, ele já funciona, só que com pesos iguais).
- **Diagnóstico simples por disciplina**: `/api/student/progress` ganhou
  `correct_answers`/`wrong_answers` por matéria (não é o diagnóstico
  adaptativo por tópico do handoff mestre — isso continua exigindo
  modelar tópico de verdade, que `curriculum_topics` já suporta no schema
  mas nenhuma lógica usa ainda). Aparece em `/materias` ao lado da barra
  de progresso de aulas.
- Corrigidos de passagem, encontrados ao validar o trabalho acima (não
  causados por ele): `go vet`/`go test` não compilavam (`adminRouter`
  removido mas ainda referenciado pelo teste; import não usado em
  `student_modules.go`); `next build` falhava (`manifest.ts` com um
  valor de `purpose` que o tipo do Next não aceita; `\n` literal quebrando
  duas regras `@media` do CSS de simulados). Nenhum desses estava
  relacionado a este trabalho — só apareceram ao rodar lint/build/test de
  verdade, o que reforça o achado da auditoria abaixo: "lint e build não
  foram executados" antes de commits anteriores.
- Testado contra Postgres local real (não só skip): distribuição de peso
  (unitário + ponta a ponta), modo por matéria, modo de revisão de erros,
  resposta + submissão + resultado por disciplina, bloqueio de resposta
  após submissão, controle de acesso.

## Validação em produção e correção de CORS — 2026-09-08/09

O release consolidado (commit `bf092c6`, branch
`claude/aprova-app-structure-build-sjjy5p`) foi publicado em produção via
`cloudbuild-release.yaml` e testado de ponta a ponta pela primeira vez com
Firebase real, no navegador do celular do responsável pelo produto.

- **Bug encontrado**: toda tela que chama a API (`/`, `/materias`,
  `/meus-cursos`, `/simulados`, `/admin`, `/admin/access`) falhava com
  `TypeError: Failed to fetch`. Causa única: `ALLOWED_ORIGINS`
  (`apps/api/internal/config/config.go`) nunca foi configurada no serviço
  `aprova-api` do Cloud Run, então o CORS (`go-chi/cors`) usava o padrão
  `http://localhost:3000` e rejeitava toda origem real
  (`https://aprova-web-681658596417.us-central1.run.app`). Autenticação
  Firebase funcionava normalmente — o corte era só na chamada à API.
- **Correção**: `cloudbuild-release.yaml` agora define
  `--update-env-vars=ALLOWED_ORIGINS=${_WEB_ORIGIN}` no passo `deploy-api`
  (usa `--update-env-vars`, não `--set-env-vars`, para não apagar
  `DATABASE_URL`/`FIREBASE_*` já configurados diretamente no serviço). Todo
  release futuro já sai com CORS correto; a produção existente recebeu o
  mesmo ajuste manualmente via `gcloud run services update` para não
  esperar um rebuild completo.
- **Migrations em produção confirmadas**: `schema_migrations` em
  `aprova-db` já estava em `version 10, dirty false` no momento da
  verificação — `000009_mock_exams` e `000010_acs_exam_weights` foram
  aplicadas com sucesso (verificado também via schema real: tabela
  `mock_exams` e coluna `subjects.exam_weight_percent` existem).
- **Observação de produto (não corrigida nesta sessão)**: criar curso pelo
  painel admin via formulário simples (título + slug) foi apontado como
  impraticável — um curso real precisa de módulos, disciplinas com peso de
  edital, aulas e centenas de questões, o que não cabe em um formulário
  manual. A criação de curso completo deveria continuar pelo pipeline de
  conteúdo (`content-import` + manifests JSON, como já existe para ACS), não
  pelo admin web. O formulário atual de "Criar curso" do admin
  deveria virar, na prática, só o ponto de entrada para publicar/despublicar
  e vincular acesso a um curso já importado — não para autorá-lo do zero.

## Criação de usuário pelo admin — 2026-09-09

Cogitei nesta sessão trocar a granularidade de acesso de módulo para curso
(`user_courses`), a partir de um relato de que "a ideia era escolher quais
cursos". Cheguei a implementar (migration `000011`, entitlement por
`user_courses` em todo o backend, checkbox por curso no admin) — revertido
na mesma sessão a pedido do responsável pelo produto: o painel deve
continuar liberando por **módulo** (`user_modules`), como sempre foi. O
relato original era sobre a lista de módulos aparecer vazia ao testar
(efeito colateral do bug de CORS descrito na seção anterior, não da
granularidade do painel). Nada disso chegou a ser aplicado em produção —
reverter foi só apagar a migration e as trocas de query, sem risco de dado.
O que sobrou dessa exploração, mantido:

- **Criar usuário pelo admin**: `POST /api/admin/access/users` usa o
  Firebase Admin SDK (`Verifier.CreateUser`, já inicializado no backend)
  para provisionar a conta E cria a linha em `users` na hora — antes só
  existia login self-service (sem tela de cadastro) e a única forma de um
  aluno aparecer no seletor do admin era logar pelo menos uma vez. O painel
  `/admin/access` ganhou um formulário "Novo usuário" (e-mail, senha com
  botão de gerar aleatória, nome opcional), acima do seletor de aluno de
  sempre.
- Confirmado, a pedido do responsável pelo produto: `/admin` já é
  exclusivo dele — `adminOnly` no backend (`access.go`) recusa qualquer
  request cujo e-mail autenticado não seja exatamente
  `luandev93@gmail.com`, e todo dado de aluno (respostas, progresso,
  simulados, avatar, preferências) já é isolado por `user_id` no Postgres.
- Design mais compacto: `.topbar` de 72px→60px (54px no mobile), `.panel`
  de 20px→16px de padding, `.hero`/`.stat-card`/`.course-card` com menos
  padding e gap, nova quebra em 380px que esconde a data sob o relógio.

## Identidade visual, transições e loading — 2026-09-09

Ícone/favicon/logo trocados por um monograma "A" próprio (traço arredondado,
não mais o triângulo de aresta viva anterior) — `src/components/logo.tsx`
exporta `LogoMark` (só o símbolo) e `Logo` (símbolo + "APROVA"), usados no
topo do app e no login (que antes não tinha nenhuma marca). Os quatro
arquivos de ícone estático (`icon.svg`, `apple-icon.svg`,
`public/icon-{192,512}.svg`) foram regerados com o mesmo traço; os dois
`maskable` do manifest passaram a ter fundo full-bleed (sem `rx` — quem
aplica a máscara é o SO, não o próprio SVG). `LoadingScreen`
(`src/components/loading-screen.tsx`) substitui todo "Carregando..." em
texto puro por um pulso discreto no monograma — variante `inline` para
estados aninhados dentro de uma tela já renderizada (ex.: painel de curso do
admin esperando mais um fetch). Não existe splash screen: é só o estado que
já aparecia antes, com um componente de verdade.

Transições adicionadas em `globals.css`, todas curtas e sem gerar nenhuma
mudança de estado pedagógico: fade na troca de página (`.page-content`
recebe `key={pathname}`, reaproveitando `@keyframes rise` já existente),
deslizamento horizontal ao trocar de questão no carrossel (`.q-slide`, cuja
direção depende de ter avançado ou voltado), realce de alternativa com
transição de cor/borda (`.q-option`), fade+escala no `<dialog>` do
`ConfirmDialog` e no overlay do menu mobile, hover de botões/cards ajustado
para 120–150ms. Nada de zoom, 3D, ou avanço automático do carrossel — a
próxima questão só entra depois de Responder/Pular/navegação manual, e
PULADA continua distinto de ERRADA.

## Auditoria de frontend — 2026-09-08

A auditoria estática verificou os fluxos de autenticação, shell responsivo,
perfil, simulados e formulários administrativos. Correções aplicadas sem
alterar a arquitetura ou os fluxos de UX aprovados:

- o formulário administrativo de questões agora exige exatamente cinco
  alternativas e seleção exclusiva do único gabarito, refletindo o contrato da
  API/importador;
- ações de envio do formulário de questão e do login bloqueiam submissões
  duplicadas e expõem estado de carregamento;
- o login recebeu rótulos, autocomplete e mensagens de erro acessíveis;
- o relógio do topo não renderiza uma data divergente antes da hidratação;
- o menu mobile fecha na mudança de rota e pela tecla `Escape`;
- controles interativos receberam foco de teclado visível e o CSS respeita
  `prefers-reduced-motion`;
- a grade de filtros de simulados passa de três para duas e uma coluna em
  larguras menores.

Pendências encontradas, mantidas fora deste bloco para evitar mudanças sem
cobertura suficiente:

- [x] consolidar as rotas administrativas duplicadas `/admin/access` e
  `/admin/acesso` — `/admin/access` só ela ficou, com o conteúdo mais
  recente (que estava, sem querer, na rota não linkada) e importando de
  `admin-api.ts`, o cliente que todo o resto do admin já usa;
- [x] substituir confirmações/destruições diretas do admin por diálogo
  acessível — `ConfirmDialog` (`<dialog>` nativo) cobre exclusão de curso,
  disciplina, questão e plano; nenhuma delas apagava nada sem confirmação
  antes disso;
- [x] executar `npm run lint` e `npm run build` de verdade — feito em toda
  sessão de continuação; os 8 erros de `react-hooks/set-state-in-effect`
  pré-existentes (não causados por este trabalho) foram corrigidos ou, nos
  casos legítimos de leitura client-only (relógio, tema, localStorage,
  matchMedia), documentados com supressão pontual em vez de forçados a
  desaparecer de um jeito que quebraria a hidratação;
- [ ] validar navegação autenticada, estados vazios e persistência de
  preferências em teste de ponta a ponta (continua exigindo Firebase real —
  ver pendência de credenciais).

## Identidade visual e assets

- Favicon, ícone Apple e ícones PWA usam o símbolo APROVA disponível no projeto.
- O favicon binário anterior e assets de template não utilizados (`file.svg`,
  `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) foram removidos.
- O menu superior não contém controles de tema.

## Conteúdo e preparação do curso ACS

- O edital oficial de Trindade-PE 2026 permanece a fonte de prioridade e ordem.
- O mapa do Estratégia Concursos é complementar e serve para aprofundamento,
  sem substituir o edital.
- Os 14 tópicos de Língua Portuguesa previstos no edital estão concluídos em staging:
  1. Acentuação gráfica;
  2. Análise e interpretação de textos;
  3. Coerência textual;
  4. Coesão textual;
  5. Concordância nominal;
  6. Concordância verbal;
  7. Emprego da crase;
  8. Ortografia oficial;
  9. Pontuação;
  10. Regência nominal;
  11. Regência verbal;
  12. Significação das palavras;
  13. Tipos e gêneros textuais;
  14. Uso e colocação dos pronomes.
- As questões oficiais IGEDUC são mantidas como referências por ID, banca,
  prova, resposta e fonte; o repositório não reproduz integralmente questões
  de terceiros.
- O banco autoral complementa a cobertura quando a quantidade/classificação de
  questões oficiais é insuficiente e cada questão autoral recebe tags e
  explicação.
- O bloco de Português reúne 14 aulas e 140 questões autorais iniciais. Referências oficiais recentes da IGEDUC são registradas por metadados; lacunas de evidência são declaradas, sem inventar IDs ou gabaritos.
- Conhecimentos Profissionais — ACS possui os 20 de 20 tópicos concluídos em staging, totalizando 20 aulas e 200 questões na primeira camada robusta. A cobertura vai de trabalho territorial, cadastros, risco e ciclos de vida até condições crônicas, busca ativa, educação, vigilância, registros, sistemas de informação, planejamento e atuação integrada. A disciplina está integralmente coberta nesta camada, mas ainda exige ampliação do banco e revisão editorial cruzada antes da publicação. Saúde Pública possui 15 de 15 tópicos concluídos, com 15 aulas e 150 questões na primeira camada robusta. Os tópicos finais distinguem vigilância ambiental, epidemiológica e sanitária. O staging editorial totaliza agora 64 aulas e 640 questões. Informática possui 15 de 15 tópicos concluídos na primeira camada: todos os 15 tópicos do edital, encerrando com periféricos, gerenciamento de arquivos e vírus/malware. Cada aula inclui dez questões autorais validadas, com distribuição inicial de 30% fácil, 40% média e 30% difícil. O próximo bloco exato é Informática, ampliação dos bancos e revisão editorial cruzada.
- A auditoria consolidada identificou e removeu uma cópia byte a byte duplicada do tópico 7 de Português (`portugues-07-emprego-da-crase.json`). O arquivo canônico preservado é `portugues-07-emprego-crase.json`; a cobertura permanece em 64 tópicos, 64 aulas e 640 questões, sem perda editorial.\n- Os manifests de staging ainda não significam publicação em produção.
- O importador schema v3 integra taxonomia, fontes, dificuldade e revisão.
- O manifesto de Português foi gerado em `content/generated/acs-trindade-pe-2026-portugues.schema-v3.json`, com 14 tópicos, 14 aulas e 140 questões, e permanece com `is_published: false`.
- A geração é reproduzível por `node content/tools/build-portuguese-manifest.mjs`; o script valida quantidade de tópicos, IDs, dificuldades, cinco alternativas e gabarito único.
- A existência do manifesto não autoriza importação nem publicação.

## Estado — produção (2026-09-06)

A aplicação está publicada no Google Cloud:

- **API**: `https://aprova-api-681658596417.us-central1.run.app`
- **WEB**: `https://aprova-web-681658596417.us-central1.run.app`
- Firebase Authentication do projeto `aprova-33` está configurado com
  e-mail/senha.
- PostgreSQL de produção roda em `aprova-db` (`10.10.0.2`) em container
  `postgres:16`, sem IP público.
- O release mais recente validado pelo Cloud Build foi concluído com sucesso,
  e a revisão da API recebeu 100% do tráfego.
- A correção do endpoint público de saúde está versionada no código como
  `/health`; o deploy dessa correção ainda está pendente neste workstream.

### Conteúdo inicial

O banco de produção possui conteúdo inicial de preparação para ACS, incluindo
 o curso `Preparação ACS — Trindade-PE 2026`. A publicação e os vínculos de
acesso são controlados pelo módulo administrativo.

### Importador de conteúdo

Existe um importador CLI em `/apps/api/cmd/content-import` para manifests JSON.
A versão atual do contrato é 3, mantendo compatibilidade com schemas 1 e 2.
O schema v3 valida e persiste `curriculum_topics`, `question_sources`,
`lesson_topics`, `question_topics`, dificuldade e status de revisão. O
importador continua com `-dry-run` e não é exposto como endpoint público.

A colisão histórica foi corrigida no repositório: `000007_question_bank` foi
mantida e a taxonomia passou para `000008_content_taxonomy`, tolerando colunas e
tabelas já existentes. O rollback da 000008 preserva `difficulty`, pertencente à
000007. A execução contra banco continua bloqueada até conferir o estado real de
`schema_migrations`. Os testes v3 foram adicionados, mas não foram executados
nesta sessão porque o runtime de trabalho não possui a toolchain Go.


## Ajustes de experiência versionados após o release — 2026-09-09

As alterações abaixo estão na branch canônica, mas ainda não foram publicadas:

- `Meu Perfil` ganhou a ação protegida **Resetar respostas**, com diálogo de
  confirmação. O endpoint autenticado
  `DELETE /api/student/progress/answers` remove somente as tentativas e os
  simulados do usuário logado; conta, acessos, aulas concluídas, foto e tema
  permanecem intactos.
- A listagem usada por **Cursos** e **Simulados** foi corrigida. O roteador
  montado em `/api/courses` agora responde também na própria raiz, e a tela
  de simulados usa `/api/student/modules`, a mesma fonte da Página Inicial.
- A Página Inicial substitui o temporizador de foco inferior por uma contagem
  regressiva acessível até a prova. A data pertence ao módulo, não ao
  componente: a migration `000011_acs_exam_date` define
  `modules.exam_date = 2026-12-06` para o módulo `acs`. Essa migration
  ainda não foi aplicada em produção.
- Os cartões de **Matérias** usam ícones lineares semânticos para Português,
  Informática, Conhecimentos Profissionais — ACS e Saúde Pública, mantendo o
  livro como fallback para disciplinas futuras.
- O progresso geral da Página Inicial passou de anel isolado para uma barra
  horizontal segmentada por matéria. A largura segue `exam_weight_percent`
  (ACS: 20/20/30/30) e o preenchimento de cada segmento representa as aulas
  concluídas naquela disciplina; cursos sem pesos completos recebem divisão
  proporcional segura como fallback.
- Na lista **Matérias** da Página Inicial, cada barra agora é divergente:
  erros crescem em vermelho para a esquerda e acertos em azul para a direita,
  a partir do eixo central. O denominador é o total real de questões da
  disciplina; números e rótulos acompanham as cores para acessibilidade.


## Diagnóstico por tópico e compartilhamento — 2026-09-09

- `Meu Perfil` possui dois gráficos de pizza alimentados por dados reais:
  acertos e erros agrupados pelo tópico principal do edital. O endpoint
  autenticado `GET /api/student/progress/topics` usa somente a tentativa
  mais recente de cada questão, conta cada questão uma única vez e respeita
  os módulos liberados ao usuário.
- Quando uma questão está ligada a uma tag filha, o diagnóstico sobe para o
  tópico-pai de `curriculum_topics`. O vínculo de maior `relevance` é
  escolhido de forma determinística; itens sem taxonomia aparecem como
  `Sem tópico do edital`, sem serem ocultados.
- Para manter a leitura viável, o frontend mostra individualmente até seis
  tópicos mais frequentes e agrupa a cauda em `Outros tópicos`. A legenda
  informa disciplina, tópico, quantidade e percentual; os gráficos possuem
  texto alternativo e estado vazio.
- A tela pós-simulado ganhou `Compartilhar resultado`. Em dispositivos
  compatíveis usa o compartilhamento nativo; nos demais copia um resumo com
  aproveitamento, acertos, erros, não respondidas e resultado por disciplina.
  O compartilhamento não inclui nome, e-mail, IDs nem alternativas marcadas.
- O seletor de matéria do simulado diferencia corretamente os modos: peso do
  edital, revisão de erros e seleção obrigatória por matéria. Sem curso
  carregado, orienta selecionar primeiro um curso em vez de exibir
  `Todas as erradas` indevidamente.


## Integração com infraestrutura e deploy

- `apps/api/Dockerfile` gera imagem multi-stage com runtime distroless.
- `apps/web/Dockerfile` gera imagem Next.js standalone.
- Artifact Registry: `us-central1-docker.pkg.dev/aprova-33/aprova/`.
- Cloud Run: `aprova-api` e `aprova-web`.
- `cloudbuild.yaml` é validação; `cloudbuild-release.yaml` é release.
- O trigger automático foi desativado após o incidente de acúmulo de builds.

## Critério de pronto do módulo ACS

O módulo somente estará pronto quando **todas** as disciplinas do edital
(Português, Informática, Conhecimentos Profissionais — ACS e Saúde Pública)
tiverem cobertura integral por tópico, aulas robustas, questões revisadas e
banco suficiente para substituição, randomização e simulados. Os dez itens por
aula representam apenas a primeira camada. Português está concluído nessa
primeira camada; o módulo completo ainda não está pronto.

## Pendências atuais

- [ ] Implementar autorização por papel (`users.role`) nas rotas `/api/admin/*`.
- [ ] Consolidar a tabela `schema_migrations` no PostgreSQL de produção.
- [ ] Testar CRUD administrativo completo de ponta a ponta em produção.
- [ ] Validar publicação e fluxo do estudante com conteúdo real.
- [x] Integrar taxonomia/fontes/dificuldade/revisão no importador, preservando schemas v1/v2.
- [x] Eliminar a numeração duplicada das migrations (`question_bank` = 000007; `content_taxonomy` = 000008).
- [ ] Conferir `schema_migrations` no banco e executar a suíte Go antes de importar o staging.
- [x] Converter o bloco de Português para manifesto schema v3 não publicado.
- [x] Completar a primeira camada de Conhecimentos Profissionais — ACS (20/20, 20 aulas, 200 questões).
- [x] Completar a primeira camada de Saúde Pública (15/15, 15 aulas, 150 questões).
- [x] Completar a primeira camada de Informática (15/15, 15 aulas, 150 questões).\n- [ ] Ampliar o banco de Informática e executar revisão editorial cruzada.
- [ ] Ampliar os bancos além da camada inicial de dez questões por aula e fazer revisão editorial cruzada.
- [x] Implementar domínio/API/execução real de simulados e conectar os filtros
      (peso oficial do edital, modo por matéria, revisão de erros — ver seção
      "Carrossel de questões e simulados").
- [x] Popular `subjects.exam_weight_percent` com os pesos reais do edital ACS
      (20/20/30/30) — migration `000010_acs_exam_weights`, casada por
      slug/título com `content/acs-trindade-pe-2026-curriculum.json`. Ainda
      não aplicada em produção (migrations só rodam com autorização
      expressa).
- [ ] Completar o diagnóstico adaptativo com recomendações de estudo. A
      medição por tópico já existe em `GET /api/student/progress/topics` e
      nos gráficos do perfil; falta transformar esses dados em priorização
      automática de aulas e questões.
- [ ] Validar os novos fluxos de módulo e matéria isolada antes do próximo release.
- [ ] CI dedicado de lint/build/test, se necessário.
- [ ] Login social, caso entre no escopo do produto.
- [ ] Monitoramento/alertas e domínio próprio — ver `infra-handoff.md`.

## Regras de desenvolvimento

- Nunca colocar segredos no Git, frontend ou Dockerfiles.
- Não editar arquivos gerados pelo `sqlc`; corrigir a origem e regenerar.
- Manter API e WEB no mesmo contrato documentado.
- Não transformar o Firebase em dono do domínio de assinatura/autorização.
- Mudanças de produção devem usar o pipeline de release deliberado.


## Correção do menu móvel — 2026-09-10

A captura real em celular mostrou que o drawer ocupava espaço, mas exibia apenas
avatar e ícones. A causa era a combinação dos breakpoints: a regra até 1000 px
ocultava os textos, enquanto a regra até 650 px só os restaurava quando a
preferência persistida do desktop estava no estado `collapsed`.

A correção foi aplicada no componente compartilhado `AppShell` e no stylesheet
global:

- no celular, o drawer sempre abre expandido, independentemente da preferência
  de recolhimento do desktop;
- nome, e-mail e rótulos de Meu Perfil, Página Inicial, Cursos, Matérias e
  Simulados permanecem visíveis;
- largura responsiva limitada a `min(86vw, 320px)`;
- rolagem vertical própria em telas baixas;
- menu fechado usa `visibility: hidden` e `pointer-events: none`, impedindo
  interação acidental com links fora da tela;
- a página ao fundo não rola enquanto o drawer está aberto;
- fechamento por toque no backdrop, mudança de rota e tecla Escape foi
  preservado;
- o comportamento recolhível do desktop não foi alterado.

Commits: `9c5e96b`, `119faa2` e `3245605`. A alteração está versionada na
branch canônica, mas ainda não foi publicada. Deploy continua sendo uma etapa
manual e deliberada.

Validação deste corte: auditoria estática estrita do componente e do CSS sem achados, chaves do stylesheet balanceadas e contratos móvel/desktop confirmados. `npm run lint` e `npm run build` não foram executados porque esta sessão não possui checkout completo nem dependências do frontend; permanecem obrigatórios antes do próximo release.
