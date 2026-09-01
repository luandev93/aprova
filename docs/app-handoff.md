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

- [ ] Subir PostgreSQL na VM `aprova-db` (bloqueia dev/integração real).
- [ ] Criar projeto Firebase e preencher `FIREBASE_PROJECT_ID` /
      `NEXT_PUBLIC_FIREBASE_*` reais (hoje só placeholders em
      `.env.example`).
- [ ] Popular `DATABASE_URL` / `JWT_SECRET` no Secret Manager.
- [ ] Conectar Cloud Build ao repo e criar os serviços Cloud Run
      (dependiam de uma imagem de aplicação — agora existe).
- [ ] Ícones PWA reais, login social, modelagem de domínio além de `users`
      (cursos, questões, planos, entitlement).
- [ ] CI (lint + build + testes) para `apps/api` e `apps/web`.
