# Auditoria de frontend — 2026-09-08

> Este é o primeiro registro de auditoria de frontend do repositório —
> nenhum documento anterior com este nome existia. Cobre exclusivamente o
> trabalho desta sessão (carrossel de questões + fluxo de estudo). Consulte
> [`app-handoff.md`](app-handoff.md) para o estado geral da aplicação.

## Contexto importante: gap entre o handoff mestre e o estado real

O handoff recebido no início desta sessão descreve um estado de produto
muito mais avançado do que o que existe de fato neste repositório/branch
(64/64 tópicos com aula e questões, navegação lateral oficial, `/simulados`
com backend, `/admin/access`, tema claro/escuro, etc.). Nenhuma dessas
funcionalidades existe no código-fonte real na branch
`claude/aprova-frontend-handoff-1qmaik`. O estado real, antes desta sessão,
era o scaffold inicial registrado em `app-handoff.md`:

- Frontend: só `/`, `/login`, `/admin` (placeholder) — sem sidebar, sem tema,
  sem PWA icons reais.
- Backend: CRUD administrativo de cursos/disciplinas/questões/planos, e um
  único endpoint público (`GET /api/courses`, catálogo publicado). Sem
  conceito de "tópico", "aula", "dificuldade" ou "progresso" no schema.
- **O build do frontend estava quebrado** antes desta sessão: o último
  commit (`feat: add focused study timer`) importava um módulo
  `@/components/icons` inexistente. Corrigido nesta sessão (ver abaixo).

Esta auditoria — e o trabalho desta sessão — parte do estado real, não do
estado assumido pelo handoff mestre. Diferenças relevantes ficam
explícitas nas seções abaixo.

## O que foi feito nesta sessão

1. **Correção de build** — criado `apps/web/src/components/icons.tsx`
   (ícones que `study-timer.tsx` já importava) e uma camada mínima de
   design tokens em `globals.css` (`--surface`, `--primary`, `--success`,
   `--danger`, classes `.panel`/`.btn-primary`/`.btn-secondary`, guarda de
   `prefers-reduced-motion`, `:focus-visible`).
2. **Backend — endpoints de estudo** (`/api/study/*`, autenticados, sem
   checagem de papel — mesma limitação documentada em `app-handoff.md`):
   - `GET /api/study/courses/{courseID}/subjects`
   - `GET /api/study/subjects/{subjectID}`
   - `GET /api/study/subjects/{subjectID}/questions` — **nunca** inclui
     `is_correct` ou `explanation` antes da resposta.
   - `POST /api/study/questions/{questionID}/answer` — corrige no servidor;
     o cliente nunca decide sozinho se uma resposta está certa.
   - Curso não publicado responde 404 (não vaza estrutura de catálogo).
   - Testados com Postgres local real (não apenas skip): 6 testes, todos
     verdes.
3. **Componente `QuestionCarousel`**
   (`apps/web/src/components/question-carousel/`) — estados `CORRETA`,
   `ERRADA`, `PULADA`, `NAO_RESPONDIDA`; pular ≠ errar; correção só após
   confirmação; resposta corrigida fica travada (não pode ser alterada
   silenciosamente); `radio` nativo + `button` nativo (funciona por clique,
   toque, teclado e leitor de tela, sem depender de gesto); barra de
   progresso e "Questão X de Y"; `topic`/`difficulty` são props opcionais
   porque o backend ainda não modela nenhum dos dois.
4. **Fluxo integrado**: `/courses`, `/courses/[courseId]`, `/materias`,
   `/materias/[subjectId]` (rota que efetivamente hospeda o carrossel).
   `SessionSummary` mostra o resumo da rodada **por disciplina**, não por
   tópico (tópico não existe no schema — ver pendências).

## Verificação realizada

- `go build ./...`, `go vet ./...`, `gofmt -l .` — limpos.
- `go test ./...` — **contra Postgres 16 local real** (instalado no
  sandbox, migrations aplicadas manualmente), não apenas skip por
  ausência de banco. 8 testes, todos verdes.
- `npm run lint`, `npm run build` — limpos, sem warnings.
- **Verificação interativa em navegador real** (Playwright + Chromium,
  harness de dados mock, sem depender de credenciais Firebase reais):
  responder certo, responder errado, pular, travar após corrigir,
  navegação anterior/próxima, resumo final, seleção 100% por teclado
  (Tab + Space), renderização em tema claro e escuro. Nenhum erro de
  console. O harness de teste (rota `/dev-preview`, script Playwright,
  chave Firebase fake em `.env.local`) foi removido antes do commit —
  nada disso está no repositório.
- **Não verificado**: login real via Firebase (bloqueado pela mesma
  pendência já registrada em `app-handoff.md` — não há projeto Firebase
  configurado com credenciais reais, nem localmente); leitor de tela real
  (só revisão de ARIA/semântica, sem VoiceOver/NVDA disponível no
  sandbox).

## Regressões — checklist do handoff mestre

Nenhum dos itens abaixo existia neste repositório antes desta sessão, então
não havia o que regredir; ficam registrados para a próxima sessão saber que
ainda não se aplicam:

- Formulário administrativo, tema claro/escuro, relógio, menu mobile —
  não existem no código ainda.
- Login e labels/autocomplete — não alterados nesta sessão.

Verificado que os componentes novos **seguem** os princípios do checklist:
botão de resposta bloqueia reenvio duplicado (`disabled` durante o envio);
seleção de alternativa é single-choice nativa (`radio` + mesmo `name`);
foco de teclado visível globalmente (`:focus-visible`); `prefers-reduced-motion`
respeitado globalmente.

## Pendências conhecidas (não fazem parte desta sessão)

- **Diagnóstico por tópico real** — o schema não tem tabela de tópicos;
  questões só têm `subject_id`. O resumo desta sessão é por disciplina, um
  substituto explícito, não uma implementação do item 11 do handoff mestre.
- **Simulados com peso do edital** — não há backend de simulado nenhum
  ainda; `/simulados` não foi tocado.
- **Navegação lateral oficial** (Meu Perfil, Página Inicial, Cursos,
  Matérias, Simulados, tema em Meu Perfil, relógio fixo) — redesenho maior,
  fora do escopo desta sessão.
- **Autorização por papel** em `/api/*` — qualquer identidade Firebase
  verificada acessa; falta checar `users.role` (pendência pré-existente,
  não introduzida nem resolvida aqui).
- **`/modulos/[moduleSlug]`** — não implementado; o schema atual não tem
  conceito de "módulo liberado" distinto de "curso publicado".
- Ícones PWA reais, CI, autenticação Firebase real localmente — pendências
  pré-existentes, inalteradas.

## Estado real (não o do handoff mestre)

```text
Conteúdo programático real: courses -> subjects -> questions (sem tópicos)
Frontend: /, /login, /admin, /courses, /courses/[courseId], /materias,
          /materias/[subjectId]
Carrossel de questões: implementado e integrado
Diagnóstico: por disciplina (não por tópico)
Simulados: apenas placeholder de UI, sem backend
Deploy: não realizado nesta sessão
```
