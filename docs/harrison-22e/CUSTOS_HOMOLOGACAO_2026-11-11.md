# Harrison 22E — custos da operação de homologação (11/11/2026)

Relatório pedido pelo proprietário: quanto esta operação custa, o que já está
rodando e como zerar o gasto. **Valores são preços de lista de referência**
(us-central1, Google Cloud) e não substituem o faturamento real; confira em
Billing → Reports filtrando pelos rótulos `env=homolog`.

## Princípio aplicado

Tudo foi desenhado para **não gerar custo ocioso**:

- Cloud Run com `min-instances=0` → **zero cobrança quando ninguém acessa**.
- `max-instances=1` → teto de 1 instância, impede escalada acidental de custo.
- Reaproveitado o que já existia (projeto, Artifact Registry, Firebase, Neon).
- **Nada criado** que seja caro: sem Cloud SQL, sem Load Balancer, sem IP
  estático, sem Cloud NAT/VPC connector, sem novo projeto Firebase, sem novo
  repositório, sem novo cluster.

## O que existe agora e quanto pesa

| Recurso | Tamanho real | Preço de referência | Custo mensal estimado |
|---|---|---|---|
| Bucket `aprova-h22-homolog-media-aprova33` | 241.599.416 B = **0,225 GiB** | US$ 0,020/GiB-mês (Standard us-central1) | **~US$ 0,005** (~R$ 0,03) |
| Artifact Registry `h22-api` + `h22-web` | ~0,3 GiB (estimado; a CLI não expõe o tamanho) | US$ 0,10/GiB-mês | **~US$ 0,03** (~R$ 0,16) |
| Cloud Run `aprova-h22-homolog-web` | min=0 | US$ 0,000024/vCPU-s + US$ 0,0000025/GiB-s; franquia mensal 180.000 vCPU-s, 360.000 GiB-s, 2 M req | **US$ 0,00** ocioso |
| Service account dedicada | — | gratuita | **US$ 0,00** |
| Cloud Build (1 build, 11m37s) | — | US$ 0,003/min, **120 min/dia gratuitos** | **US$ 0,00** (dentro da franquia) |
| Cloud Logging | baixo volume | 50 GiB/mês gratuitos | **US$ 0,00** |
| Secret Manager | ainda **não criado** | 6 versões ativas gratuitas; depois US$ 0,06/versão-mês | **US$ 0,00** hoje |
| Firebase Auth | 0 usuários criados | 50.000 MAU gratuitos | **US$ 0,00** |
| Neon | já existente, branch de homologação | plano já contratado | **US$ 0,00 adicional** |

### Total

- **Custo incremental desta operação até agora: ~US$ 0,00** (build dentro da
  franquia diária; Cloud Run sem tráfego relevante).
- **Custo ocioso recorrente enquanto os recursos existirem: ~US$ 0,03–0,05/mês**
  (~R$ 0,15–0,25/mês), praticamente só armazenamento de imagem e dos ZIPs.

### Custo quando os testes rodarem

A execução de smoke + `--all-images` transfere ~200 MB de PNGs pela API:

- Cloud Run: poucos segundos de CPU → **< US$ 0,01**.
- Egress de saída: ~0,2 GB a US$ 0,12/GB → **~US$ 0,024**.
- Total dos testes E2E: **poucos centavos de dólar**.

## Riscos de custo que foram evitados de propósito

| Armadilha | Por que encarece | O que foi feito |
|---|---|---|
| `min-instances=1` | cobra 24/7 mesmo sem acesso | fixado em **0** |
| `max-instances` alto | picos de tráfego/erro escalam sem teto | fixado em **1** |
| Tag `latest` reutilizada | rollback ambíguo, rebuilds desnecessários | tags **imutáveis** por `BUILD_ID` |
| Load Balancer + IP fixo | ~US$ 18–25/mês por LB | **não criado** |
| Cloud NAT / VPC connector | ~US$ 1–4/mês + tráfego | **não criado** |
| Cloud SQL / AlloyDB | dezenas a centenas de US$/mês | **não criado** — usa o Neon existente |
| Novo projeto Firebase | vínculo de billing e recursos extras | **reutilizado** `aprova-33` |
| Cloud Build triggers automáticos | builds involuntários a cada push | **nenhum trigger** criado |

## Como zerar o custo (teardown)

Quando a homologação não for mais necessária, os comandos abaixo eliminam **tudo**
que esta operação criou e devolvem o custo a zero:

```powershell
gcloud run services delete aprova-h22-homolog-web --region=us-central1 --project=aprova-33 --quiet
gcloud run services delete aprova-h22-homolog-api --region=us-central1 --project=aprova-33 --quiet
gcloud artifacts docker images delete us-central1-docker.pkg.dev/aprova-33/aprova/h22-api --delete-tags --quiet
gcloud artifacts docker images delete us-central1-docker.pkg.dev/aprova-33/aprova/h22-web --delete-tags --quiet
gcloud storage rm -r gs://aprova-h22-homolog-media-aprova33
gcloud iam service-accounts delete aprova-h22-homolog-api@aprova-33.iam.gserviceaccount.com --quiet
gcloud secrets delete H22_HOMOLOG_DATABASE_URL --project=aprova-33 --quiet   # se chegar a ser criado
```

Nada disso toca `aprova-api`, `aprova-web`, o bucket `aprova-33-harrison-media-*`,
o banco de produção ou o Neon.

## Recomendação de controle

Criar um alerta de orçamento (uma vez) para não haver surpresa no faturamento:

```powershell
gcloud billing budgets create `
  --billing-account=01C808-000B1D-0D3F01 `
  --display-name="APROVA homolog - alerta" `
  --budget-amount=5USD `
  --threshold-rule=percent=0.5 --threshold-rule=percent=0.9
```

Isso **não bloqueia** gasto, apenas avisa em 50% e 90% de US$ 5.

## Ressalvas honestas

- Os tamanhos de imagem não são expostos pela CLI do Artifact Registry nesta
  versão; usei estimativa por imagem-base (distroless + binário Go, e
  node:22-slim + standalone Next.js).
- Preços de lista mudam; a franquia gratuita é por conta de faturamento e por mês.
- Cloud Build mantém os tarballs de origem em `gs://aprova-33_cloudbuild/source/`
  (~72 MiB no total, compartilhado com builds anteriores): impacto
  ~US$ 0,001/mês. Não removi para não interferir em builds de produção.
- O custo real só aparece no faturamento; este documento é projeção técnica.
