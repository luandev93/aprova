# O APROVADO

Plataforma de preparação para concursos focada no cargo e na banca da prova.
O método: questões de provas anteriores, cada uma seguida de comentário em
formato de aula (a regra, a análise das alternativas e macetes). Nome nas telas:
**O APROVADO** ([oaprovado.com.br](https://oaprovado.com.br)); o repositório e
os serviços ainda se chamam APROVA.

Monorepo com backend em Go, frontend em Next.js e infraestrutura no Google Cloud.
Instruções para agentes e colaboradores: [`AGENTS.md`](AGENTS.md).

## Estado atual — 22/12/2026

- **Base de produção:** ramo `fix/harrison-frontend-polish-2026-11-14` (não há `main`).
- **Projeto GCP:** `aprova-33`, região `us-central1`. Serviços Cloud Run `aprova-web`
  e `aprova-api`; health em `GET /health`.
- **Banco:** PostgreSQL 16 na VM privada `aprova-db`, schema na migração 37
  (`000037_stable_content_keys`: chaves estáveis para editar conteúdo sem perder progresso).
- **Auth:** Firebase. **Pagamentos (Asaas):** ainda desabilitados (fail-closed).

### Método APROVADO

- Fluxo do aluno: matéria → assunto → banco de questões → confirma a resposta →
  comentário em formato de aula logo abaixo (regra, alternativas, macete/dicas).
- Assuntos em trilha do básico ao avançado, com selo **"Mais cobrado"** e escolha livre
  ([`docs/trilha-aprendizado.md`](docs/trilha-aprendizado.md)).
- Primeiro curso no método: **Preparação ACS — Banca Instituto IGEDUC**
  (`content/acs-trindade-pe-2026-v3.json`, 3.349 questões ativas em 22/12/2026).
  Detalhes em [`docs/metodo-aprovado/ACS_METODO_APROVADO.md`](docs/metodo-aprovado/ACS_METODO_APROVADO.md).
- Cursos são nomeados por cargo + banca, nunca pela cidade.

### Landing page

Página inicial com radar de concursos 2027 (federais, Pernambuco e Sertão), só com
links oficiais (edital, diário oficial, órgão, prefeitura, banca). Nenhum cursinho
concorrente é citado. Dados em `apps/web/src/data/concursos-2027.ts`.

### Publicar

```bash
scripts/publicar.sh --dry-run      # plano, só leitura
scripts/publicar.sh                # build só do que mudou + prévia sem tráfego + checagens
scripts/publicar.sh --promover     # 100% para as revisões novas, por nome
```

Opções de banco: `--titulos` (só títulos de curso) e `--conteudo <slug>`
(`content-import -sync` com backup, ensaio e conferência). Build só em
`E2_STANDARD_2` (franquia gratuita); migração tem passo próprio. Manual completo em
[`docs/PUBLICAR.md`](docs/PUBLICAR.md). Editar conteúdo sem perder progresso:
[`docs/metodo-aprovado/EDICAO_DE_CONTEUDO_SEM_PERDER_PROGRESSO.md`](docs/metodo-aprovado/EDICAO_DE_CONTEUDO_SEM_PERDER_PROGRESSO.md).

> O restante deste README descreve a arquitetura e registra marcos anteriores
> (Harrison 22E, refresh visual de outubro/2026), com suas datas históricas.

> **Harrison 22E — implantação técnica (12/11/2026):** API/web publicados com o módulo **inativo**, sem conteúdo ou concessões. Resultado, rollback e decisão pendente de ativação em [DEPLOY_TECNICO_2026-11-12.md](docs/harrison-22e/DEPLOY_TECNICO_2026-11-12.md).

> **Harrison's 22E — leitura publicada (14/11/2026):** detalhes em [AJUSTES_FRONTEND_2026-11-14.md](docs/harrison-22e/AJUSTES_FRONTEND_2026-11-14.md).

## Arquitetura

```text
aprova/
├── apps/
│   ├── api/        # Go + chi + pgx + sqlc + migrations + Firebase Admin
│   └── web/        # Next.js + TypeScript + Tailwind + PWA
├── content/        # cursos, manifestos, staging e ferramentas editoriais
├── docs/           # status, handoffs, auditorias e documentação operacional
├── infra/
│   └── terraform/  # infraestrutura Google Cloud
├── scripts/publicar.sh      # publica só o que mudou (docs/PUBLICAR.md)
├── cloudbuild-publicar.yaml # build incremental em E2_STANDARD_2
├── cloudbuild.yaml
└── cloudbuild-release.yaml
```

### Backend

Stack principal:

- Go
- `chi`
- `pgx/v5`
- `sqlc`
- `golang-migrate`
- Firebase Admin
- PostgreSQL 16

Responsabilidades:

- autenticação e autorização;
- cursos, matérias, aulas e questões;
- progresso e respostas;
- simulados;
- administração de alunos;
- controle manual de acesso;
- single active login;
- avatar do usuário;
- legal/aceites;
- base para billing/Asaas.

### Frontend

Stack principal:

- Next.js 16
- TypeScript
- Tailwind
- PWA
- Firebase Auth

Fluxo principal:

```text
Login
  ↓
Página Inicial
  ↓
Curso / Módulo
  ↓
Matéria
  ↓
Assunto (trilha básico → avançado, selo "Mais cobrado")
  ↓
Questões de provas anteriores
  ↓
Resposta + comentário em formato de aula
  ↓
Progresso
```

Menu principal do aluno:

- Página Inicial
- Cursos
- Matérias
- Simulados
- Meu Perfil

## Administração

O painel administrativo inclui:

- acompanhamento dos alunos;
- presença/atividade;
- status manual de pagamento;
- criação de usuários;
- edição de cadastro;
- ativação e desativação de acesso;
- exclusão definitiva com confirmação;
- liberação de módulos;
- administração de cursos.

### Status manual de pagamento

Estados disponíveis:

- `paid` → Efetuado
- `pending` → Pendente
- `partial` → Parcial
- `test` → Teste

Esse campo é operacional e **não deve ser tratado como fonte de verdade financeira do Asaas**.

## Progresso e experiência do aluno

Funcionalidades relevantes já implementadas:

- persistência de respostas;
- sincronização de progresso;
- quiz rápido com estado persistente;
- sincronização entre dispositivos;
- feedback sonoro de acerto/erro/conclusão;
- carrossel de questões;
- simulados com feedback imediato ou tradicional;
- single active login;
- avatar personalizado;
- PWA instalável.

## Banco de dados

PostgreSQL 16 em produção, schema na migração 37 (`dirty = false`).

### Regra de produção

Não usar `down` como rollback rotineiro em produção. Preferência:

1. preservar banco e progresso;
2. rollback de código para a revisão estável anterior;
3. forward-fix para banco quando necessário.

## Cursos e conteúdo

Manifestos em `content/*-v3.json` (schema v3). Os cursos de Trindade/PE (banca
Instituto IGEDUC) e o PMPE (banca Instituto AOCP) estão em produção; só o ACS já
usa o método APROVADO e o `-sync`. Os demais recebem o método por carga explícita,
com ensaio antes do primeiro `-sync`. Documentação editorial em `docs/` e `content/`.

## Identidade visual

A frente atual consolidou:

- nova identidade visual do APROVA;
- mascote raposa;
- favicon e atalhos atualizados;
- cards de preparatórios;
- identidade visual consistente entre PMPE e HU Brasil;
- sons de feedback integrados à experiência de estudo;
- avatares ilustrados no perfil.

A identidade visual aprovada não deve ser redesenhada sem necessidade explícita.

## Billing e Asaas

A arquitetura de billing e legal já existe, incluindo:

- preço/oferta canônica no servidor;
- pedido autenticado e idempotente;
- checkout Asaas preparado;
- webhook autenticado/idempotente;
- callback visual sem poder de liberar acesso;
- Termos de Compra;
- Termos de Uso;
- Política de Privacidade;
- aceites versionados e hashados.

### Estado atual

**Asaas real ainda não está habilitado.**

Antes de cobrança automática ainda faltam:

- conta/ambiente Asaas;
- `ASAAS_API_KEY`;
- `ASAAS_WEBHOOK_TOKEN`;
- callback configurado fora do repositório;
- smoke sandbox ponta a ponta;
- revisão de ofertas, preços e datas oficiais;
- revisão jurídica final.

Sem credenciais, o sistema permanece **fail-closed**.

## Deploy seguro

Princípio principal: **não quebrar produção**. Use `scripts/publicar.sh`
([`docs/PUBLICAR.md`](docs/PUBLICAR.md)): build só do que mudou, nova revisão sem
tráfego, health/smoke na URL da tag, promoção a 100% por nome de revisão (nunca
`--to-latest`) e comando de rollback impresso. Publicar exige GO do proprietário,
com o custo dito antes.

## Continuidade do trabalho

Antes de continuar, leia [`AGENTS.md`](AGENTS.md), [`docs/PUBLICAR.md`](docs/PUBLICAR.md)
e os documentos da área afetada (`docs/metodo-aprovado/`, `docs/trilha-aprendizado.md`,
`docs/billing-legal-status.md`).

> Atualizar README, status e handoff relevante a cada alteração significativa, para que
> outra sessão consiga retomar sem depender do histórico da conversa.
