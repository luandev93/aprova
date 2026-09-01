# APROVA — Infraestrutura Google Cloud (estado oficial)

> Última atualização: 2026-09-01. Este documento é o registro oficial da
> configuração de plataforma Google Cloud do APROVA. Ele cobre apenas
> infraestrutura — a implementação da aplicação é responsabilidade de outro
> workstream e não é assumida aqui.

## Decisões fixas

- **Cloud**: Google Cloud (Oracle Cloud descartado; GitHub Pages proibido).
- **Projeto**: `APROVA`, Project ID `aprova-33`, número `681658596417`.
- **Recurso pai**: nenhuma organização (conta sem org associada) — mantido.
- **Billing**: conta `LINIA` (compartilhada com outros projetos, ex.
  `farmhmmv`). O projeto `aprova-33` não deve ser alterado a partir de
  outros projetos, nem vice-versa.
- **Orçamento**: `GLOBAL-LINIA` — escopo = toda a conta de faturamento,
  todos os projetos/serviços, R$ 5,00/mês, alertas em 50/75/90/100% (real).
  Não há orçamento individual para o APROVA; o global é considerado
  suficiente por ora. **É um alarme, não um bloqueio de cobrança** — a
  arquitetura precisa continuar respeitando o Always Free por conta própria.
- **Região padrão**: `us-central1` (elegibilidade Always Free para
  Compute Engine `e2-micro`).
- **Banco de dados**: PostgreSQL próprio em Compute Engine (`e2-micro`),
  não Cloud SQL, na fase inicial. Migração futura para infraestrutura maior
  deve ser transparente ao domínio da aplicação.
- **Arquivos**: Cloud Storage, apenas assets/documentos — não vídeos de
  aula, não backups sem controle de tamanho.

## APIs habilitadas em `aprova-33`

- Compute Engine API
- Cloud Run Admin API
- Cloud Storage API
- Artifact Registry API
- Cloud Build API
- Secret Manager API
- Cloud Logging API
- Cloud Monitoring API
- IAM Service Account Credentials API
- Cloud Resource Manager API (habilitada em 2026-09-01; necessária pro
  Terraform gerenciar bindings de IAM — não estava na lista original)

Não habilitar outras APIs (Maps, BigQuery, Gemini/AI, Firebase, Cloud SQL
etc.) sem necessidade arquitetural comprovada.

## Ordem operacional obrigatória

```
1. IAM  →  2. VPC  →  3. Firewall  →  4. Compute Engine  →  5. PostgreSQL
   →  6. Artifact Registry  →  7. Cloud Storage  →  8. Secret Manager
   →  9. Cloud Build  →  10. Cloud Run  →  11. Monitoring
```

Não criar tudo simultaneamente.

## Estado — o que já está pronto (feito manualmente no Console)

- [x] Projeto `aprova-33` criado, separado de `farmhmmv`.
- [x] Billing `LINIA` associado.
- [x] Orçamento `GLOBAL-LINIA` (R$ 5/mês, alertas 50/75/90/100%).
- [x] APIs essenciais habilitadas (lista acima).
- [x] Cloud Storage verificado no console (nenhum bucket criado ainda,
      intencional).

## Estado — aplicado via Terraform em `aprova-33`

Ver [`infra/terraform/`](../infra/terraform/). Passos 1, 2, 3, 4, 6, 7 e 8
da ordem operacional foram aplicados em produção em 2026-09-01
(`terraform apply` rodado no Cloud Shell, autenticado como o dono do
projeto — sem chave de service account envolvida):

- [x] Service accounts `aprova-runtime` e `aprova-deploy`, least privilege
  (nunca Owner/Editor).
- [x] VPC `aprova-vpc` + subnet `aprova-subnet` (`10.10.0.0/24`,
  `us-central1`, Private Google Access ligado).
- [x] Firewall: apenas tráfego interno da subnet + SSH via IAP
  (`35.235.240.0/20`). Sem `0.0.0.0/0 → tcp:5432`, sem SSH público.
- [x] VM `aprova-db` (`e2-micro`, Ubuntu 22.04 LTS, **sem IP público**,
  IP interno `10.10.0.2`), startup script instala apenas Docker.
- [x] Artifact Registry `aprova` (Docker, `us-central1`).
- [x] Bucket `aprova-assets-919c4371` (uniform access, acesso público
  bloqueado).
- [x] Containers do Secret Manager para `DATABASE_URL` e `JWT_SECRET`
  (sem valores ainda — adicionados fora do Terraform/VCS quando a
  aplicação precisar deles).

Acesso à VM (sem IP público) é só via IAP:
`gcloud compute ssh aprova-db --zone=us-central1-a --tunnel-through-iap`.

## Estado — pendente (fora deste módulo Terraform)

- [ ] Subir o container PostgreSQL na VM `aprova-db` e ligar suas
      credenciais ao Secret Manager (deliberadamente não automatizado —
      ver `infra/terraform/README.md`).
- [ ] Conectar Cloud Build ao repositório `luandev93/aprova` (fluxo OAuth
      manual no Console/`gcloud builds connections`).
- [ ] Criar o(s) serviço(s) Cloud Run (frontend/API) — depende da imagem
      da aplicação, que é entregue por outro workstream.
- [ ] Dashboards/alertas de Monitoring.
- [ ] Domínio (ainda não assumido como gratuito).
- [ ] Estratégia de autenticação (Google/Firebase Auth vs. própria) —
      decisão da fase de implementação, a infraestrutura permanece
      compatível com ambas.

## Regras de segurança (nunca)

- Owner/Editor para service accounts da aplicação.
- PostgreSQL exposto publicamente.
- Credenciais no GitHub, no frontend ou em Dockerfiles.
- Todas as portas abertas indiscriminadamente.
- Habilitar serviços/APIs sem necessidade comprovada.

## Escopo deste repositório nesta etapa

Este documento e o módulo `infra/terraform/` cobrem exclusivamente a
fundação de infraestrutura Google Cloud. Código de aplicação (frontend,
API, schema de domínio, CI de testes etc.) é responsabilidade de outro
workstream e não é assumido aqui.
