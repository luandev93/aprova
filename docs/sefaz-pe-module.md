# Módulo SEFAZ PE — handoff

## O que entrou

- Fonte Markdown em `content/sefaz-pe/source/` (19 disciplinas, 321 aulas).
- Manifesto `content/sefaz-pe-auditor-fiscal-2026-v3.json` gerado por
  `content/tools/build-sefaz-pe-manifest.py`.
- Curso híbrido (`AULA_PRIMEIRO`): `content_markdown` com a teoria e `questions`
  com o banco; os comentários são os do material original, sem reescrita.
- 19 disciplinas, 321 aulas; após a recuperação de Certo/Errado e opções em linha, 13.512 questões com fonte e uma alternativa correta.
- Módulo `SEFAZ PE` (slug `sefaz-pe`) na migração
  `000038_sefaz_pe_module`.
- Navegação de disciplinas em cards: com mais de 6 matérias, o `CoursePage`
  mostra os cards numa página isolada e o clique abre a disciplina numa janela
  (modal) sobre os cards; o ACS (4) continua com abas.
- O `SubjectNavigation` também usa cards no `TopicStudy` quando houver mais de 6
  matérias (ainda inline; a janela foi aplicada ao CoursePage).
- Aula sem banco de questões é aceita em curso `AULA_PRIMEIRO` (teoria); o
  método `QUESTOES_PRIMEIRO` continua exigindo pelo menos uma questão.

## Validação local

- `go test ./internal/contentimport -run TestValidate` — OK.
- `go run ./cmd/content-import -file ../../content/sefaz-pe-auditor-fiscal-2026-v3.json -dry-run`
  — revalidar com as 13.512 questões.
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
- O parser ainda deixa de fora 2.952 questões (2.116 sem gabarito, 705 com opções fora de 2-5, 97 com gabarito fora das alternativas e 34 por enunciado/rótulo vazio). O relatório `content/sefaz-pe/skipped-questions.json`
  mapeia cada uma para o PDF de origem. O banco entregue é o conjunto com fonte,
  teoria e comentário. A fonte integral segue em `content/sefaz-pe/source/`.

## Próximo passo (com GO)

1. Backup lógico e `-sync -dry-run` antes da carga.
2. Aplicar a migração `000038` e importar o curso.
3. Liberar o módulo para o usuário e revisar a publicação.

## Rodada atual

- 7.125 questões estavam fora; 13.512 entraram no manifesto no total. As 4.729
  com "opções fora de 2-5" eram, em boa parte, Certo/Errado sem alternativas;
  o parser agora converte essas e também opções em linhas com rótulo A-E.
- Restam 2.952 no relatório. A próxima etapa é decidir o que vai para simulado,
  porque o simulado do app exige uma alternativa correta para corrigir; as 2.116
  sem gabarito já foram conferidas nos PDFs.

## Auditoria dos PDFs (rodada 2)

- No PDF de Direito Administrativo (Aula 00), a seção "Questões Comentadas na
  Aula" tem 337 itens sem comentário e sem gabarito no PDF; o "Gabarito" final
  cobre só 16 itens da lista de 45; as respostas que aparecem inline estão em
  "Questões para Fixação", que o parser trata como teoria.
- A mesma estrutura se repete em outras disciplinas. Assim, as 2.113 questões
  "sem gabarito" não têm resposta no PDF/Markdown de origem; as demais
  pendências (710 com opções fora de 2-5, 209 com gabarito fora das alternativas
  e 164 de enunciado/rótulo) ainda podem ser recuperadas do PDF.
- O gerador de simulados do app só seleciona questão com alternativa correta.
  As 2.113 sem gabarito não entram num simulado corrigível sem uma nova
  funcionalidade (simulado/lista sem correção).
- Recomendação: manter as 2.113 fora do banco corrigível; se houver interesse,
  criar um modo de "simulado sem correção" ou uma lista de questões sem gabarito.

## Simulado específico SEFAZ PE

- Base em `content/sefaz-pe/simulado-sem-correcao.json`: **1.638 questões** — 1.541 sem gabarito + 97 com gabarito fora das alternativas. 67 das 642 sem alternativas foram recuperadas por correspondência com a versão já incluída. Ficaram de fora 1.314 (575 sem gabarito e sem alternativas, 705 com opções fora de 2-5, 34 de enunciado/rótulo).
- O arquivo não fica em `public/`: a API o embute no binário e serve em `GET /api/student/sefaz-pe-simulado` somente para usuário autenticado com acesso ao módulo `sefaz-pe` (não exige curso publicado, para permitir a prévia). Sem login: 401; sem módulo: 403.
- Tela em `/simulados/sefaz-pe` com filtro de matéria, quantidade (10/20/30/50/80/todas) e carrossel **sem correção**; o resumo mostra respondidas/puladas/não respondidas, sem acerto/erro/desempenho. Link no topo de `/simulados`.
- Testes: `TestSefazPeSimuladoRequiresModule` (401/403/200, total 1.638 e excluídas 1.314); `tsc`, lint (2 warnings pré-existentes), 5 `topic-study` e 10 de persistência passaram.
- Layout ainda provisório: o `rascunho.jpeg` citado pelo LUAN não foi localizado no Drive acessível (Meu Drive com 28 itens sem ele, pasta “Projeto sem título” com 404, busca/recentes sem carregar). Pendente o link/anexo para aplicar o desenho.
