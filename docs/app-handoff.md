# APROVA — Aplicação (estado oficial)

> Última atualização: 2026-09-06. Este documento registra as decisões e o
> estado do workstream de aplicação (backend + frontend). A infraestrutura
> GCP é coberta separadamente em [`infra-handoff.md`](infra-handoff.md).

## Decisões fixas

- **Monorepo**: `/apps/api` (Go), `/apps/web` (Next.js), `/infra/terraform`,
  `/docs` no mesmo repositório `luandev93/aprova`.
- **Backend**: Go, `chi`, `pgx/v5`, `sqlc`, `golang-migrate`. Firebase Admin
  SDK é usado somente para verificar ID tokens; o backend é dono de
  entitlement e autorização.
- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS, PWA
  instalável.
- **Autenticação**: Firebase Authentication no client; a API Go verifica o
  ID token em cada requisição autenticada.
- **CRUD/admin**: mesmo backend Go e mesmo app Next.js, com seção `/admin`.
  Não criar outra stack ou outro serviço para administração.

## Estado — backend e domínio (`apps/api`)

A primeira modelagem real foi validada contra PostgreSQL local e posteriormente
levada ao PostgreSQL de produção.

- `plans`, `subscriptions` (entitlement: uma assinatura ativa por usuário),
  `courses`, `subjects`, `questions`, `question_options`.
- CRUD administrativo em `/api/admin/*` para cursos, disciplinas, questões,
  planos e subscriptions/entitlements.
- `/api/courses` é o catálogo público e retorna somente cursos publicados.
- Questão + alternativas são escritas juntas em transação; update de questão
  substitui as alternativas.
- Testes de integração Go usam PostgreSQL real e cobrem curso → disciplina →
  questão/alternativas, update de alternativas, catálogo publicado e CRUD de
  planos.
- `/healthz` é público; `/api/*` exige autenticação conforme a rota.
- `go build ./...` e `go vet ./...` passam limpos.

### Autorização administrativa

A autenticação Firebase está funcionando em produção, mas a política de
administração deve continuar sendo responsabilidade do backend. O gap
registrado permanece: as rotas administrativas precisam validar explicitamente
`users.role`, e não somente a existência de um ID token Firebase válido.

## Estado — frontend (`apps/web`)

- Next.js 16, App Router, TypeScript, Tailwind v4, PWA.
- `src/lib/firebase.ts` inicializa o Firebase client SDK.
- `src/lib/api.ts` faz requests autenticadas usando o ID token.
- `/login` usa Firebase Authentication com e-mail/senha.
- `/admin` possui gate de sessão e as telas administrativas de cursos,
  disciplinas, questões e planos.
- Formulário de questões suporta alternativas dinâmicas e marcação da correta.
- `npm run lint` e `npm run build` passam limpos.
- O erro de inicialização por `auth/invalid-api-key` em ambiente sem Firebase
  configurado foi tratado para manter a aplicação em estado de deslogado em
  vez de quebrar a página inteira.

## Estado — produção (2026-09-06)

A aplicação está publicada no Google Cloud e os serviços estão ativos:

- **API**: `https://aprova-api-681658596417.us-central1.run.app`
- **WEB**: `https://aprova-web-681658596417.us-central1.run.app`
- **Firebase Authentication** do projeto `aprova-33` está configurado com
  e-mail/senha; o login real foi validado e `GET /api/me` retorna `200` com
  token válido.
- **PostgreSQL de produção** roda em `aprova-db` (`10.10.0.2`) em container
  `postgres:16`, sem IP público.
- As migrations oficiais de `000001_init` e `000002_domain` foram aplicadas
  em produção.
- O dashboard do estudante está no ar com estado de loading/erro, logout e
  consumo do catálogo público.

### Conteúdo inicial validado

O banco de produção já possui conteúdo inicial de preparação para ACS,
incluindo o curso `Preparação ACS — Trindade-PE 2026` e seu conjunto inicial
 de questões/alternativas utilizado para validação do fluxo de estudo. O
cadastro e publicação são feitos pelo `/admin/courses`.

### Bug corrigido — resposta vazia do catálogo

Foi corrigido o caso em que `GET /api/courses` retornava `null` quando não
havia cursos publicados, fazendo o dashboard não renderizar nem o empty state.
A correção mantém a lista como array JSON vazio (`[]`) e evita editar arquivos
gerados pelo `sqlc` diretamente.

## Administração de conteúdo

Fluxo oficial:

1. `/admin/courses` cria o curso em estado de rascunho.
2. `/admin/courses/{courseId}` permite editar título, slug, descrição e
   publicação.
3. Depois de publicado, o curso passa a aparecer em `GET /api/courses` e na
   experiência do estudante.
4. O curso recebe disciplinas.
5. Cada disciplina recebe questões com explicação e alternativas dinâmicas.

Não há atualmente um importador genérico de conteúdo em massa. Para pequenos
volumes, o cadastro pela UI é o caminho oficial. Para grandes volumes de
conteúdo estruturado, o próximo desenvolvimento recomendado é um importador
one-off/JSON que preserve a mesma semântica e as mesmas transações do CRUD.

## Estado — integração com infraestrutura e deploy

- `apps/api/Dockerfile` gera imagem multi-stage com runtime distroless.
- `apps/web/Dockerfile` gera imagem Next.js standalone.
- Artifact Registry: `us-central1-docker.pkg.dev/aprova-33/aprova/`.
- Cloud Run: `aprova-api` e `aprova-web`.
- Segredos de produção (`DATABASE_URL`, `JWT_SECRET` e configuração sensível)
  permanecem fora do Git e são fornecidos por Secret Manager/ambiente de
  produção.

### Pipelines Cloud Build

O repositório possui dois arquivos deliberadamente separados:

- `cloudbuild.yaml`: **validação** — constrói API e WEB, mas não faz push e
  não faz deploy.
- `cloudbuild-release.yaml`: **release de produção** — build + push + deploy
  dos dois serviços.

O trigger `aprova-deploy` foi **desativado** após a investigação do incidente
 de acúmulo de builds/revisões. Releases de produção devem ser deliberados e
executados com `cloudbuild-release.yaml`.

### Incidente de acúmulo de imagens/revisões

Em 2026-09-06 houve uma sequência anormal de builds, causada por combinações
de execuções manuais e do pipeline anterior que fazia build + push + deploy
no mesmo fluxo. Isso gerou muitas imagens Docker e revisões de Cloud Run.

A mitigação foi concluída:

- revisões antigas do WEB foram removidas, mantendo 5;
- revisões antigas da API foram removidas, mantendo 5;
- imagens antigas não necessárias foram removidas;
- Artifact Registry ficou com 5 versões de `api` e 5 de `web`;
- política de retenção: manter 5 versões mais recentes;
- política de exclusão: versões com mais de 1 dia, respeitando a regra de
  retenção;
- vulnerability scanning automático do Artifact Analysis foi desativado;
- o trigger automático foi desativado;
- o bucket `aprova-33_cloudbuild` recebeu lifecycle de exclusão após 3 dias;
- Soft Delete do bucket continua em 7 dias.

O tamanho físico reportado do Artifact Registry pode demorar a refletir as
exclusões anteriores; o estado lógico atual é de 5 versões por pacote.

## Pendências atuais

- [ ] Implementar autorização por papel (`users.role`) nas rotas `/api/admin/*`.
- [ ] Consolidar a tabela `schema_migrations` no PostgreSQL de produção para
      que futuras execuções via `golang-migrate` reconheçam o schema atual sem
      tentar reaplicar migrations já executadas.
- [ ] Testar CRUD administrativo completo de ponta a ponta em produção com o
      usuário administrador.
- [ ] Validar publicação de conteúdo e fluxo do estudante com conteúdo real.
- [ ] Decidir/construir importação em massa de conteúdo, caso o volume de
      questões justifique.
- [ ] Ícones PWA definitivos.
- [ ] CI dedicado de lint/build/test, se necessário após a separação entre
      validação manual e release.
- [ ] Login social, caso entre no escopo do produto.
- [ ] Monitoramento/alertas e domínio próprio — ver `infra-handoff.md`.

## Regras de desenvolvimento

- Nunca colocar segredos no Git, frontend ou Dockerfiles.
- Não editar arquivos gerados pelo `sqlc`; corrigir a origem e regenerar.
- Manter API e WEB no mesmo contrato documentado.
- Não transformar o Firebase em dono do domínio de assinatura/autorização.
- Mudanças de produção devem usar o pipeline de release deliberado.

## Referências

- [`infra-handoff.md`](infra-handoff.md) — infraestrutura GCP e estado
  operacional.
- [`README.md`](../README.md) — visão geral do repositório e estado resumido.
