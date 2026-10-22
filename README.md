# APROVA

Plataforma SaaS de preparação para concursos, com trilhas por curso, disciplinas, aulas, questões, correção, simulados, acompanhamento de progresso e administração de alunos.

Monorepo com backend em Go, frontend em Next.js e infraestrutura principal no Google Cloud.

## Estado atual — 13/10/2026

**Produção operacional.** O lote visual/comercial e o hotfix administrativo mais recente estão publicados.

### Produção

- **Web:** `aprova-web`
  - https://aprova-web-681658596417.us-central1.run.app
  - revisão atual: `aprova-web-00115-jig`
- **API:** `aprova-api`
  - https://aprova-api-681658596417.us-central1.run.app
  - revisão atual: `aprova-api-00128-taw`
- **Health:** `GET /health` → `{"status":"ok"}`
- **Projeto GCP:** `aprova-33`
- **Região:** `us-central1`
- **Banco:** PostgreSQL 16 em Compute Engine, VM privada `aprova-db`
- **Firebase Auth:** autenticação de usuários
- **Branch ativa:** `feat/mascote-raposa-visual-refresh`
- **Último commit funcional validado:** `5d2aa116ce040f9125ed200e2f78eaee2ad29ef5`
- **CI Web:** `Validate Web #160` — SUCCESS

O status operacional detalhado está em [`docs/visual-refresh-release-status.md`](docs/visual-refresh-release-status.md).

## Hotfix mais recente

Publicado em 13/10/2026:

- restaurado o status manual **Teste** no acompanhamento de pagamento dos alunos;
- mantidos os estados **Efetuado**, **Pendente** e **Parcial**;
- corrigido o feedback visual da seleção de avatar;
- restaurado o CRUD administrativo de cadastros;
- edição, ativação/desativação e exclusão voltaram a funcionar;
- exclusão exige confirmação explícita;
- conta administrativa permanece protegida;
- lint e build Next.js passaram antes do deploy;
- produção promovida a 100% em API e Web.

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
Disciplina
  ↓
Aula
  ↓
Questões
  ↓
Correção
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

## Frente paralela — Aula PT-BR / AVA — 22/10/2026

Nova feature comum a todos os alunos em desenvolvimento na branch `feat/aula-ptbr-ava-aaa`, criada a partir de `hotfix/fox-on-current-prod` para incorporar o hotfix mais recente conhecido antes da bifurcação.

**Não publicada em produção.**

Escopo implementado no primeiro lote:

- rota autenticada `/aula-ptbr`;
- item global `Aula PT-BR` no menu do aluno;
- 7 módulos e 20 aulas iniciais a partir do material `BECHARA_37.md` recebido do proprietário;
- mapa de conteúdo, busca, objetivos e leitura guiada;
- checagem rápida formativa por aula;
- progresso local por UID e botão `Continuar estudando`;
- controles de tamanho do texto, foco e redução de movimento;
- layout responsivo e tratamento de forced colors;
- nenhuma migration, importação em banco ou alteração dos cursos/progressos existentes.

Documentação da frente:

1. [`docs/aula-ptbr-ava-status.md`](docs/aula-ptbr-ava-status.md)
2. [`docs/aula-ptbr-ava-handoff.md`](docs/aula-ptbr-ava-handoff.md)
3. [`docs/aula-ptbr-ava-tasks.md`](docs/aula-ptbr-ava-tasks.md)

O lote é uma adaptação didática condensada da fonte e não uma transposição integral linha a linha. Antes de release ainda são obrigatórios lint/build, auditoria em browser, revisão editorial, canário e smoke autenticado.

## Banco de dados

PostgreSQL 16 em produção.

Estado conhecido:

```text
migration version: 30
dirty: false
```

Migrations importantes recentes:

- `000022_student_payment_status`
- `000023_users_is_active`
- `000024_mock_exam_feedback_mode`
- `000025_single_active_login`
- `000029_billing_legal_access`
- `000030_quick_quiz_state`

### Regra de produção

Não usar `down` como rollback rotineiro em produção.

Preferência operacional:

1. preservar banco e progresso;
2. rollback de código para revisão estável;
3. forward-fix para banco quando necessário.

## Cursos e conteúdo

A plataforma já possui múltiplos cursos e frentes editoriais.

Entre os cursos com conteúdo validado em produção estão:

- Auxiliar Administrativo — Trindade/PE 2026
- Farmacêutico — Trindade/PE 2026
- Agente de Combate às Endemias — Trindade/PE 2026
- Guarda Civil Municipal — Trindade/PE 2026

Referências recentes:

- Auxiliar Administrativo: 4 matérias, 59 aulas, 1.200 questões;
- Farmacêutico: 4 matérias, 48 aulas, 1.200 questões;
- Agente de Combate às Endemias: 4 matérias, 64 aulas, 832 questões.

Documentação editorial específica permanece em `docs/` e `content/`.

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

Princípio principal: **não quebrar produção**.

Fluxo esperado:

```text
Alteração
  ↓
Commit na branch ativa
  ↓
CI / lint / build
  ↓
Build de imagem
  ↓
Nova revisão Cloud Run
  ↓
Health / smoke
  ↓
Promoção para 100%
```

Sempre preservar uma revisão anterior apta para rollback de código.

## Continuidade do trabalho

Antes de continuar a frente visual/produção, leia:

1. [`AGENTS.md`](AGENTS.md)
2. [`docs/visual-refresh-release-status.md`](docs/visual-refresh-release-status.md)
3. [`docs/visual-refresh-handoff.md`](docs/visual-refresh-handoff.md)
4. [`docs/visual-refresh-tasks.md`](docs/visual-refresh-tasks.md)
5. [`docs/billing-legal-status.md`](docs/billing-legal-status.md)

Para continuar especificamente a Aula PT-BR, leia também:

1. [`docs/aula-ptbr-ava-status.md`](docs/aula-ptbr-ava-status.md)
2. [`docs/aula-ptbr-ava-handoff.md`](docs/aula-ptbr-ava-handoff.md)
3. [`docs/aula-ptbr-ava-tasks.md`](docs/aula-ptbr-ava-tasks.md)

Regra de manutenção:

> Atualizar README, status e handoff relevante a cada alteração significativa, para que outro chat ou outra sessão consiga retomar sem depender do histórico da conversa.

## Situação resumida

```text
WEB............... PRODUÇÃO / OK
API............... PRODUÇÃO / OK
POSTGRES.......... OK / migration 30 clean
FIREBASE AUTH..... OK
ADMIN CRUD........ RESTAURADO
STATUS TESTE...... RESTAURADO
AVATAR............ CORRIGIDO
QUIZ SYNC......... ATIVO
QUIZ SOUND........ ATIVO
SINGLE LOGIN...... ATIVO
AULA PT-BR........ BRANCH ISOLADA / NÃO PUBLICADA
ASAAS REAL........ DESABILITADO
CI WEB............ PASS NA LINHA DE PRODUÇÃO; PT-BR A VALIDAR
```
