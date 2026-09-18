# APROVA — Infraestrutura Google Cloud (estado oficial)

> Última atualização: 2026-09-06.
> Este documento é o registro oficial da infraestrutura Google Cloud do APROVA.
> O estado abaixo foi confirmado no projeto `aprova-33` via Cloud Shell.

## Decisões fixas

- **Cloud**: Google Cloud.
- **Projeto**: `aprova-33` — número `681658596417`.
- **Região principal**: `us-central1`.
- **Billing**: projeto vinculado à conta de faturamento `01C808-000B1D-0D3F01`.
- **Always Free**: restrição operacional do projeto; não usar recursos pagos sem necessidade comprovada.
- **Banco inicial**: PostgreSQL 16 próprio em Compute Engine, não Cloud SQL.
- **Arquivos**: Cloud Storage para assets/documentos; não usar como depósito indiscriminado de artefatos de build.
- **GitHub Pages**: proibido para hospedagem da aplicação.

## Topologia atual

```text
GitHub (luandev93/aprova)
        │
        ├── cloudbuild.yaml
        │      └── validação/build somente
        │
        └── cloudbuild-release.yaml
               └── release manual: build → push → deploy

Artifact Registry: us-central1 / aprova
        ├── api  → Cloud Run aprova-api
        └── web  → Cloud Run aprova-web

Cloud Run
  ├── aprova-api  → PostgreSQL privado na VM aprova-db
  └── aprova-web

Compute Engine
  └── aprova-db (e2-micro, sem IP público)
        └── PostgreSQL 16

VPC
  ├── aprova-vpc
  └── aprova-subnet (10.10.0.0/24)
```

## Recursos confirmados

### Compute Engine

- [x] VM `aprova-db` criada.
- [x] Zona `us-central1-a`.
- [x] Tipo `e2-micro`.
- [x] Estado `RUNNING`.
- [x] IP interno `10.10.0.2`.
- [x] Sem IP público.
- [x] Disco persistente de **30 GB**.

### Rede

- [x] VPC `aprova-vpc`.
- [x] Subnet `aprova-subnet` (`10.10.0.0/24`).
- [x] Private Google Access.
- [x] PostgreSQL não exposto publicamente.
- [x] Sem Cloud NAT.
- [x] Acesso administrativo à VM via IAP.

Comando de referência:

```bash
gcloud compute ssh aprova-db \
  --zone=us-central1-a \
  --tunnel-through-iap
```

### PostgreSQL

- [x] PostgreSQL 16 em container na VM de produção.
- [x] Banco `aprova`.
- [x] Persistência em `/opt/aprova/pgdata`.
- [x] Credenciais não devem ser gravadas no GitHub, Dockerfile ou README.
- [x] `DATABASE_URL` é tratada via Secret Manager.

> **Pendência técnica:** o startup script original da VM não instalou Docker automaticamente. Docker foi instalado manualmente durante a preparação. O Terraform/startup script ainda deve ser revisado para tornar esse bootstrap reproduzível.

### Artifact Registry

- [x] Repositório `aprova` em `us-central1`.
- [x] Pacote `api`.
- [x] Pacote `web`.
- [x] Atualmente existem **5 versões de `api` e 5 versões de `web`**.
- [x] Imagens antigas e revisões acumuladas durante a fase de desenvolvimento foram limpas.
- [x] Política de cleanup configurada:
  - apagar versões com mais de 1 dia;
  - manter as 5 versões mais recentes de `api` e `web`.
- [x] Vulnerability scanning automático do Artifact Analysis permanece desabilitado.

> O tamanho físico reportado do repositório ainda pode permanecer temporariamente acima do tamanho lógico das versões listadas após exclusões, devido ao processamento interno de armazenamento/limpeza. Não realizar nova exclusão apenas por esse número sem nova auditoria.

### Cloud Storage

Buckets relevantes:

- `gs://aprova-assets-919c4371` — bucket de assets; atualmente vazio.
- `gs://aprova-33_cloudbuild` — bucket usado pelo Cloud Build para fontes compactadas.

Para `aprova-33_cloudbuild`:

- [x] Lifecycle configurado para apagar objetos após **3 dias**.
- [x] Soft Delete configurado com retenção de **7 dias**.
- [x] Tamanho observado durante a auditoria: aproximadamente **122 MB**.

Soft Delete não é uma taxa adicional independente: objetos soft-deleted continuam ocupando armazenamento durante a retenção configurada.

### Cloud Run

Serviços em produção:

- [x] `aprova-api`
  - URL: `https://aprova-api-681658596417.us-central1.run.app`
  - revisão atual: `aprova-api-00081-7nz`
  - 100% do tráfego na revisão atual.
- [x] `aprova-web`
  - URL: `https://aprova-web-681658596417.us-central1.run.app`
  - revisão atual: `aprova-web-00067-8ff`
  - 100% do tráfego na revisão atual.

Revisões mantidas para rollback:

```text
WEB: 00067, 00066, 00065, 00064, 00063
API: 00081, 00080, 00079, 00078, 00077
```

Configuração observada:

- [x] `maxScale=20`.
- [x] Nenhum `minScale` permanente configurado; a escala pode partir de zero.
- [x] API usa interface de rede da VPC e `private-ranges-only`.

## Cloud Build — arquitetura operacional atual

### `cloudbuild.yaml` — validação

O arquivo raiz foi transformado em pipeline de validação:

```text
build-api
build-web
↓
fim
```

Não deve:

- fazer push para Artifact Registry;
- executar `gcloud run deploy`;
- criar revisão do Cloud Run.

### `cloudbuild-release.yaml` — produção

É o único pipeline destinado a publicação:

```text
build-api → push-api → deploy-api
build-web → push-web → deploy-web
```

O release deve ser executado conscientemente, por exemplo:

```bash
gcloud builds submit \
  --project=aprova-33 \
  --region=us-central1 \
  --config=cloudbuild-release.yaml \
  --substitutions="_FIREBASE_API_KEY=${FIREBASE_API_KEY},_FIREBASE_APP_ID=${FIREBASE_APP_ID}" \
  .
```

Segredos/configuração pública do Firebase não devem ser escritos neste documento.

### Trigger GitHub

Existe o trigger `aprova-deploy`, associado à conexão GitHub do repositório.

Estado atual:

- [x] Trigger preservado, porém **DESATIVADO**.
- [x] Branch configurada anteriormente: `claude/aprova-app-structure-build-sjjy5p`.
- [x] Arquivo configurado: `cloudbuild.yaml`.

Motivo da desativação: eliminar builds automáticos desnecessários durante o desenvolvimento. A publicação em produção é deliberadamente manual via `cloudbuild-release.yaml`.

## Incidente de acumulação de imagens/revisões — encerrado

Durante 2026-09-06 houve uma sequência anormal de builds enquanto a infraestrutura estava sendo ajustada. O pipeline antigo construía, publicava e fazia deploy de **API e WEB em cada execução**. Isso produziu dezenas de imagens no Artifact Registry e dezenas de revisões do Cloud Run.

Causa operacional conhecida:

```text
ações de build repetidas
        ↓
API + WEB build
        ↓
push
        ↓
deploy API + WEB
        ↓
novas imagens + novas revisões
```

A resposta aplicada foi:

- separar validação de release;
- desativar o trigger automático;
- manter somente 5 revisões por serviço;
- manter somente 5 versões por pacote no Artifact Registry;
- ativar cleanup policy do Artifact Registry;
- ativar lifecycle de 3 dias no bucket de fontes do Cloud Build;
- manter vulnerability scanning automático desabilitado.

O incidente de **crescimento descontrolado por pipeline** é considerado encerrado.

## Incidente de chave Firebase inválida em produção — encerrado

Em 2026-09-17, um release via `cloudbuild-release.yaml` foi submetido com um valor para
`_FIREBASE_API_KEY` que tinha o formato certo (começava com `AIza`, passou na checagem
de formato do pipeline) mas **não era uma chave real** — nem placeholder óbvio nem chave
de outro projeto, apenas um valor com a forma certa e o conteúdo errado. O build passou,
a imagem foi publicada e o Cloud Run serviu essa imagem (`aprova-web-00085-jgv`): todo
login passou a falhar com `auth/invalid-api-key` / "API key not valid" do próprio
Firebase, para 100% dos usuários.

```text
substituição com formato certo, conteúdo errado
        ↓
check-firebase-config (só valida formato) → PASS
        ↓
build-web empacota a chave errada no bundle estático
        ↓
deploy-web publica
        ↓
login quebrado em produção até intervenção manual
```

**Causa raiz:** a trava `check-firebase-config` original só valida a **forma** da chave
(`AIza*`) e do App ID (`1:*:web:*`), nunca se eles são **reais**. Uma chave inventada
mas bem-formada — por exemplo, copiada de um exemplo/template em vez do valor real —
passa por essa trava sem alarme.

**Mitigação imediata:** rollback de tráfego para a revisão anterior, sem tocar em banco
nem apagar a revisão ruim:

```bash
gcloud run services list-revisions --service=aprova-web --region=us-central1 \
  --project=aprova-33 --sort-by="~metadata.creationTimestamp" --limit=5
# identifique a revisão saudável anterior, então:
gcloud run services update-traffic aprova-web --region=us-central1 --project=aprova-33 \
  --to-revisions=<revisão-boa>=100
```

**Correção estrutural aplicada (`cloudbuild-release.yaml`):** novo passo
`verify-firebase-key-live`, depois de `check-firebase-config` e antes de `build-api`/
`build-web`. Chama `identitytoolkit.googleapis.com/v1/accounts:lookup` com um `idToken`
inválido de propósito (sem side effect — não cria nem altera nada): com chave real, a
API responde 400 `INVALID_ID_TOKEN`; com chave inválida, responde 400 "API key not
valid". Só a segunda falha o build. Isso pega exatamente a classe de erro deste
incidente — chave com forma certa e conteúdo errado — que a checagem de formato sozinha
não conseguia ver.

**Regra operacional:** a chave e o App ID do Firebase **nunca** vêm de um exemplo, de um
comando colado de outra conversa, nem de um template com `...`/placeholder — sempre do
Firebase Console (⚙️ Configurações do projeto → Geral → Seus apps → app Web → Config do
SDK) ou, para conferência rápida da API key, do parâmetro `key=` que o próprio navegador
já manda em qualquer requisição a `identitytoolkit.googleapis.com` num ambiente que já
está logando com sucesso (não é segredo — é público no bundle do cliente por design).

O incidente é considerado encerrado: mitigado (rollback), corrigido estruturalmente
(`verify-firebase-key-live`), documentado.

### Efeito colateral descoberto em 2026-09-18: releases seguintes não pegavam tráfego

O rollback acima (`update-traffic --to-revisions=<revisão>=100`) fixa o tráfego do
serviço numa **revisão nomeada**, não em "latest". Isso não é revertido sozinho por um
`gcloud run deploy` normal: os três releases seguintes (loading screen, rótulo de
matéria, markdown de aula — `aprova-web-00085-jgv`, `00086-z2m`, `00087-lfq`) foram
implantados com sucesso, ficaram `Ready`, mas **nenhum recebeu tráfego** — o serviço
continuou servindo `aprova-web-00084-jbw` (a revisão do rollback) até isso ser detectado
manualmente por um usuário reportando que um bug de frontend "não tinha sido corrigido"
mesmo após um build com `STATUS: SUCCESS`.

```bash
gcloud run revisions list --service=aprova-web --region=us-central1 --project=aprova-33 \
  --sort-by="~metadata.creationTimestamp" --limit=5
# 00087-lfq, 00086-z2m, 00085-jgv, 00084-jbw — todas Ready, só 00084 com tráfego
```

**Mitigação imediata:**

```bash
gcloud run services update-traffic aprova-web --region=us-central1 --project=aprova-33 \
  --to-latest
```

**Correção estrutural aplicada (`cloudbuild-release.yaml`):** dois novos passos,
`route-traffic-api` e `route-traffic-web`, rodando `gcloud run services update-traffic
<serviço> --to-latest` logo após `deploy-api`/`deploy-web`. Assim, todo release força
explicitamente o tráfego para a revisão recém-implantada, independentemente de qualquer
traffic split fixado manualmente antes (por um rollback de incidente, por exemplo).

**Regra operacional:** depois de qualquer rollback manual de tráfego
(`update-traffic --to-revisions=...`), o próximo release só é considerado concluído
quando `gcloud run services describe <serviço> --format="value(status.traffic)"`
mostrar a revisão nova recebendo o tráfego — nunca assumir isso só porque o build
terminou com `STATUS: SUCCESS`.

## Custos e recursos potencialmente faturáveis

### Recursos monitorados

- Compute Engine `aprova-db` — `e2-micro`.
- Persistent Disk — 30 GB.
- Cloud Run `aprova-api` e `aprova-web`.
- Artifact Registry `aprova`.
- Cloud Storage `aprova-33_cloudbuild`.
- Cloud Build.
- Cloud Logging.

### Estado conhecido durante a auditoria

- [x] Sem Cloud NAT.
- [x] VM sem IP público.
- [x] Disco de 30 GB.
- [x] Artifact Registry reduzido para 5 versões por pacote.
- [x] Cleanup policy do Artifact Registry ativa.
- [x] Bucket de build com lifecycle.
- [x] Trigger automático desativado.
- [x] Vulnerability scanning automático desativado.

> Billing está habilitado no projeto. Orçamentos são alertas e não bloqueiam consumo; a arquitetura deve continuar respeitando o Always Free por conta própria.

## Segurança — regras permanentes

Nunca:

- usar Owner/Editor como papel de runtime/deploy quando least privilege for suficiente;
- expor PostgreSQL na Internet;
- abrir `tcp:5432` para `0.0.0.0/0`;
- publicar credenciais ou secrets no GitHub, frontend ou Dockerfile;
- abrir portas indiscriminadamente;
- habilitar APIs, serviços ou recursos pagos sem necessidade arquitetural comprovada;
- reativar deploy automático sem primeiro revisar o pipeline;
- usar `cloudbuild.yaml` como pipeline de produção novamente;
- rodar `cloudbuild-release.yaml` com valor de `_FIREBASE_API_KEY`/`_FIREBASE_APP_ID` copiado de um exemplo, template ou outra conversa — sempre do Firebase Console (ver "Incidente de chave Firebase inválida em produção").
- considerar um release concluído só porque o build terminou com `STATUS: SUCCESS` — sempre confirmar que a revisão nova está recebendo tráfego (ver "Efeito colateral descoberto em 2026-09-18").

## Pendências reais

- [ ] Corrigir e testar o startup script Terraform da VM para instalar Docker automaticamente.
- [ ] Consolidar observabilidade: dashboards e alertas de Monitoring.
- [ ] Revisar necessidade de manter o trigger desativado ou reconfigurá-lo futuramente para fluxo de validação separado.
- [ ] Monitorar a redução física do armazenamento do Artifact Registry após a limpeza.
- [ ] Revisar retenção/limpeza do bucket `aprova-33_cloudbuild` depois do primeiro ciclo do lifecycle.
- [ ] Validar saúde funcional final em produção (`/healthz`, frontend, autenticação e operações autenticadas).
- [ ] Domínio próprio, somente quando houver decisão de custo/necessidade.

## Ordem para futuras mudanças de infraestrutura

```text
1. confirmar impacto/custo
2. revisar Terraform e documentação
3. validar em desenvolvimento
4. executar mudança manual somente quando necessário
5. verificar Cloud Run / Registry / Storage / Billing
6. atualizar este handoff e o README
```

## Estado operacional atual

**Infraestrutura GCP:** FUNCIONAL E SANEADA.

**Produção:** `aprova-api` + `aprova-web` ativos.

**Deploy automático:** DESATIVADO.

**Deploy de produção:** manual e explícito via `cloudbuild-release.yaml`.

**Artifact Registry:** 5 versões por pacote + cleanup policy.

**Cloud Storage de build:** lifecycle de 3 dias + Soft Delete de 7 dias.

**Próximo foco:** validação funcional do APROVA e conclusão das pendências de Terraform/Monitoring.
