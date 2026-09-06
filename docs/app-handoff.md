# APROVA — Aplicação (estado oficial)

> Última atualização: 2026-09-06. Este documento registra as decisões e o
> estado do workstream de aplicação (backend + frontend). Infraestrutura
> GCP é coberta separadamente em [`infra-handoff.md`](infra-handoff.md).

## Decisões fixas

- **Monorepo**: `/apps/api` (Go), `/apps/web` (Next.js), `/infra/terraform`,
  `/docs` no mesmo repositório `luandev93/aprova`.
- **Backend**: Go, `chi` (router), `pgx/v5` (driver PostgreSQL), `sqlc`
  (queries tipadas geradas a partir de SQL puro), `golang-migrate` (schema),
  Firebase Admin SDK só para verificar tokens — **o backend é dono de
  entitlement/autorização**, não o Firebase.
- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS, PWA
  instalável.
- **Autenticação**: Firebase Authentication no client; a API Go verifica o
  ID token em cada requisição autenticada.
- **CRUD/admin**: mesmo backend Go (repositório genérico via sqlc), seção
  `/admin` no mesmo app Next.js — nunca outra stack ou outro serviço.

## Estado — modelo de domínio (`apps/api`, 2026-09-02)

Primeira modelagem real além do scaffold, com Postgres local (não a VM de
produção) para validar:

- `db/migrations/000002_domain.up.sql` — `plans`, `subscriptions`
  (entitlement: 1 assinatura ativa por `user_id`, `status` em
  `active`/`canceled`/`past_due`), `courses`, `subjects` (disciplinas de um
  curso), `questions`, `question_options`.
- CRUD administrativo completo em `internal/httpserver/{courses,subjects,
  questions,plans,subscriptions}.go`, montado em `/api/admin/*`:
  - `/api/admin/courses` → `/{courseID}/subjects` → `/{subjectID}/questions`
    (questão + alternativas sempre escritas juntas, dentro de uma
    transação — atualizar uma questão substitui todas as alternativas).
  - `/api/admin/plans`.
  - `/api/admin/subscriptions` (listagem) e
    `/api/admin/users/{userID}/subscription` (upsert do entitlement de um
    usuário).
  - `/api/courses` (fora de `/admin`) lista só cursos publicados — é o que
    o app do aluno vai consumir.
- Autorização real (checar `role` do usuário, não só identidade Firebase
  verificada) continua pendente — ver seção de pendências.
- `internal/httpserver/admin_test.go` — testes de integração reais contra
  Postgres local (curso → disciplina → questão com alternativas, update
  substituindo alternativas, catálogo publicado, CRUD de planos). Rodam
  contra `DATABASE_URL` (default `localhost:5432`, credenciais do
  `docker-compose.yml`); pulam (skip) se não houver Postgres acessível.
- `apps/api/docker-compose.yml` — Postgres local para dev, **não** o
  Postgres de produção da VM `aprova-db` (aquele continua fora de
  automação, ver `infra-handoff.md`).

## Estado — scaffold inicial (`apps/api`)

- Go module `github.com/luandev93/aprova/apps/api`, `go 1.25`.
- `cmd/api` — entrypoint HTTP com shutdown gracioso.
- `internal/config` — configuração via variáveis de ambiente (nunca
  arquivos/defaults com segredo).
- `internal/db` — pool `pgxpool` + código gerado pelo sqlc
  (`internal/db/sqlc`).
- `internal/auth` — middleware que verifica Firebase ID token e expõe
  `User{UID, Email}` no contexto da request.
- `internal/httpserver` — router `chi`; `/healthz` público, `/api/*`
  autenticado.
- `db/migrations` — primeira migration (`users`), formato `golang-migrate`.
- `db/queries` — queries fonte do sqlc.
- `Dockerfile` — build multi-stage, imagem final `distroless` para Cloud
  Run.
- `go build ./...` e `go vet ./...` passam limpos.

## Estado — UI admin (`apps/web`, 2026-09-02)

`src/app/admin/courses` e `src/app/admin/plans` consomem a API acima via
`src/lib/admin-api.ts` (cliente tipado):

- Cursos: listar/criar/editar/excluir; detalhe de um curso lista e cria
  disciplinas.
- Disciplinas: editar/excluir; detalhe lista questões e permite criar.
- Questões: formulário único (`src/components/question-form.tsx`) reusado
  para criar e editar, com alternativas dinâmicas (adicionar/remover,
  marcar qual é a correta) — bate com a semântica da API de substituir
  todas as alternativas no update.
- Planos: listar/criar/ativar-desativar/excluir.
- `npm run lint` e `npm run build` passam limpos.
- Testado com Playwright headless (sem Firebase real configurado): as
  páginas renderizam e o gate de `/admin` redireciona corretamente para
  `/login` quando deslogado. **Não foi possível testar o CRUD de ponta a
  ponta pela UI** (POST/PUT/DELETE reais) porque isso exige um usuário
  Firebase autenticado — os testes de integração Go (`admin_test.go`)
  cobrem a lógica da API contra Postgres real, mas o caminho
  navegador → login → API ainda não tem cobertura.
- Corrigido durante essa validação: `AuthProvider` derrubava a aplicação
  inteira (toda página, não só `/login`) com uma `FirebaseError:
  auth/invalid-api-key` não capturada sempre que rodava sem projeto
  Firebase configurado — agora trata a falha de inicialização como
  "deslogado" em vez de crashar.

## Estado — scaffold inicial (`apps/web`)

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4, gerado via
  `create-next-app`.
- `src/lib/firebase.ts` — inicialização do Firebase client SDK.
- `src/lib/api.ts` — fetch autenticado (anexa o ID token) contra a API Go.
- `src/components/auth-provider.tsx` — contexto React com o usuário
  Firebase atual.
- `/login` — e-mail/senha via Firebase Auth.
- `/admin` — gate de sessão no layout; autorização real fica na API Go.
- `src/app/manifest.ts` — manifest PWA (`/manifest.webmanifest`); ícones
  reais ainda pendentes (usa SVG placeholder).
- `next.config.ts` com `output: "standalone"` para o `Dockerfile`.
- `npm run lint` e `npm run build` passam limpos.

## Estado — em produção, funcionando de ponta a ponta (2026-09-06)

A aplicação está publicada e o fluxo completo (login → API → banco) já foi
validado ao vivo:

- **URLs reais**: API `https://aprova-api-681658596417.us-central1.run.app`,
  web `https://aprova-web-681658596417.us-central1.run.app` (Cloud Run —
  ambos também respondem no formato de URL antigo `*-uc.a.run.app`, mesmo
  serviço, dois aliases; **cuidado com cache do navegador entre os dois**,
  já causou confusão ao testar: uma aba mostrando o hostname antigo servia
  HTML/JS cacheado de um deploy anterior enquanto a outra, com o hostname
  novo, buscava a versão atual — sempre testar com hard refresh ou aba
  anônima antes de concluir que algo "não atualizou").
- **Firebase Authentication real** (projeto `aprova-33`, e-mail/senha)
  funcionando — login autentica e o ID token é aceito pela API
  (`GET /api/me` → `200`).
- **PostgreSQL de produção com schema aplicado**: as migrations oficiais
  (`apps/api/db/migrations/000001_init.up.sql` e `000002_domain.up.sql`)
  foram aplicadas na VM `aprova-db` via `docker exec ... psql` (não pelo
  `golang-migrate` — a porta 5432 só é alcançável de dentro da VPC/pela
  própria VM, sem NAT nem regra de firewall nova pro IAP nessa porta, e
  não valia a pena criar isso só pra isso). **Pendência leve**: a tabela de
  controle `schema_migrations` que o `make migrate-up` normalmente cria
  não existe ainda — se alguém rodar `make migrate-up` de um lugar com
  acesso à rede da VPC no futuro, ele vai tentar reaplicar as duas
  migrations do zero e falhar porque as tabelas já existem. Resolver com:
  ```sql
  CREATE TABLE IF NOT EXISTS schema_migrations (version bigint not null primary key, dirty boolean not null);
  DELETE FROM schema_migrations;
  INSERT INTO schema_migrations (version, dirty) VALUES (2, false);
  ```
  (rodar via `docker exec` na VM, mesmo caminho usado pra aplicar as
  migrations — ver `infra-handoff.md` pro comando SSH/IAP completo).
- **Dashboard do estudante** (`apps/web/src/components/dashboard.tsx`,
  `apps/web/src/app/page.tsx`) construído e no ar: mostra "Olá, `{email}`",
  link `/admin`, botão "Sair", loading visível, erro visível com "Tentar
  novamente", e cards de curso (`apps/web/src/lib/student-api.ts` chama
  `GET /api/me` e `GET /api/courses`).

### Bug já corrigido (`edca8ba`): lista de cursos vazia não renderizava nem o empty-state

Com o schema aplicado mas nenhum curso publicado ainda, `GET /api/courses`
retorna `200`, mas o dashboard mostra a seção "Seus cursos" **totalmente em
branco** — nem a mensagem "Nenhum curso disponível ainda." nem o grid de
cards aparecem.

**Causa raiz confirmada** (não é falta de dado, é bug de serialização):

- `apps/api/internal/db/sqlc/courses.sql.go:117`, gerado pelo `sqlc` a
  partir de `apps/api/db/queries/*.sql` — `ListPublishedCourses` declara
  `var items []Course` (slice `nil`) e só usa `append` dentro do loop
  `rows.Next()`. Com zero linhas, `items` permanece `nil`.
- `apps/api/internal/httpserver/router.go:48` — `writeJSON(w,
  http.StatusOK, courses)` serializa esse `nil` com `encoding/json`, que
  produz o literal JSON `null`, não `[]`.
- `apps/web/src/components/dashboard.tsx` — as duas condições de render
  são `courses?.length === 0` (mensagem de vazio) e `courses &&
  courses.length > 0` (grid). Para `courses === null` (resultado de
  `JSON.parse("null")`), **as duas dão falso** — daí o branco.

**Fix recomendado** (backend, mais correto — uma API de listagem nunca
deveria devolver `null`): em `router.go`, antes do `writeJSON` da linha 48,
substituir um `courses` nulo por slice vazio:
```go
courses, err := q.ListPublishedCourses(r.Context())
if err != nil {
    writeError(w, http.StatusInternalServerError, "list courses")
    return
}
if courses == nil {
    courses = []sqlc.Course{}
}
writeJSON(w, http.StatusOK, courses)
```
(Não editar `courses.sql.go` diretamente — é gerado pelo `sqlc generate` e
seria sobrescrito.) Opcionalmente, como defesa extra do lado do frontend,
em `dashboard.tsx` trocar `setCourses(coursesResult)` por
`setCourses(coursesResult ?? [])` — não obrigatório se o backend for
corrigido, mas barato e evita a mesma classe de bug se outro endpoint tiver
o mesmo padrão no futuro.

**Deploy**: qualquer uma dessas correções exige rebuild+redeploy da imagem
correspondente (`api` para o fix de backend, `web` para o de frontend) via
o pipeline `cloudbuild.yaml` já configurado no trigger `aprova-deploy`
(branch `claude/aprova-app-structure-build-sjjy5p` — **não existe branch
`main` neste repositório**, o trigger aponta pra esse branch de trabalho
mesmo). A confiabilidade do disparo automático do trigger em push ainda não
foi 100% confirmada (ver nota na seção de Cloud Build do `infra-handoff.md`)
— validar se o deploy saiu sozinho ou se precisa de
`gcloud builds triggers run aprova-deploy --branch=claude/aprova-app-structure-build-sjjy5p`
manual no Cloud Shell.

## Como isso se conecta à infraestrutura já aplicada

- `DATABASE_URL` da API aponta para o Postgres rodando em produção na
  `aprova-db` (`10.10.0.2`, sem IP público, container Docker `postgres:16`)
  — ver `infra-handoff.md`. Schema já aplicado (ver seção "Estado — em
  produção" acima). Localmente, continue usando `docker-compose.yml` para
  desenvolvimento — não há acesso de rede direto de fora da VPC ao Postgres
  de produção.
- Os dois `Dockerfile` (`apps/api`, `apps/web`) já publicam pro Artifact
  Registry `aprova` (`us-central1`) e os serviços Cloud Run (`aprova-api`,
  `aprova-web`) já estão criados e rodando — ver `infra-handoff.md`.
- `FIREBASE_PROJECT_ID` / `DATABASE_URL` / `JWT_SECRET` continuam vindo do
  Secret Manager em produção — nunca comitados.

## Estado — admin CRUD confirmado funcional, mas banco vazio de conteúdo real (2026-09-06)

Depois do fix da lista de cursos vazia (bug acima, resolvido em outro chat),
o usuário acessou `/admin/courses` em produção e se deparou com a tela sem
nenhum curso — **isso não é bug, é ausência de dado**. O fluxo de
cadastro de conteúdo foi conferido ponta a ponta lendo o código e está
completo:

1. `/admin/courses` → formulário cria curso só com `title`+`slug`
   (`apps/web/src/app/admin/courses/page.tsx:22-33`) — vem sempre com
   `description: ""` e `is_published: false` (rascunho).
2. Clicar no curso criado leva a `/admin/courses/{id}`
   (`apps/web/src/app/admin/courses/[courseId]/page.tsx`) — formulário
   completo de edição: título, slug, **descrição** (textarea) e checkbox
   **"Publicado"**. Só depois de marcar "Publicado" e salvar aqui que o
   curso aparece em `GET /api/courses` (o endpoint público filtra
   `is_published = true`) e, portanto, no dashboard do estudante.
3. Na mesma página, seção "Disciplinas" adiciona quantas quiser
   (`createSubject`), cada uma leva a
   `/admin/courses/{id}/subjects/{subjectId}`.
4. Nessa página de disciplina
   (`apps/web/src/app/admin/courses/[courseId]/subjects/[subjectId]/page.tsx`),
   botão "+ nova questão" abre `QuestionForm`
   (`apps/web/src/components/question-form.tsx`) — enunciado, explicação e
   alternativas dinâmicas (adicionar/remover, marcar qual é a correta).

**Gap real confirmado**: não existe nenhum mecanismo de importação em
massa/seed — nem script, nem endpoint de bulk-insert, nem parser de
arquivo. Cadastrar um curso com muitas disciplinas/questões exige passar
por esse fluxo manualmente, uma questão de cada vez, pela UI. Se o volume
de conteúdo a cadastrar for grande, vale considerar nesta próxima sessão:

- Um script one-off (Go, rodando contra `DATABASE_URL` direto, ou um novo
  endpoint `/api/admin/import` que aceita um JSON estruturado) para
  popular curso → disciplinas → questões → alternativas em lote, evitando
  centenas de cliques manuais.
- Se o usuário já tiver conteúdo em outro formato (ex.: JSON/CSV com
  perguntas prontas) pra importar, um parser específico pra esse formato
  de entrada é mais direto do que pedir pra ele recadastrar tudo na mão.
- Qualquer que seja o mecanismo, ele deve gerar os mesmos formatos que
  `apps/web/src/lib/admin-api.ts` já define (`Course`, `Subject`,
  `Question`+`QuestionOption`) e respeitar a mesma transação que
  `createQuestion`/`updateQuestion` já usam no backend (questão +
  alternativas sempre escritas juntas).

Antes de investir num importador, vale perguntar ao usuário: ele só quer
cadastrar 1-2 cursos de exemplo pra validar a vitrine (viável manualmente,
uns minutos pela UI), ou já tem um volume grande de conteúdo pronto pra
carregar de uma vez (aí sim vale construir importação em lote)?

## Pendências (fora do scaffold)

- [ ] **Sem conteúdo real cadastrado ainda** — banco com schema aplicado
      mas zero cursos/disciplinas/questões; fluxo manual de cadastro
      confirmado funcional, mas sem mecanismo de importação em massa. Ver
      "Estado — admin CRUD confirmado funcional" acima antes de decidir se
      vale construir um importador.
- [x] ~~Bug: `GET /api/courses` retornando `null` (não `[]`) quando não há
      cursos publicados~~ — corrigido em `edca8ba Fix empty courses
      response as JSON array`, deployado (`77a6bc9`/`434c8c6` ajustaram o
      Cloud Build pra permitir invocação pública do serviço redeployado).
- [ ] Tabela `schema_migrations` não existe ainda no Postgres de produção
      (migrations foram aplicadas via `psql` direto, não pelo
      `golang-migrate`) — ver comando de correção acima.
- [ ] Autorização por papel (`role`) nas rotas `/api/admin/*` — hoje
      qualquer identidade Firebase verificada acessa; falta checar
      `users.role`.
- [ ] UI para entitlement (`/api/admin/subscriptions`) — cursos, disciplinas,
      questões e planos já têm UI em `apps/web/admin`.
- [ ] Testar o CRUD de ponta a ponta pela UI (criar/editar/excluir curso
      real logado como admin) — login Firebase real já funciona em
      produção, só falta esse teste específico.
- [ ] Publicar pelo menos um curso real via `/admin/courses` pra validar o
      dashboard com dados de verdade (hoje só foi testado vazio).
- [ ] Confirmar se o trigger `aprova-deploy` do Cloud Build dispara sozinho
      em todo push pro branch `claude/aprova-app-structure-build-sjjy5p`,
      ou se ainda precisa de `gcloud builds triggers run` manual — ver nota
      na seção de Cloud Build do `infra-handoff.md`.
- [ ] Ícones PWA reais, login social.
- [ ] CI (lint + build + testes) para `apps/api` e `apps/web`.
- [ ] Dashboards/alertas de Monitoring, domínio próprio — ver
      `infra-handoff.md`.
