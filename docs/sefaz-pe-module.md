# Módulo SEFAZ PE — handoff

## O que entrou

- Fonte Markdown em `content/sefaz-pe/source/` (19 disciplinas, 321 aulas).
- Manifesto `content/sefaz-pe-auditor-fiscal-2026-v3.json` gerado por
  `content/tools/build-sefaz-pe-manifest.py`.
- Curso híbrido (`AULA_PRIMEIRO`): `content_markdown` com a teoria e `questions`
  com o banco; os comentários são os do material original, sem reescrita.
- 19 disciplinas, 321 aulas, 9.409 questões com fonte e uma alternativa correta.
- Módulo `SEFAZ PE` (slug `sefaz-pe`) na migração
  `000038_sefaz_pe_module`.
- Navegação de disciplinas em cards: `SubjectNavigation` passa a usar cards
  quando o curso tem mais de 6 matérias; o ACS (4) continua com abas. Também
  vale para `TopicStudy` (matérias em cards) quando houver mais de 6.
- Aula sem banco de questões é aceita em curso `AULA_PRIMEIRO` (teoria); o
  método `QUESTOES_PRIMEIRO` continua exigindo pelo menos uma questão.

## Validação local

- `go test ./internal/contentimport -run TestValidate` — OK.
- `go run ./cmd/content-import -file ../../content/sefaz-pe-auditor-fiscal-2026-v3.json -dry-run`
  — `Manifest valid: 19 subject(s), 321 lesson(s), 9409 question(s), 45784 option(s)`.
- `npm run lint` e `npx tsc --noEmit` em `apps/web` — OK (2 avisos de `<img>`
  pré-existentes).
- `npm test` em `apps/web/tests/carousel`: 10 cenários de persistência, commercial,
  learning path, 4 cenários de topic-study (incluindo cards) e 2 cenários de
  Harrison. O `harrison-admin-release.test.mjs` falha em uma asserção já
  existente na base (`Material de referência adaptado`), porque o componente
  hoje oculta esse selo; não foi alterado por este módulo.

## O que NÃO foi feito

- Nenhuma importação no banco, nenhuma publicação, nenhum merge.
- O curso está com `is_published: false`.
- O módulo só aparece depois de migração + `content-import` (e liberação de
  acesso/compra), que exigem GO do proprietário.
- O parser ainda deixa de fora questões de lista sem resposta localizável
  (a maior parte por falta de GABARITO/comentário no próprio trecho); o banco
  entregue é o conjunto com fonte, teoria e comentário. A fonte integral segue
  em `content/sefaz-pe/source/`.

## Próximo passo (com GO)

1. Backup lógico e `-sync -dry-run` antes da carga.
2. Aplicar a migração `000038` e importar o curso.
3. Liberar o módulo para o usuário e revisar a publicação.
