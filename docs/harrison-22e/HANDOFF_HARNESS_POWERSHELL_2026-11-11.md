# HANDOFF — Harness PowerShell | Harrison 22E homologação funcional

Data: 11/11/2026

## Missão

Concluir a implantação isolada e os testes E2E do Harrison 22E usando o Windows
PowerShell que já possui acesso autenticado ao GCP/Firebase e aos quatro ZIPs.
Não publicar em produção, não reimportar conteúdo e não ativar módulo/curso.

## Estado confirmado

- Repositório privado: `luandev93/aprova`.
- Branch: `feat/harrison-22e-ava-staging-2026-11-07`.
- HEAD de partida: `66425941b43e09b1389b0fd15253a2d7c1e8397c`.
- CI desse HEAD: execução `42965976013`, `completed/success`.
- Neon exclusivo: projeto `tiny-bonus-39356939`, branch
  `br-crimson-bar-bcqnlnhn`, banco `aprova_h22_staging`, role
  `aprova_h22_owner`.
- Banco: migration 31, `dirty=false`, 20 partes, 20 leituras, 505 capítulos,
  curso não publicado, módulo inativo, 0 acessos concedidos.
- Checks locais já executados: Go `./...` PASS, build Next.js PASS, leitor React
  PASS e 7/7 regressões sintéticas de smoke/mídia/Neon PASS.
- Importação e auditoria das fontes já foram concluídas. Não repetir.

Leia primeiro:

- `docs/harrison-22e/IMPORTACAO_REAL_VERIFICADA_2026-11-11.md`
- `docs/harrison-22e/INSPECAO_HOMOLOGACAO_FUNCIONAL_2026-11-11.md`

## Fontes privadas disponíveis no Windows

Diretório:

```text
C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes
```

Arquivos esperados, sem renomear e sem adicionar ao Git:

```text
Harrison_22E_PTBR_parte1_de_4.zip
Harrison_22E_PTBR_parte2_de_4.zip
Harrison_22E_PTBR_parte3_de_4.zip
Harrison_22E_PTBR_parte4_de_4.zip
```

## Guardas obrigatórias

1. Antes de qualquer escrita, consultar o HEAD remoto e inventariar projetos,
   serviços Cloud Run, buckets, Artifact Registry, service accounts, secrets e
   projetos Firebase já existentes.
2. Não executar `cloudbuild-release.yaml` nem aplicar o Terraform existente:
   ambos apontam para os serviços de produção `aprova-api` e `aprova-web`.
3. Serviços permitidos nesta missão: nomes exclusivos contendo `h22` e
   `homolog`, por exemplo `aprova-h22-homolog-api` e
   `aprova-h22-homolog-web`.
4. Não alterar tráfego, revisões, secrets, banco, Firebase ou IAM de produção.
5. Não acessar LINIAN. Não executar migrations nem importadores.
6. Não imprimir tokens, senhas, DSNs, chaves ou conteúdo integral nos logs.
7. Manter `courses.is_published=false`, `modules.is_active=false` e nenhuma
   matrícula de estudante. Usar somente administrador sintético.

## Execução esperada

### 1. Preflight no PowerShell

```powershell
git fetch origin
git switch feat/harrison-22e-ava-staging-2026-11-07
git pull --ff-only
git rev-parse HEAD

gcloud auth list
gcloud config list
gcloud projects list
gcloud run services list --region us-central1
gcloud storage buckets list
gcloud artifacts repositories list --location us-central1
firebase projects:list

$ZipRoot = 'C:\Users\FARMACIA\Documents\LUAN\entrega_4_partes'
1..4 | ForEach-Object {
  Test-Path (Join-Path $ZipRoot "Harrison_22E_PTBR_parte${_}_de_4.zip")
}
```

Confirmar por inventário se já existe homologação reutilizável. Preferir
reaproveitar Artifact Registry e projeto GCP existentes, desde que a separação
de IAM, secrets, banco e nomes preserve produção.

### 2. Infraestrutura isolada mínima

- Dois Cloud Run com escala mínima zero e máxima uma instância.
- Tags/imagens imutáveis próprias; nunca usar `latest` de produção.
- Service account exclusiva da API, sem acesso a secrets de produção.
- Secret exclusivo para a URL do Neon `aprova_h22_staging`.
- Bucket privado com Uniform Bucket-Level Access e Public Access Prevention.
- Enviar somente os quatro ZIPs para prefixo privado da homologação.
- Montar o bucket na API em modo somente leitura e definir
  `APROVA_HARRISON22E_ZIP_DIR=/private/harrison22e`.
- API: `DATABASE_URL`, `FIREBASE_PROJECT_ID`, `ALLOWED_ORIGINS` e diretório dos
  ZIPs. Usar ADC da service account; não embarcar chave JSON na imagem.
- Web no build: `NEXT_PUBLIC_API_BASE_URL` e configuração pública do projeto
  Firebase de teste. A configuração Next.js precisa existir no build.
- HTTPS e nomes/URLs contendo `homolog` ou `staging`, pois os testes recusam
  hosts que não estejam explicitamente isolados.

Se ainda não houver Firebase de teste, criar/configurar um projeto separado ou
uma configuração explicitamente isolada após o inventário. Criar um único
administrador sintético, registrar o mesmo UID/e-mail como `admin` ativo no
banco de homologação e nunca reutilizar conta real.

### 3. Testes funcionais reais

Obter temporariamente um ID token do administrador sintético e mantê-lo apenas
na variável de processo `APROVA_STAGING_ADMIN_TOKEN`. Não gravá-lo em arquivo ou
relatório.

```powershell
$env:APROVA_H22_STAGING_API_HOST = '<host-exato-da-api>'
$env:APROVA_STAGING_ADMIN_TOKEN = '<token-temporario>'

py scripts\harrison22e_staging_api_smoke.py `
  --api-base 'https://<host-homolog>' `
  --root $ZipRoot `
  --out "$env:TEMP\h22-e2e-smoke.json"

py scripts\harrison22e_staging_media_sha256.py `
  --api-base 'https://<host-homolog>' `
  --all-images `
  --root $ZipRoot `
  --out "$env:TEMP\h22-e2e-media.json"

Push-Location apps\web
npm ci
node scripts\test-harrison22e-markup.cjs
Pop-Location
```

Além dos 20 saltos amostrados pelo smoke existente, testar todos os 505 números
de capítulo pela rota administrativa e confirmar resposta válida com
`approximate=true`. Se necessário, ampliar o script de smoke com uma opção
`--all-chapters`, cobrir a alteração com testes e commitá-la.

Executar navegador real em `/login` e `/admin/harrison-22e`: login, catálogo,
primeira leitura de cada parte, busca, paginação, navegação entre capítulos,
figuras, tabelas, layout responsivo, logout e recusa para usuário não admin.
Confirmar 404/negação no fluxo de estudante enquanto módulo e curso estiverem
desligados.

### 4. Consolidação

- Corrigir falhas no código/configuração e repetir o teste afetado.
- Gravar somente relatórios sanitizados; nunca versionar ZIPs, imagens, textos,
  DSN ou tokens.
- Registrar URLs, revisões Cloud Run, contagens reais, custo/recursos e
  evidências no documento de homologação.
- Commitar e fazer push na mesma branch.
- Aguardar o GitHub Actions do HEAD final e exigir `success`.

## Entrega obrigatória

```text
HARRISON 22E — HOMOLOGAÇÃO FUNCIONAL

Banco Neon: PASS/FAIL
API Go de homologação: PASS/FAIL
Frontend Next.js: PASS/FAIL
Firebase de teste: PASS/FAIL
20 leituras acessíveis: X/20
505 capítulos navegáveis: X/505
1.926 imagens via HTTP: X/1926
Controle de acesso: PASS/FAIL
Testes E2E: PASS/FAIL
CI GitHub: PASS/FAIL
Produção preservada: SIM/NÃO

URLs efetivamente criadas
Branch e commit final
Recursos/custos adicionais
Pendências restantes
```

Não declarar PASS com base apenas em build, inspeção estática ou auditoria das
fontes. PASS funcional exige serviço publicado em homologação e execução real
dos testes HTTP e de navegador.
