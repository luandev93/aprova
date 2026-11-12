# Harrison 22E — infraestrutura de homologação (11/11/2026)

## Resumo

Infraestrutura isolada **parcialmente implantada** com a identidade GCP
`luandev93@gmail.com` (owner no projeto `aprova-33`). O **frontend de homologação
está no ar**; a **API não foi implantada** porque depende da connection string do
Neon `aprova_h22_staging`, que não existe em nenhum canal acessível ao executor.

Produção (`aprova-api`, `aprova-web`) **não foi alterada** em nenhum momento.

## Inventário observado (somente leitura)

| Recurso | Situação encontrada | Ação desta etapa |
|---|---|---|
| Projeto | `aprova-33`, billing ativo | reutilizado |
| Cloud Run | `aprova-api`, `aprova-web` (produção) | **não tocados** |
| Artifact Registry | repositório `aprova` (Docker) | reutilizado, imagens novas |
| Buckets | `aprova-33-db-backups-*`, `aprova-33-harrison-media-*`, `aprova-33_cloudbuild`, `aprova-assets-*` | nenhum alterado |
| Secrets | `DATABASE_URL`, `JWT_SECRET`, oauth | nenhum lido ou alterado |
| Service accounts | `aprova-deploy`, `aprova-runtime`, `firebase-adminsdk-fbsvc`, compute default | nova SA dedicada criada |
| APIs | run, cloudbuild, artifactregistry, firebase, identitytoolkit, secretmanager, storage habilitadas | nada a habilitar |
| Firebase | projeto `aprova-33` já vinculado | reutilizado (sem projeto novo) |

## Recursos criados

1. **Bucket privado** `gs://aprova-h22-homolog-media-aprova33`
   - `US-CENTRAL1`, Uniform Bucket-Level Access, Public Access Prevention `enforced`.
   - Prefixo `harrison22e/` com os quatro ZIPs originais, **byte a byte**:
     `59.023.569 / 60.558.160 / 60.002.406 / 62.015.281` = `241.599.416` bytes.
2. **Service account** `aprova-h22-homolog-api@aprova-33.iam.gserviceaccount.com`
   - única permissão: `roles/storage.objectViewer` **no bucket acima**.
   - sem acesso a secrets, banco ou recursos de produção.
3. **Imagens** no repositório existente `aprova`, com tag imutável `BUILD_ID`
   (nunca `latest`): `h22-api:f0c46596-…` e `h22-web:f0c46596-…`.
4. **Cloud Run** `aprova-h22-homolog-web`
   - URL: `https://aprova-h22-homolog-web-681658596417.us-central1.run.app`
   - revisão `aprova-h22-homolog-web-00001-tvg`, tráfego 100%
   - `min-instances=0`, `max-instances=1`, 1 vCPU, 512 MiB
   - verificado: **HTTP 200**, `10.760` bytes, título
     `APROVA — Preparação para concursos`

## Por que a API não foi implantada

`apps/api/internal/db/db.go` faz `pool.Ping(ctx)` na inicialização e
`cmd/api/main.go` chama `log.Fatal` se o pool falhar. Sem a DSN válida do Neon, o
contêiner **não inicia** — implantar agora criaria apenas uma revisão quebrada.
A DSN não existe nesta máquina: as buscas anteriores (13.716 arquivos, Credential
Manager, psql/Neon CLI) retornaram zero, e a senha só foi digitada em prompt
oculto no passado, sem persistência.

## Comandos pendentes (dependem da DSN)

```powershell
# 1) criar o secret (a senha é digitada no prompt oculto, nunca em arquivo)
gcloud secrets create H22_HOMOLOG_DATABASE_URL --replication-policy=automatic --project=aprova-33
# ler a DSN sem eco e gravar a versão:
$sec = Read-Host "DSN Neon aprova_h22_staging" -AsSecureString
[Net.NetworkCredential]::new("",$sec).Password | gcloud secrets versions add H22_HOMOLOG_DATABASE_URL --data-file=- --project=aprova-33

# 2) permitir leitura pela SA dedicada
gcloud secrets add-iam-policy-binding H22_HOMOLOG_DATABASE_URL `
  --member="serviceAccount:aprova-h22-homolog-api@aprova-33.iam.gserviceaccount.com" `
  --role="roles/secretmanager.secretAccessor" --project=aprova-33

# 3) implantar a API (escala zero, ZIPs montados em somente leitura)
gcloud run deploy aprova-h22-homolog-api `
  --image=us-central1-docker.pkg.dev/aprova-33/aprova/h22-api:f0c46596-7d73-493c-a244-2810bccb33b4 `
  --region=us-central1 --project=aprova-33 `
  --service-account=aprova-h22-homolog-api@aprova-33.iam.gserviceaccount.com `
  --allow-unauthenticated --min-instances=0 --max-instances=1 `
  --memory=512Mi --cpu=1 `
  --set-env-vars=FIREBASE_PROJECT_ID=aprova-33,APROVA_HARRISON22E_ZIP_DIR=/private/harrison22e,ALLOWED_ORIGINS=https://aprova-h22-homolog-web-681658596417.us-central1.run.app `
  --set-secrets=DATABASE_URL=H22_HOMOLOG_DATABASE_URL:latest `
  --add-volume=name=zipdir,type=cloud-storage,bucket=aprova-h22-homolog-media-aprova33 `
  --add-volume-mount=volume=zipdir,mount-path=/private
```

Depois: criar o administrador sintético no Firebase e registrá-lo como `admin`
ativo **no banco de homologação**, então rodar
`harrison22e_staging_api_smoke.py` e `harrison22e_staging_media_sha256.py --all-images`.

## Guardas respeitadas

- `cloudbuild-release.yaml` e o Terraform de produção **não foram executados**.
- Nenhuma alteração de tráfego, revisão, secret, banco, IAM ou Firebase de produção.
- Nenhum LINIAN, migration ou importador executado.
- Curso continua `is_published=false` e módulo `is_active=false`.
- Nenhum token, senha, DSN ou conteúdo integral registrado em arquivo, log ou commit.
