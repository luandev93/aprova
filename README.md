# APROVA

Plataforma SaaS de preparação para concursos. Este repositório, nesta
etapa, cobre a **fundação de infraestrutura Google Cloud** do projeto —
não o código da aplicação, que é responsabilidade de outro workstream.

## Conteúdo

- [`docs/infra-handoff.md`](docs/infra-handoff.md) — estado oficial da
  configuração Google Cloud: o que já foi feito manualmente no Console, o
  que está codificado em Terraform, e o que ainda falta.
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

Ver a seção "Estado — pendente" em `docs/infra-handoff.md` e a ordem
operacional obrigatória (IAM → VPC → Firewall → Compute Engine →
PostgreSQL → Artifact Registry → Cloud Storage → Secret Manager → Cloud
Build → Cloud Run → Monitoring).
