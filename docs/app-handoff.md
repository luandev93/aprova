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
- **Navegação do aluno**: menu lateral único, presente em todas as telas do
  aluno, recolhível. Itens: `Meu Perfil`, `Página Inicial`, `Cursos`,
  `Matérias`, `Simulados`.
- **Tema**: as opções `Automático`, `Claro` e `Escuro` aparecem somente em
  `Meu Perfil`; não ficam no menu superior nem ocupam espaço permanente.
- **Relógio/data**: fica fixo no topo da aplicação e não é duplicado dentro
  do dashboard.
- **Design**: remover mensagens de infraestrutura ou estado técnico que não
  ajudam o aluno (`Sincronização`, `Online`, `PWA instalável`, etc.) das áreas
  de navegação e rodapé. O dashboard deve priorizar prazo, progresso e ação.

## Estado — backend e domínio (`apps/api`)

A primeira modelagem real foi validada contra PostgreSQL local e posteriormente
levada ao PostgreSQL de produção.

- `plans`, `subscriptions` (entitlement: uma assinatura ativa por usuário),
  `courses`, `subjects`, `questions`, `question_options`.
- CRUD administrativo em `/api/admin/*` para cursos, disciplinas, questões,
  planos e subscriptions/entitlements.
- `/api/courses` lista somente cursos publicados e liberados para o módulo do
  usuário autenticado.
- Questão + alternativas são escritas juntas em transação; update de questão
  substitui as alternativas.
- Testes de integração Go usam PostgreSQL real e cobrem curso → disciplina →
  questão/alternativas, update de alternativas, catálogo publicado e CRUD de
  planos.
- `/healthz` é público; `/api/*` exige autenticação conforme a rota.

### Autorização administrativa

O middleware `adminOnly` restringe atualmente a área administrativa ao e-mail
administrador configurado. O próximo endurecimento continua sendo validar o
papel `users.role` no backend, mantendo a autorização fora do client.

## Estado — frontend (`apps/web`)

- Next.js 16, App Router, TypeScript, Tailwind v4, PWA.
- `src/lib/firebase.ts` inicializa o Firebase client SDK.
- `src/lib/api.ts` faz requests autenticadas usando o ID token.
- `/login` usa Firebase Authentication com e-mail/senha.
- `/admin` possui gate de sessão e as telas administrativas de cursos,
  disciplinas, questões e planos.
- Formulário de questões suporta alternativas dinâmicas e marcação da correta.
- O dashboard mostra progresso, prazo da prova, metas diárias, matérias,
  cursos e temporizador de foco.
- O temporizador recebe a data/prazo do módulo e a meta diária calculada a
  partir do conteúdo restante.
- `Meu Perfil` concentra foto e preferências de tema.
- `/materias` lista as matérias disponíveis para o usuário.
- `/simulados` é a entrada dedicada para simulados; quando não houver nenhum,
  apresenta estado vazio em vez de conteúdo fictício.
- A antiga página separada `/metas` foi removida; planejamento relevante fica
  integrado ao dashboard e ao temporizador.
- A navegação lateral funciona em desktop (recolhida/expandida) e mobile
  (aberta sobre o conteúdo pelo botão de menu).

## Identidade visual e assets

- Favicon e ícone Apple passaram a usar o símbolo APROVA definitivo.
- Manifest PWA usa os ícones APROVA de 192px e 512px.
- O favicon binário anterior e assets de template não utilizados (`file.svg`,
  `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) foram removidos.
- O monograma exibido na marca segue o elemento aprovado do APROVA.

## Estado — produção (2026-09-06)

A aplicação está publicada no Google Cloud e os serviços estão ativos:

- **API**: `https://aprova-api-681658596417.us-central1.run.app`
- **WEB**: `https://aprova-web-681658596417.us-central1.run.app`
- **Firebase Authentication** do projeto `aprova-33` está configurado com
  e-mail/senha.
- **PostgreSQL de produção** roda em `aprova-db` (`10.10.0.2`) em container
  `postgres:16`, sem IP público.

### Conteúdo inicial

O banco de produção possui conteúdo inicial de preparação para ACS, incluindo
 o curso `Preparação ACS — Trindade-PE 2026`. A publicação e os vínculos de
acesso são controlados pelo módulo administrativo.

### Importador de conteúdo

Existe um importador CLI em `/apps/api/cmd/content-import` para manifests JSON.
A versão atual do schema é 2 e exige, nessa versão, disciplinas com aulas e
questões. O importador suporta validação `-dry-run` antes da escrita e não é
exposto como endpoint público.

## Integração com infraestrutura e deploy

- `apps/api/Dockerfile` gera imagem multi-stage com runtime distroless.
- `apps/web/Dockerfile` gera imagem Next.js standalone.
- Artifact Registry: `us-central1-docker.pkg.dev/aprova-33/aprova/`.
- Cloud Run: `aprova-api` e `aprova-web`.

### Pipelines Cloud Build

O repositório possui dois arquivos deliberadamente separados:

- `cloudbuild.yaml`: **validação** — constrói API e WEB, mas não faz push e
  não faz deploy.
- `cloudbuild-release.yaml`: **release de produção** — build + push + deploy
  dos dois serviços.

O trigger `aprova-deploy` foi desativado após a investigação do incidente de
acúmulo de builds/revisões. Releases de produção devem ser deliberados.

## Pendências atuais

- [ ] Implementar autorização por papel (`users.role`) nas rotas `/api/admin/*`.
- [ ] Consolidar a tabela `schema_migrations` no PostgreSQL de produção para
      que futuras execuções via `golang-migrate` reconheçam o schema atual.
- [ ] Testar CRUD administrativo completo de ponta a ponta em produção com o
      usuário administrador.
- [ ] Validar publicação de conteúdo e fluxo do estudante com conteúdo real.
- [ ] Implementar a tela/fluxo real de execução de simulados quando o domínio
      de simulados entrar no backend.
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
