# APROVA

Plataforma SaaS de preparação para concursos. Monorepo com a fundação de
infraestrutura Google Cloud e o código da aplicação (backend Go +
frontend Next.js).

## Conteúdo

- [`apps/api/`](apps/api/) — backend Go (`chi`, `pgx`/`sqlc`,
  `golang-migrate`, verificação de Firebase ID token). API pública e CRUD
  administrativo no mesmo serviço.
- [`apps/web/`](apps/web/) — frontend Next.js (App Router, TypeScript,
  Tailwind, PWA), incluindo a seção `/admin`.
- [`docs/infra-handoff.md`](docs/infra-handoff.md) — estado oficial da
  configuração Google Cloud: o que já foi feito manualmente no Console, o
  que está codificado em Terraform, e o que ainda falta.
- [`docs/app-handoff.md`](docs/app-handoff.md) — decisões e estado do
  workstream de aplicação (stack, scaffold, pendências).
- [`infra/terraform/`](infra/terraform/) — Infrastructure as Code (IAM,
  VPC, firewall, Compute Engine, Artifact Registry, Cloud Storage, Secret
  Manager) para o projeto `aprova-33`, região `us-central1`.

## Estado atual

Sem hospedagem ativa e sem link público ainda — a infra GCP tem só IAM,
VPC, billing e orçamento prontos (feitos manualmente no Console); Compute
Engine, PostgreSQL de produção, Cloud Build e Cloud Run (onde o app
rodaria) ainda não foram criados. O que já está implementado e validado
**localmente**:

- **Modelo de domínio real** (`apps/api`): `plans`, `subscriptions`
  (entitlement — 1 assinatura ativa por usuário), `courses`, `subjects`,
  `questions`, `question_options`, com migrations `golang-migrate`.
- **CRUD administrativo completo**, API + UI: cursos → disciplinas →
  questões (com alternativas), planos, e upsert de entitlement por
  usuário — rotas em `/api/admin/*`, telas em `apps/web` (`/admin`).
- **Catálogo público** (`/api/courses`) já separado do admin, listando só
  cursos publicados — é o que o app do aluno vai consumir.
- **Testes de integração Go** (`admin_test.go`) rodando contra Postgres
  real via `docker-compose.yml` (curso→disciplina→questão, update
  substituindo alternativas, CRUD de planos).
- **Autenticação Firebase** no client e verificação de ID token na API;
  autorização por papel (`role`) e testes de CRUD ponta-a-ponta pelo
  navegador ainda pendentes (exigem um projeto Firebase real configurado).
- **PWA instalável** (`apps/web`), com ícones ainda placeholder.
- `go build`/`go vet` e `npm run lint`/`npm run build` passam limpos nos
  dois apps.

Detalhe completo e lista de pendências em
[`docs/app-handoff.md`](docs/app-handoff.md) e
[`docs/infra-handoff.md`](docs/infra-handoff.md).

## Arquitetura alvo

```
GitHub (luandev93/aprova)
        │
        ▼
   Cloud Build
        │
        ▼
Artifact Registry
        │
        ▼
     Cloud Run
   ├── Frontend
   └── API
        │
        ▼
PostgreSQL (Compute Engine e2-micro, sem IP público)

Cloud Storage → assets / documentos
```

Decisões fixas: Google Cloud (Oracle descartado), GitHub Pages proibido,
Always Free como restrição de projeto (não como detalhe posterior).

## Próximos passos

Ver a seção "Estado — pendente" em `docs/infra-handoff.md` (infra) e em
`docs/app-handoff.md` (aplicação) — ordem operacional obrigatória da infra:
IAM → VPC → Firewall → Compute Engine → PostgreSQL → Artifact Registry →
Cloud Storage → Secret Manager → Cloud Build → Cloud Run → Monitoring.
