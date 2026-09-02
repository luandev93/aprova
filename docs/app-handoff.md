# APROVA — Aplicação (estado oficial)

> Última atualização: 2026-09-01. Este documento registra as decisões e o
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

## Como isso se conecta à infraestrutura já aplicada

- `DATABASE_URL` da API aponta para o Postgres que vai rodar em `aprova-db`
  (`10.10.0.2`, sem IP público) — ver `infra-handoff.md`. **O container
  Postgres na VM ainda não subiu**; localmente, use um túnel IAP ou um
  Postgres local para desenvolvimento.
- Os dois `Dockerfile` (`apps/api`, `apps/web`) publicam para o Artifact
  Registry `aprova` (`us-central1`) e são o que falta para criar os
  serviços Cloud Run (passo pendente na infra).
- `FIREBASE_PROJECT_ID` / `DATABASE_URL` / `JWT_SECRET` continuam vindo do
  Secret Manager em produção — nunca comitados.

## Pendências (fora do scaffold)

- [ ] Subir PostgreSQL na VM `aprova-db` (bloqueia integração real em
      produção — dev local já funciona via `docker-compose.yml`).
- [ ] Criar projeto Firebase e preencher `FIREBASE_PROJECT_ID` /
      `NEXT_PUBLIC_FIREBASE_*` reais (hoje só placeholders em
      `.env.example`) — bloqueia testar login e `/api/*` de ponta a ponta,
      inclusive localmente.
- [ ] Autorização por papel (`role`) nas rotas `/api/admin/*` — hoje
      qualquer identidade Firebase verificada acessa; falta checar
      `users.role`.
- [ ] UI para entitlement (`/api/admin/subscriptions`) — cursos, disciplinas,
      questões e planos já têm UI em `apps/web/admin`.
- [ ] Testar o CRUD de ponta a ponta pela UI (não só via API/testes Go) —
      exige um usuário Firebase real para logar.
- [ ] Popular `DATABASE_URL` / `JWT_SECRET` no Secret Manager.
- [ ] Conectar Cloud Build ao repo e criar os serviços Cloud Run
      (dependiam de uma imagem de aplicação — agora existe).
- [ ] Ícones PWA reais, login social.
- [ ] CI (lint + build + testes) para `apps/api` e `apps/web`.
