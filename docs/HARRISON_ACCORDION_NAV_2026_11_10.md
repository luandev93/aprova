# Harrison's 20th — navegação vertical expansível (2026-11-10)

## Escopo entregue

Somente o frontend do módulo Harrison's 20th (`pmpe-qom-clinica-geral-2026`) mudou. Os demais cursos continuam exatamente com a navegação horizontal por abas.

- Arquivos: `apps/web/src/app/courses/[courseId]/page.tsx` e `apps/web/src/app/globals.css`.
- Commit: `2252bb4f` (`feat(web): vertical expandable section navigator for Harrison's 20th`).
- Componentes/endpoints reutilizados: `LessonCard`, `LessonQuestionCarousel`/`QuestionCarousel`, `HarrisonQuestionFigures`, `getStudyCourse`, `completeLesson`, `resetLessonAnswers` e a API de respostas. Nenhum endpoint novo e nenhuma mudança no backend.

## Comportamento

- 10 seções exibidas verticalmente, na ordem Seção I → Seção X.
- Cada seção expande/recolhe (uma aberta por vez) e, aberta, mostra a aula e o carrossel de questões dentro dela.
- Cabeçalho da seção destaca estado aberto e mostra progresso real: `x/y aula(s) concluída(s) · n/total questões respondidas` + barra proporcional às aulas concluídas.
- Aula aberta recebe destaque visual próprio; o progresso continua vindo de `completedIds` e de `question.answer` da API.
- A última seção aberta é persistida por aluno/curso em `localStorage` (`aprova:harrison:section:<courseId>:<uid>`) e restaurada ao retornar; falha de storage não quebra a navegação.
- Para o Harrison, "Ocultar aulas já concluídas" começa desmarcado (a seção tem uma única aula longa; escondê-la esconderia as questões). As abas dos outros cursos mantêm o comportamento anterior.
- Responsivo: 390 px e 320 px sem overflow horizontal; cabeçalho vira duas linhas e a barra de progresso ocupa a largura no celular.
- Identidade visual APROVA: azul `--primary`/`--primary-soft`, cartões claros, bordas suaves, estados de foco visíveis.

## Investigação do "Seção I 100%"

Conclusão: **não há erro de cálculo, denominador ou reaproveitamento indevido de progresso.** O percentual é real para a conta de teste.

- Cada uma das 10 seções tem exatamente **1 aula** (10 aulas no total).
- Existe **uma única** linha de aula concluída no PMPE: `teste@gmail.com`, "Harrison's 20th — Seção I", `completed_at=2026-11-10T22:54:54Z` — criada pela homologação autorizada da correção anterior. Com 1 aula concluída de 1, a seção mostra 1/1 = 100% (indicador por aula).
- O SQL de `/api/student/progress` é sempre escopado ao usuário (`u.firebase_uid=$1`, `ulp.user_id=u.id`, tentativas `WHERE user_id=u.id`), usa `COUNT(DISTINCT ...)` e considera apenas cursos publicados, módulos ativos e questões ativas. Não há junção que compartilhe progresso entre usuários ou matérias.
- `user_lesson_progress` tem 130 linhas e 130 pares distintos `(user_id, lesson_id)`; a PK impede duplicidade. Nenhuma linha PMPE de outro usuário existe.
- O progresso de questões é separado: a Seção I mostrava 7/156 respondidas. Para evitar a leitura ambígua de "100%", o novo cabeçalho exibe **aulas e questões lado a lado**.
- Nenhum dado legítimo foi apagado; nenhuma lógica de progresso foi alterada (backend intocado).

## Testes executados

- `npm run lint`: 0 erros (2 avisos pré-existentes de `<img>`).
- `npm run build`: sucesso (Next.js, 45 rotas).
- QA Playwright no canário (`pmpe-review`, revisão `aprova-web-00133-jez`): **10/10** verificações.
- QA Playwright no domínio `https://oaprovado.com.br` após promoção: **10/10**.
- Regressão pública do site: **23/23** verificações (homepage, card PMPE, prazo/AOCP, mobile, catálogo sem Exu, rota Exu, login, demonstração, PWA).
- Verificações do accordion: 10 seções verticais; ordem; expandir/recolher; aula e questões dentro da seção; destaque de seção/aula; progresso 1/1 e 7/156; persistência após reload; 390/320 sem overflow; curso ACS preservado com abas horizontais; **0 mutações** de dados pela navegação.

## Publicação

- Imagem web: `us-central1-docker.pkg.dev/aprova-33/aprova/web@sha256:0d8da0ebe5384d115500cb097dbae343d8ea6920b6ae635b145fc9f402f0216c`, label `release-commit=2252bb4f`.
- Revisão: `aprova-web-00133-jez`, Ready, **100% do tráfego**.
- API inalterada: `aprova-api-pmpe-5ce14f28` continua com 100% do tráfego; nenhuma revisão de API criada.
- Rollback de tráfego web: revisão anterior `aprova-web-pmpe-5ce14f28`.
- Estado dos dados após o deploy: 26 usuários, 30 matrículas, 130 progressos, 2.918 tentativas, 0 compras, 0 grants, 1.281 questões PMPE ativas.

## Evidências

`C:\Users\FARMACIA\dev\aprova-production-source\`:

- `harrison-accordion-qa-canary-2252bb4f.json` e `harrison-accordion-qa-domain-2252bb4f.json`
- `harrison-accordion-canary-2252bb4f-desktop.png`, `-mobile.png`, `-other-course.png`
- `nav-regression-domain-homepage-desktop.png`, `nav-regression-domain-homepage-mobile.png`, `nav-regression-domain-pmpe-page.png`, `nav-regression-domain-public-qa.json`
- `revision-web-00133-jez.json`, `svc-web-promoted.json`, `prod-state-after-nav-20261110.txt`
