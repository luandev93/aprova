# APROVA

Plataforma SaaS de preparação para concursos. Monorepo com a fundação de
infraestrutura Google Cloud e o código da aplicação (backend Go +
frontend Next.js).

## Conteúdo

- [`apps/api/`](apps/api/) — backend Go (`chi`, `pgx`/`sqlc`,
  `golang-migrate`, verificação de Firebase ID token). API pública e CRUD
  administrativo no mesmo serviço.
- [`apps/web/`](apps/web/) — frontend Next.js (App Router, TypeScript,
  Tailwind, PWA), incluindo a seção `/admin` e o fluxo de estudo do aluno
  (`/courses`, `/materias`, carrossel de questões).
- [`docs/infra-handoff.md`](docs/infra-handoff.md) — estado oficial da
  configuração Google Cloud: o que já foi feito manualmente no Console, o
  que está codificado em Terraform, e o que ainda falta.
- [`docs/app-handoff.md`](docs/app-handoff.md) — decisões e estado do
  workstream de aplicação (stack, scaffold, pendências).
- [`docs/frontend-audit-2026-09-08.md`](docs/frontend-audit-2026-09-08.md)
  — auditoria do frontend: o que foi verificado, o que ficou de fora, e o
  gap entre qualquer handoff mestre recebido e o estado real do código.
- [`infra/terraform/`](infra/terraform/) — Infrastructure as Code (IAM,
  VPC, firewall, Compute Engine, Artifact Registry, Cloud Storage, Secret
  Manager) para o projeto `aprova-33`, região `us-central1`.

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
