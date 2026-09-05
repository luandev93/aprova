# APROVA — Infraestrutura Google Cloud (estado oficial)

> Última atualização: 2026-09-05. Este documento é o registro oficial da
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

## Estado — Cloud Run (execução em andamento — retomar aqui)

`infra/terraform/cloud_run.tf` já define os dois serviços (`aprova-api`,
`aprova-web`) e `cloudbuild.yaml` (raiz do repo) já define o pipeline de
build+push+deploy. Nenhuma sessão de Claude Code tem `gcloud`/`terraform`
nem credenciais contra `aprova-33`; a execução real é feita manualmente
por quem tem acesso ao projeto, via Cloud Shell (console.cloud.google.com,
projeto `aprova-33`), com uma sessão de Claude Code guiando comando a
comando quando útil.

**Progresso confirmado em 2026-09-05** (retome exatamente daqui numa nova
sessão/chat — cole este documento ou aponte pra ele):

- [x] `gcloud config set project aprova-33` confirmado, `gcloud compute
  instances list` / `gcloud secrets list` / `gcloud artifacts repositories
  list` conferidos — tudo bate com o estado documentado acima (VM rodando
  sem IP público, os 2 secrets existem vazios, o Artifact Registry existe).
- [x] SSH via IAP na VM funciona: `gcloud compute ssh aprova-db
  --zone=us-central1-a --tunnel-through-iap`.
- [x] **Bug real encontrado**: o startup script da VM `aprova-db`
  (documentado acima como responsável por instalar o Docker
  automaticamente) **não instalou o Docker** — precisou ser instalado
  manualmente na VM (`sudo apt-get update && sudo apt-get install -y
  docker.io && sudo systemctl enable --now docker`). Isso ainda não foi
  corrigido no Terraform (o startup script de `aprova-db`, em
  `infra/terraform/*.tf`, precisa ser revisado/testado numa sessão de
  código — não numa sessão de execução manual). Adicionado à lista de
  pendências abaixo.
- [ ] **Próximo passo exato**: dentro da VM (via SSH acima), confirmar/repetir:
  ```sh
  PGPASS=$(openssl rand -base64 24 | tr -d '/+=')
  sudo mkdir -p /opt/aprova/pgdata
  sudo docker run -d --name aprova-db \
    --restart unless-stopped \
    -p 5432:5432 \
    -e POSTGRES_PASSWORD="$PGPASS" \
    -e POSTGRES_DB=aprova \
    -v /opt/aprova/pgdata:/var/lib/postgresql/data \
    postgres:16
  sudo docker ps
  ```
  Não deixe a senha (`$PGPASS`) aparecer em texto puro fora da própria
  sessão SSH — ela só precisa ser usada localmente pra montar a
  `DATABASE_URL` no passo 2 abaixo, na mesma sessão de terminal.
- [ ] Depois disso, seguir os passos 2-7 abaixo (ainda não iniciados).

1. **Subir o PostgreSQL na VM `aprova-db`** (deliberadamente não
   automatizado — ver `infra/terraform/README.md`) — comando de referência
   (ver versão exata a rodar agora no bloco "Próximo passo" acima):
   ```sh
   gcloud compute ssh aprova-db --zone=us-central1-a --tunnel-through-iap
   # na VM: docker run -d --name aprova-db -p 5432:5432 \
   #   -e POSTGRES_PASSWORD=<gerar> -e POSTGRES_DB=aprova \
   #   -v /opt/aprova/pgdata:/var/lib/postgresql/data postgres:16
   ```
2. **Popular os secrets reais**:
   ```sh
   printf '%s' 'postgresql://postgres:<senha>@10.10.0.2:5432/aprova?sslmode=disable' \
     | gcloud secrets versions add DATABASE_URL --data-file=-
   openssl rand -base64 32 | tr -d '\n' \
     | gcloud secrets versions add JWT_SECRET --data-file=-
   ```
3. **Conectar Cloud Build ao GitHub** (interativo, não automatizável):
   `gcloud builds connections create github aprova-connection --region=us-central1`
   (completa a autorização OAuth no link que o comando devolve), depois
   `gcloud builds repositories create aprova-repo --connection=aprova-connection --region=us-central1 --remote-uri=https://github.com/luandev93/aprova.git`.
4. **Criar o trigger** apontando pro `cloudbuild.yaml` da raiz:
   ```sh
   gcloud builds triggers create github \
     --name=aprova-deploy --region=us-central1 \
     --repository=projects/aprova-33/locations/us-central1/connections/aprova-connection/repositories/aprova-repo \
     --branch-pattern='^main$' --build-config=cloudbuild.yaml \
     --service-account=projects/aprova-33/serviceAccounts/aprova-deploy@aprova-33.iam.gserviceaccount.com
   ```
5. **Aplicar o Terraform** (Cloud Shell, como em 2026-09-01) — cria os dois
   serviços Cloud Run com a imagem placeholder pública definida em
   `variables.tf` (`api_image`/`web_image`), pra não travar por falta de
   imagem real:
   ```sh
   cd infra/terraform && terraform plan && terraform apply
   ```
6. **Disparar o trigger** (push em `main`, ou `gcloud builds triggers run
   aprova-deploy --branch=main`) — publica a imagem real no Artifact
   Registry e atualiza os dois serviços Cloud Run via `gcloud run deploy`
   (o `lifecycle.ignore_changes` no Terraform evita que um `apply` futuro
   reverta pra imagem placeholder).
7. **Verificar**: `curl https://<api_url output>/healthz` deve responder;
   abrir `<web_url output>` no navegador deve carregar o frontend.
- [ ] **Corrigir o startup script da VM `aprova-db`** — não está
      instalando o Docker automaticamente como documentado (achado em
      2026-09-05, contornado manualmente naquela execução, mas o
      Terraform ainda não reflete o conserto — revisar em
      `infra/terraform/*.tf` numa sessão de código, não numa de execução).
- [ ] Dashboards/alertas de Monitoring — ainda não codificado.
- [ ] Domínio (ainda não assumido como gratuito).
- [ ] **Projeto Firebase real** (`FIREBASE_PROJECT_ID` /
      `NEXT_PUBLIC_FIREBASE_*`) — separado dos passos acima; sem ele os
      serviços sobem e o `/healthz` responde, mas login e `/api/*`
      autenticado não funcionam de ponta a ponta.
- [ ] Autorização por papel (`role`) nas rotas `/api/admin/*` — ver
      `docs/app-handoff.md`.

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
