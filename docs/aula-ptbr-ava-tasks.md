# Tarefas — Aula PT-BR / AVA

Atualizado em: 22/10/2026

## Implementação inicial

- [x] Criar branch isolada a partir do hotfix mais recente conhecido.
- [x] Mapear o material `BECHARA_37.md`.
- [x] Definir currículo inicial compartilhado.
- [x] Criar rota `/aula-ptbr`.
- [x] Adicionar entrada global no menu autenticado.
- [x] Criar mapa de módulos e aulas.
- [x] Criar busca de conteúdo.
- [x] Criar objetivos por aula.
- [x] Criar checagem rápida formativa.
- [x] Criar progresso e conclusão local por UID.
- [x] Criar navegação anterior/próxima.
- [x] Criar ajuste de tamanho do texto.
- [x] Respeitar redução de movimento e forced colors.
- [x] Preservar comportamento anterior de `LessonMarkdown`.
- [x] Registrar status e handoff.

## Verificação antes de release

- [ ] Lint do frontend aprovado.
- [ ] Build Next.js aprovado.
- [ ] Teste desktop em browser real.
- [ ] Teste mobile em browser real.
- [ ] Navegação 100% por teclado.
- [ ] Inspeção de contraste e zoom.
- [ ] Leitor de tela em amostra de fluxo.
- [ ] Revisão editorial de amostra das 20 aulas.
- [ ] Revisão Cloud Run sem tráfego.
- [ ] Smoke autenticado em canário.
- [ ] Confirmação explícita para promoção em produção.

## Evolução editorial

- [ ] Expandir aulas prioritárias usando o restante do material-fonte.
- [ ] Criar questões de fixação adicionais por tópico.
- [ ] Cruzar tópicos com incidência em concursos e bancas-alvo.
- [ ] Criar revisões cumulativas por módulo.
- [ ] Definir política de atualização da base de Português.

## Evolução técnica

- [ ] Decidir sincronização do progresso PT-BR no backend.
- [ ] Se aprovada, desenhar migration aditiva e rollback por código/forward-fix.
- [ ] Decidir se checagens entram em métricas de desempenho.
- [ ] Avaliar integração com revisão espaçada/Intensivão.
- [ ] Adicionar testes automatizados específicos da rota.

## Fora de escopo deste lote

- deploy;
- migration;
- importação em PostgreSQL;
- alteração de acesso a cursos existentes;
- alteração de progresso ou respostas existentes;
- cobrança/billing;
- mudança de identidade visual global.
