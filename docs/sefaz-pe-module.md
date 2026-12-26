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

## Estado final (após remoção do simulado)

- O simulado específico sem correção foi removido: não há conteúdo sem resposta e nem simulado avulso fora das aulas.
- Manifesto: `content/sefaz-pe-auditor-fiscal-2026-v3.json` — 19 disciplinas, 321 aulas, 13.512 questões, 56.260 opções, 0 sem alternativa e 0 sem correta marcada. `content-import -dry-run` válido.
- Regras aplicadas: só questões com resposta dentro da aula correspondente; pendentes do relatório `content/sefaz-pe/skipped-questions.json` (2.952 itens: 2.116 sem gabarito, 705 com opções fora de 2-5, 97 gabarito fora das alternativas, 34 enunciado/rótulo) seguem fora do conteúdo de estudo.
- Layout de navegação do curso: cards para >6 disciplinas, isolados, clique abre a disciplina (modal removido por decisão do usuário).
- Aula com questões conclui sozinha ao responder todas as questões; teoria pura usa "Marcar aula como lida".
- Pendente do usuário: o `rascunho para pagina.pdf` foi localizado no Drive (id 108pZLmfh5wmg4l8XiXCXGmAGrV_kCbB1), baixado (1 página, imagem sem camada de texto). Não consegui ler o conteúdo nem exibir a imagem (falta `sharp`). Se o rascunho exigir mudança visual, me avise.
- Prévia oficial: parada no `publicar.sh` na migração `000038` (requer backup + GO). Nada foi escrito no banco.
- Branch: `sefaz-pe-module`, commit `e35f047a`; PR #25 draft aberta contra `fix/harrison-frontend-polish-2026-11-14`.

## Gabarito das questões "sem gabarito" (2.116)

Situação atual das 2.116:

- **473 repetidas**: o mesmo enunciado já está no curso com gabarito. Não há perda.
- **631 recuperadas do próprio comentário** ("a alternativa correta é a letra A" ou comentário que fecha com "Questão incorreta."). Só entram padrões testados nas questões que já tinham gabarito (letras ≥98%; veredito Certo/Errado 59 de 59).
- **621 com gabarito proposto por IA** (`content/sefaz-pe/ai-answers.json`). Cada questão foi resolvida duas vezes de forma independente (A direto; B com alternativas embaralhadas e avaliando cada uma) e só entrou quando as duas concordaram com confiança mínima ≥ 4. **Não vêm do material de origem.**
  - Medição: 110 questões de gabarito oficial conhecido foram misturadas às cegas. Cada resolvedor sozinho acertou ~82%; quando os dois concordam com confiança ≥ 4, **95%** (76 de 80). Ou seja, estimam-se ~5% erradas entre as 621.
  - Cada uma mostra, no comentário, o aviso "Gabarito sugerido por inteligência artificial… ainda em revisão".
  - Ficaram de fora: respostas discordantes ou INDETERMINADA (164), confiança < 4 (160), e 67 com alternativas perdidas na extração (não resolvidas).
- **390 continuam sem gabarito** e fora do curso (inclui as com alternativas perdidas e as sem comentário não resolvidas).
- Origem de todo gabarito não vindo de uma linha "Gabarito" do material: `content/sefaz-pe/derived-answers.json` (campo `origin`), para revisão.
- O hash do enunciado em `ai-answers.json` impede aplicar uma resposta a uma questão que mudou.
- Manifesto atual: **14.764 questões, 61.317 alternativas**; `content-import -dry-run` válido.

## Ambiente de estudo em janela única (módulo SEFAZ PE)

Em cursos com mais de 6 disciplinas (SEFAZ PE) a página do curso mostra:

- **Menu no topo:** seletor de *Disciplina*, seletor de *Aula* (com setas ‹ ›), seletor de *Seção*, link do Banco de questões e pílula de aulas concluídas.
- **Ordem das disciplinas:** a do último edital da SEFAZ PE (AFTE 2022): prova de 80 questões, Conhecimentos Específicos com peso 2. No ranking ponderado, Legislação Tributária (25×2) vem antes de Direito Tributário (20×2), Auditoria Fiscal (15×2), Contabilidade Pública e Direito Financeiro (10×2) e dos blocos de Conhecimentos Gerais (10×1), na ordem do edital. Legislação Tributária I/II ficam no topo do menu; blocos com mais de uma disciplina no curso seguem a ordem interna do edital. A ordem vale nas telas do curso e do Banco.
- **Abas Aula / Questões** logo abaixo, em barra fixa sob o cabeçalho. Só a aba ativa aparece.
- **Uma janela grande e centralizada** abaixo das abas (largura máxima de 1180 px), sem as 3 colunas laterais do desenho antigo. No celular o comportamento é o mesmo: seletor empilhado e uma janela por aba.
- O cabeçalho da janela tem o título e o botão de impressão. Arrastar, redimensionar e maximizar janelas não fazem mais parte da interface (o modo é o de aba única); o código de gestos continua guardado para outra frente.
- O conteúdo se adapta à largura da janela (container queries) e o texto da aula e das questões é **justificado**, com hifenização em português (`lang="pt-BR"`).
- Cursos com até 6 disciplinas (ACS) continuam como antes.

## Tabelas e ênfase do material

O conteúdo do curso usa Markdown com tabelas GFM (`| ... |`), negrito (`**`) e `<br>` dentro de célula. O leitor em `LessonMarkdown` e a impressão em `PrintableLesson` mostram a tabela como tabela (não como linhas soltas); `LessonMarkdown` continua sendo um renderizador pequeno, não um Markdown completo.

- **Tela:** a tabela fica num contêiner com rolagem horizontal; não estoura a janela.
- **Impressão:** bordas finas, cabeçalho repetido quando a tabela atravessa página, `break-inside:avoid` por linha e fonte de 7,4 pt.
- **Aula 00 de Português:** as 16 tabelas extraídas do PDF (dígrafos, sílabas, acentuação, acentos diferenciais, hífen e “por que”) foram restauradas a partir do original, mais os quadros de acento tônico/gráfico e o quadro-resumo; o corpo achatado foi substituído pela tabela. O negrito do PDF foi restaurado em 94 trechos e as cores de letras/termos em 559 trechos (ex.: “bai” em baixa, “Ch” em Chuva), inclusive dentro de palavras e aninhadas ao negrito. O leitor/impressão aceita `<span class="pdf-hl">`, `pdf-hl-red` e `<em>` (publicado no web `00197-tec`); itálico (extração) e limpeza formal ficam para a próxima etapa. A regra de questões e chaves não mudou.
- **Aula 01 de Português:** 7 tabelas de teoria restauradas (classificação dos substantivos com coletivos, biformes/uniformes, epicenos/sobrecomuns/comuns de dois gêneros, quadro de derivação, plurais alternativos, classificação dos adjetivos e pares de ordem), com 31 marcadores e 20.021 chaves preservados; nenhum objeto de questão mudou. Carga idempotente em 24/12/2026 (backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/9aa99895/antes-235357.dump`). Também foram restaurados 176 trechos em negrito e 428 marcações de cor (387 roxas e 41 vermelhas), com o intervalo literal `***` corrigido; falta itálico e limpeza formal da aula.
- **Aula 02 de Português:** 106 trechos em negrito e 209 marcações de cor restaurados; não há tabelas de grade na teoria. Quatro cruzamentos de negrito/span foram corrigidos; 45 marcadores e 20.021 chaves preservados, sem alteração de objetos de questão. Carga idempotente (backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/27ca678c/antes-011522.dump`). Faltam itálico e limpeza formal.
- **Aulas 03–14 de Português (bloco):** 61 tabelas (3 manuais na Aula 03 e 58 por alinhamento automático), 1.739 trechos em negrito e 6.188 marcações de cor, em uma única carga idempotente (backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/ed385d82/antes-023902.dump`). Preservados 356 marcadores e 20.021 chaves; 0 objetos de questão alterados. Faltam 4 tabelas teóricas (Aula 06 p. 36; Aula 08 p. 30 e 34; Aula 14 p. 50), itálico e limpeza formal.
- **Itálico em Português (15 aulas):** 273 trechos restaurados em uma carga idempotente, com 20.021 chaves, 489 marcadores e 85 tabelas preservados. Corrigido o cabeçalho da Aula 10, que estava quebrado por spans. Backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/a8fc03de/antes-040357.dump`. Faltam ênfase/cor dentro de tabelas e limpeza formal. O teste em Legislação I alinhou só 1 das 4 tabelas após a formalização e não foi publicado.
- **Aula 00 de Português (formalização):** a teoria teve a voz do autor removida (`Vamos`, `Vejamos/Veremos/Vimos`, vocativos, primeira pessoa do plural e `você` como fala do professor), mantendo 8 exemplos gramaticais com `você`/`eu`, 57 marcadores, 16 tabelas e 559 marcações de cor. 20.021 chaves e 0 objetos de questão preservados; carga idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/ddd22dc2/antes-044948.dump`. Faltam comentários das questões, ênfase/cor dentro de tabelas e as demais aulas.
- **Aulas 01 e 02 de Português (formalização):** voz do autor removida nas duas aulas, mantendo exemplos (Vem, vamos embora; que vamos vencer; Somos da mesma cidade; formas conjugadas), 31+45 marcadores, 7 tabelas, 428+209 cores e 58 itálicos. Carga única idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/d1e7a983/antes-053008.dump`. Faltam comentários das questões, ênfase/cor dentro de tabelas e as demais aulas.
- **Aulas 03 e 05 de Português (formalização):** voz do autor removida nas duas aulas; exemplos de conjugação e correlação preservados, 31+18 marcadores, 3+1 tabelas, 427+107 cores e 20+3 itálicos. Carga única idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/abc9c67f/antes-060815.dump`. A Aula 04, maior e com muitas formas conjugadas, ficou para lote próprio; faltam comentários de questões e ênfase/cor em tabelas.
- **Aulas 04 e 11 de Português (formalização):** voz do autor removida; Aula 04 com 61 marcadores/24 tabelas/607 cores/17 itálicos, Aula 11 com 12 marcadores/169 cores; exemplos de conjugação e citações preservados. Carga idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/b84aeb66/antes-065340.dump`; corrigido bug de “temos” em “levantemos”.
- **Aulas 06 e 07 de Português (DeepSeek):** 25/25 e 31/31 marcadores preservados; Aula 07 precisou de duas continuações. Carga idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/e1a20802/antes-080733.dump`. Aula 08 gerada e pronta; 09–14 travadas por verificação humana do DeepSeek, “Um momento…” no ChatGPT e falta de créditos no Qwen 4.0.
- **Português 15/15:** Aulas 08/09/10/12 formalizadas com 165 marcadores e 12 tabelas (carga idempotente, backup `82f2dba7/antes-094741.dump`); A13/A14 refeitas em blocos para contornar o limite do DeepSeek, A14 com 102 títulos/21 tabelas (backup `9b778716/antes-103107.dump`). A continuação da A14 que inventou referências foi descartada. Faltam comentários de questões e ênfase/cor dentro de tabelas.
- **Legislação Tributária I (tabelas):** 4/4 aulas com 15 tabelas restauradas dos PDFs (A00 1, A01 6, A02 1, A03 7), 28 marcadores preservados, 0 questões extras; títulos-célula removidos do menu. Backup `9fbadf0a/antes-112431.dump`. Faltam destaques coloridos e gráficos.
- **Ajuste dos quadros de pontuação (Aulas 08/14):** os quadros de vírgula das páginas 30/31 da Aula 08 e 49/50 da Aula 14 foram fundidos, o quadro de dois pontos da Aula 08 foi inserido e a duplicação de uma frase foi removida. 48 marcadores e 20.021 chaves preservados; 0 objetos de questão alterados. Carga idempotente com backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/e5a83d07/antes-031747.dump`. Ficam pendentes ênfase/cor dentro de tabelas, itálico e linguagem formal.
- **Limpeza formal — Legislação Tributária I:** as 4 aulas (36 questões) tiveram a linguagem pessoal removida na fonte e no manifesto (`Falaaaa, pessoal`, `Tudo tranquilo`, `Hoje vamos estudar`, `Olha que maravilha`, `Vamos...`, `Vejamos`, `você`, `nós/nossa/nosso`, primeira pessoa, vocativos, imperativos diretos e gírias). As 15 ocorrências técnicas de `pessoal` foram preservadas. As 20.021 questões do curso mantiveram chaves, alternativas e gabaritos; só uma explicação de questão foi ajustada (`nosso gabarito` → `o gabarito`). Legislação Tributária II é o próximo lote. Carga formal concluída em 24/12/2026 (backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/c04ed564/antes-222814.dump`; 20.021 questões, 0 arquivadas, 0 trocas de gabarito).
- **Limpeza formal — Legislação Tributária II (1º lote):** as 14 introduções foram formalizadas e removidos `Fala, galera`, `Tudo beleza`, `Olha que maravilha`, `Vamos nessa`, `Por hoje é só`, vocativos e chamadas ao fórum. O corpo e os comentários das questões ainda têm voz pessoal; 20.021 chaves e 22 marcadores de questão preservados, sem alteração de objetos de questão. Carga concluída em 24/12/2026 (backup `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/f94f41d9/antes-231426.dump`).
- **Limpeza formal — Legislação Tributária II (concluída):** teoria formalizada nas 14 aulas (A13 já era formal). Três cargas idempotentes: A00 (`ba02ff0f`, backup `antes-164005.dump`), A01/A03/A04/A06/A08/A09/A10/A12 (`4801c159`, backup `antes-170939.dump`) e A02/A05/A07/A11 (`145d5c29`, backup `antes-173536.dump`), todas em 25/12/2026. 20.021 chaves preservadas e 0 objetos de questão alterados. Faltam, na matéria, tabelas/detalhes do PDF, destaques coloridos/ênfase e comentários de questões.
- **Raciocínio Lógico Matemático:** 19 aulas com teoria formalizada, 5 tabelas restauradas dos PDFs (A03 p. 33, A06 p. 14, A12 p. 4 e p. 24), 1.211 negritos, 4.360 marcações de cor e 2 itálicos; 248 marcadores e 20.021 chaves preservados, 0 objetos de questão alterados. Backup `cfc6bbe8/antes-080436.dump`; API/Web sem mudança. Ficam pendentes comentários de questões, ênfase/cor dentro de tabelas e o quadro de sinais da A12 p. 64. As ferramentas usadas ficaram em `content/tools/sefaz_formalize.py` e `content/tools/sefaz_pdf_restore.py`.
- **Direito Tributário:** 17/17 aulas com teoria formalizada (A00–A15 via Claude, A16 via Gemini), 28 tabelas restauradas, 3.649 negritos, 23.672 marcações de cor e 105 itálicos; 280 marcadores e 20.021 chaves preservados, 0 objetos de questão alterados. Backup `e573806f/antes-110437.dump`; API/Web sem mudança. Ficam pendentes comentários de questões, ênfase/cor dentro de tabelas e os quadros da A15 p. 7/A16. O extrator agora recusa caixas de texto jurídico e confirma limite de palavra antes de trocar uma tabela.

## Saneamento do conteúdo (marca e professores do curso de origem)

O material de origem traz a marca e os professores do curso de onde veio, inclusive dentro de exemplos. Isso não vai para o aluno. `content/tools/sefaz_sanitize.py` roda ao final de `build-sefaz-pe-manifest.py` e é testado por `content/tools/test_sefaz_sanitize.py`.

- **Removido:** etiquetas de origem com nome de professor ("(Prof. X – Inédita)" vira "(Inédita)"), apresentações e biografias dos autores, despedidas e assinaturas, perfis de redes sociais, convites ao "fórum de dúvidas" e a marca em enunciados e rótulos de fonte.
- **Reescrito:** exemplos montados com a marca ("220 alunos do …" vira "220 alunos de um curso preparatório"), tabelas SQL (`ALUNO_ESTRATEGIA` vira `ALUNO_CURSO`), nomes de professores usados como dados de exemplo (trocados de forma consistente) e vocativos ("Da Rocha" vira "professor"). O exemplo de MD5 teve o hash recalculado.
- **Preservado:** citações de autores acadêmicos (Eliseu Martins, Di Pietro, Giacomoni etc.) e termos comuns ("estratégia global de auditoria").
- **Disciplinas renomeadas:** "Contabilidade Geral — Parte 1" e "— Parte 2" (antes traziam nomes de professores). O `-sync` identifica disciplina pelo título, então a renomeação em bancos já carregados é feita por `UPDATE` à parte, antes do `-sync`.
- **Conferência:** varredura do arquivo gerado sem nenhuma ocorrência de marca, equipe, perfis ou "fórum"; no banco, 0 ocorrências no curso SEFAZ PE.
- **Fora do escopo, mas visto:** um comentário do curso `acs-trindade-pe-2026` (já em produção) cita a marca.
- Limite: o texto continua escrito na voz de professor ("vamos", "nosso curso"). Foram removidas identificações, não o estilo.

## Carregamento por aula (curso grande)

O endpoint do curso devolvia tudo numa resposta só. Para o SEFAZ PE (14.764 questões) isso dava **44,5 MB e ~2 min** num teste local, com a API de produção limitada a 512 MB e 80 requisições simultâneas por instância.

- `GET /api/courses/{id}`: acima de `lazyCourseQuestionThreshold` (3.000 questões) devolve `lazy: true` com disciplinas e aulas (título, posição, conclusão, `question_count`, `answered_count`), sem teoria nem questões: **0,06 MB em < 1 s**. Nenhum curso anterior passa do limite; a resposta deles não muda.
- `GET /api/courses/{id}/lessons/{lessonId}`: uma aula completa (teoria, questões, alternativas e respostas já dadas), mesmo controle de acesso. A maior aula do curso (283 questões) tem 0,32 MB e abre em ~1,7 s.
- O site busca a aula ao abri-la, guarda em memória, mostra "Carregando a aula…" e, se falhar, "Tentar de novo".
- A proteção é do servidor: mesmo um site antigo recebe a resposta leve.
- Testes: 4 de integração novos (curso comum inalterado, índice lazy, aula isolada, acesso) e 1 do site (carga por aula, cache, falha e nova tentativa). Na cópia local do banco de produção 7 testes do Harrison falham, e falham igual na base (a cópia já contém o Harrison).
- Pendência conhecida: a página de matéria (`/materias/{id}`) carrega a disciplina inteira (a maior tem 2.846 questões); não foi tratada.

## Seleção de disciplina e aula em barra horizontal

O menu à esquerda ocupava ~22% da largura só para listar disciplinas e aulas. Agora é uma **barra no topo**: seletor de disciplina, seletor de aula com setas ‹ ›, seletor de seção e link do Banco; a pílula de aulas concluídas fica no fim da barra. A ordem das disciplinas segue o peso do último edital SEFAZ PE 2022 (ver acima). Abaixo dela, as abas Aula/Questões alternam uma única janela grande e centralizada; as duas janelas lado a lado foram retiradas.

- A chave de layout salva continua `v2`; o desenho de 3 janelas antigo fica só no histórico.
- Em tela estreita o seletor empilha; as abas Aula · Questões continuam valendo em qualquer largura.
- Removidos do curso grande: o selo "N tópicos mapeados 1:1 com o edital oficial" e a descrição sob o título. A descrição do curso virou "Teoria e banco de questões das 19 disciplinas do concurso de Auditor Fiscal da SEFAZ PE."

## Questões soltas na teoria → carrossel

Parte do material trazia questões coladas no meio da teoria das aulas (5.435 inícios detectados). `content/tools/sefaz_inline.py` as encontra e o gerador as transforma em questões do carrossel; só então saem do texto da aula.

- **Regra de ouro:** só sai da aula o que tem começo e fim explícitos. Começo = parágrafo que abre com a etiqueta da prova, como "(FGV/2022/TRT13)" ou "12. (FCC – TRT 9/2015)". Fim = "Gabarito: …", "Gabarito letra B." ou o veredito do comentário ("Questão incorreta."). Sem fim claro o bloco fica na aula, intacto.
- **Resultado:** +1.941 questões novas (16.705 no total); 2.895 blocos saíram da teoria (inclui as repetidas de questões que já estavam no carrossel da mesma aula); a teoria encolheu 12%.
- **Conferido:** 0 questões existentes mudaram; 0 questões novas com outra questão embutida; todas as novas têm alternativa correta; só 51 grupos repetidos entre aulas (774 já existiam antes).
- **Ensaio em cópia do banco:** `-sync` com 1.941 criadas, 0 arquivadas, 0 gabaritos trocados; segunda passada sem mudança; resposta de aluno preservada.
- **Ficaram na aula (2.536 inícios):** Direito Penal (486, só enunciado e alternativas, sem resposta), Direito Financeiro (443), Direito Administrativo (251), Direito Tributário (239) etc. São blocos sem marcador de fim. Para levá-los ao carrossel falta resolvê-los (IA) ou achar o fim de cada um à mão.
- Testes: `content/tools/test_sefaz_inline.py` (inclui o rodapé "51 No mesmo sentido, no STF…" que enganava a primeira versão).

## Marca-texto na aula

O aluno seleciona um trecho da aula e escolhe uma cor (amarelo, verde ou rosa) numa barra que aparece junto à seleção. Selecionar um trecho já marcado oferece "Remover"; marcar por cima substitui; "Limpar marcações" apaga todas as da aula.

- **Pintura sem mexer no texto:** usa a CSS Custom Highlight API do navegador. O HTML da aula não muda (conferido em Chromium: 390 parágrafos, mesmos caracteres e mesmo HTML antes e depois). Por isso o React nunca desfaz a marcação.
- **Onde fica guardado:** neste navegador (`localStorage`, chave `aprova:highlights:v1:<curso>:<usuário>:<aula>`), por aula. **Limite conhecido:** não passa do computador para o celular. Levar para a conta exige uma tabela no banco e um passo de migração.
- **Como reencontra a marca:** guarda o trecho, 32 caracteres de contexto antes e depois e a posição. Se o texto da aula mudar, procura o trecho e escolhe a ocorrência de contexto mais parecido; se o trecho sumiu, a marca some (não marca o lugar errado).
- **Escopo:** teoria da aula do ambiente de janela única (SEFAZ PE). Questões e comentários não têm marca-texto. Em navegadores sem a API (Firefox antigo) a barra aparece e a marca é guardada, mas não é pintada.
- **Testes:** `tests/carousel/highlights.test.mjs` (11 cenários) e verificação em Chromium real no computador e no celular.

## Aula em seções, com seletor no topo ("onde parei")

Cada aula é lida **uma seção por vez**. O mapa de seções fica num **seletor no topo**, ao lado de Aula e antes do Banco; o trilho lateral foi removido e o texto usa a largura toda. O objetivo continua: acabar com a rolagem longa e responder "onde parei?".

- **Seções:** seguem os títulos da aula (`sectionize` em `apps/web/src/lib/lesson-pages.ts`). Alvo de 1.500 caracteres, máximo de 2.600; longa é partida entre parágrafos ("… (cont.)"). Nunca corta parágrafo, lista ou tabela; título nunca fica sozinho no fim; o título repetido da aula sai. Determinístico: a mesma aula rende sempre as mesmas seções. Na Legislação Tributária o material veio de tabelas/diagramas: títulos de célula ("Sim", "Não", "Local", "Destinatário" etc.) não viram menu, o corpo deles fica no texto como rótulo em negrito, títulos repetidos são unidos e nomes ruins são corrigidos; em h5 só seções numeradas (2.1, 4.3 etc.) viram seção.
- **Seletor de seção:** lista suspensa no topo; ✓ marca a seção lida; o item atual fica selecionado. Em janela estreita o menu empilha; no celular a aula continua correndo como página. A navegação anterior/próxima e o "Concluir leitura" seguem no rodapé da aula; os "N de M" contam seções.
- **Lido × visitado:** "Próxima seção" marca a atual como lida; pular pelo seletor do topo não marca. Na última seção o botão vira "Concluir leitura ✓".
- **Onde parei:** guardado por aula neste navegador (`aprova:reading:v2:<curso>:<usuário>`: seção atual, total, lidas). Ao reabrir, a aula abre na seção com o aviso "Continuando de onde você parou… Voltar ao início"; o seletor de aulas mostra "· lidas 7/26".
- **Marca-texto por seção:** `aprova:highlights:v2:<curso>:<usuário>:<aula>:s<seção>`. As chaves `v1` (por página) não são lidas mais.
- **Mais altura para ler:** removida a linha de migalhas (repetia os seletores); "Restaurar janelas" foi para a barra de seleção; a janela cresce de `100vh − 290px` para `100vh − 245px`.
- **Medido em Chromium** (primeiras 25 seções de uma aula real): monitor 1500×900, área de leitura de 606 px, **mediana de 2,3 telas por seção** (maior 3,8); notebook 1366×768, 491 px, mediana 3,2. Antes das seções, as páginas de 6.000 caracteres davam média de 4,7 telas. Maximizar a janela da aula leva a mediana a 1,5, mas o texto passa de 1.200 px de largura (≈140 caracteres por linha).
- **Limite conhecido:** progresso e marcações ficam só no navegador. Levar para a conta exige tabela no banco e migração, com backup e GO.
- Testes: `tests/carousel/lesson-pages.test.mjs` (18 cenários) e `topic-study.test.mjs` (13 cenários, incluindo o seletor do topo e a ordem das disciplinas).

## Questões no meio do texto = cartões interativos

As questões que o material trazia coladas na teoria agora são **cartões interativos no lugar onde estavam**. O aluno escolhe uma alternativa e toca em "Ver gabarito e comentário"; só então o servidor devolve a resposta certa e o comentário (o navegador não recebe o gabarito antes). A resposta é gravada como a de qualquer questão do curso e conta para a conclusão automática da aula.

- **Marcador:** no texto da aula (`content_markdown`) cada questão vira uma linha `[[questao:<chave>]]` (a chave estável da questão, p. ex. `sefaz-pe:08:14:i:1:1`). O site (`LessonMarkdown` → `InlineQuestionCard`) troca o marcador pelo cartão; sem a questão, o marcador some e nunca aparece cru. A API passou a mandar a `key` de cada questão para esse encaixe (`studyQuestion.key`).
- **Sem repetição:** a questão que já aparece como cartão não é repetida na janela de questões (a janela mostra só as que estão apenas no banco da aula). O contador "N/M respondidas" e a conclusão automática somam todas. Aula sem questões fora do texto mostra "As questões desta aula estão no meio do texto, em cartões".
- **O que vira cartão** (`content/tools/sefaz_inline.py`): bloco com começo e fim claros ("Gabarito: …", "Gabarito letra B.", "Gabarito 🡪 C", veredito do comentário) **ou** bloco "limpo" (enunciado + alternativas a)…e) e mais nada até a próxima questão/título). Bloco com "Comentário:" mas sem fim explícito, bloco maior que 4.500 caracteres e Certo/Errado sem alternativas e sem fim **ficam como texto**, porque o que vem depois pode ser teoria. Questão repetida (mesmo enunciado já no curso) vira marcador para a questão que já existe.
- **Chaves nunca mudam:** a chave usa o índice do bloco na aula (`_ord = bloco+1`); classificar mais blocos não desloca nenhum índice. Conferido: as 16.705 questões anteriores seguem idênticas (enunciado, alternativas, gabarito e comentário).
- **Resposta por IA** (158 novas): as questões "limpas" sem gabarito foram resolvidas **duas vezes por agentes independentes** (uma na ordem original, outra com as alternativas embaralhadas e permutação oculta). Só valem quando as duas concordam e a confiança mínima é ≥ 4: 158 de 197 (80%); 94% de concordância bruta entre as duas resoluções; letras bem distribuídas (A 31, B 38, C 26, D 32, E 31). 11 discordaram, 25 concordaram com confiança baixa e 3 ficaram sem a segunda resolução: continuam como texto. Cada uma leva no comentário o aviso "Gabarito sugerido por inteligência artificial…" e consta em `content/sefaz-pe/derived-answers.json` (`origin: ia_dupla_resolucao`) e `ai-answers.json`. Total de gabaritos por IA no curso: 779.
- **Números:** 16.863 questões; 3.467 marcadores no texto (3.200 questões distintas); a teoria encolheu para 22,9 MiB. Ainda no texto (como parágrafos): blocos com "Comentário:" sem fim, grandes ou Certo/Errado sem alternativas, mais 46 sem alternativas legíveis.
- **Ensaio em cópia do banco de produção:** `-sync` com 158 criadas, 16.705 atualizadas, 0 arquivadas, 0 gabaritos trocados; segunda passada sem mudança.
- **Testes:** `tests/carousel/inline-questions.test.mjs` (9 cenários), cenário novo em `topic-study.test.mjs`, `highlights.test.mjs` (seleção dentro do cartão não marca), `content/tools/test_sefaz_inline.py` (bloco limpo, seta, marcador) e o teste da API que confere a `key` na resposta.

## Estado de estudo na conta, banco de questões e seções menores

**Guardado na conta** (migração `000039_study_state`, tabelas `user_lesson_reading` e `user_lesson_highlights`): a seção em que o aluno parou, as seções lidas e as marcações de texto passam a ser gravadas por aluno e aula, e valem em qualquer aparelho. O navegador continua guardando uma cópia (chaves `aprova:reading:v3:…` e `aprova:highlights:v3:…`) e funciona sem rede.
- API (`study_state.go`): `GET /api/courses/{id}/study-state`, `GET …/lessons/{id}/highlights`, `PUT …/lessons/{id}/reading`, `PUT …/lessons/{id}/highlights/{seção}`. Acesso igual ao da aula (curso publicado, módulo ativo, aula do curso); fora disso, 404. Validações: seção 0–9999, até 400 marcações por seção, texto marcado até 1.500 caracteres, corpo até 256 KB.
- Site: ao abrir o curso busca o "onde parei" (o que está na conta manda; o que só existe no navegador sobe uma vez). Mudanças sobem com pequeno atraso (700 ms). A posição da conta chega depois de a aula abrir e é aplicada se o aluno ainda não navegou (`LessonReader`).
- A chave do navegador subiu para `v3` porque as seções mudaram de tamanho. **Mudar o tamanho das seções de novo desloca a numeração e faz o "onde parei" e as marcações apontarem para outro trecho** (as marcações somem em vez de aparecer no lugar errado, pois a busca é pelo trecho marcado).

**Seções menores:** alvo de 1.500 e máximo de 2.600 caracteres por seção (cartão de questão pesa 1.000). Mediana de 35 seções por aula e ~2.300 caracteres por seção (≈1,5 tela no monitor).

**Banco de questões** (`/courses/<curso>/banco`, botão "Banco de questões" na barra da sala de estudo): todas as questões do curso, 10 por página, com filtros por disciplina, aula, banca, ano, situação (não respondidas, respondidas, que acertei, que errei) e busca no enunciado. Responde-se ali mesmo, com o cartão interativo (gabarito só ao confirmar).
- API (`question_bank.go`): `GET /api/courses/{id}/question-bank?subject=&lesson=&board=&year=&status=&q=&limit=&offset=` com `total`, `items` (com disciplina e aula) e `facets` (bancas e anos do curso). O gabarito e o comentário só vêm em questão que o aluno já respondeu.
- Uma questão respondida no banco conta para a aula; a conclusão automática é reavaliada na próxima vez que a sala de estudo abre.

**Questões recuperadas** (`build-sefaz-pe-manifest.py`): +1.119 questões que antes ficavam fora: 339 com as alternativas escritas na mesma linha do enunciado ("a) … b) … c) …", exige a, b e c em sequência) e 780 afirmações de Certo/Errado com gabarito "C"/"E" (só quando o enunciado não é de múltipla escolha: sem "assinale…", sem lista de itens I, II, III, sem ":" ou "?" no fim, até 900 caracteres). Ficam de fora, por não terem resposta confiável: 389 sem gabarito (a dupla resolução por IA não fechou), 97 com gabarito fora das alternativas e 120 de leitura duvidosa. Nenhuma questão existente mudou (enunciado, alternativas, gabarito e comentário idênticos).

## Questões que ainda estavam como texto: limites por IA, validados por regra

Depois dos cartões "limpos" (etapa 1, `sefaz_inline.py`), restavam **2.590 inícios de questão em texto puro**: 1.355 que a etapa 1 já via (comentário sem fim claro, parágrafos misturados) e 1.235 cujo rótulo de prova ela não reconhecia (CONTADOR, FUB, EBSERH, CNJ, "PREF. CIDADE", AL-MG…; o detector antigo exigia fronteira de palavra depois de "PREF."). A etapa 1 **não pode ser alterada** (as chaves publicadas dependem dela); por isso a etapa 2 (`sefaz_text_structure.py`) tem detecção própria e mais ampla (`start_of`), e as chaves novas são `sefaz-pe:<disc>:<aula>:t:<nº>:<índice original do parágrafo + 1>`.

- **A IA decide só os limites**: em que parágrafo termina o enunciado, onde ficam as alternativas (em parágrafos, na mesma linha, ou só a "a)" colada), onde o comentário começa e termina, e qual é o fim da questão. Ela nunca reescreve: o texto é copiado literalmente do original por `build_from_decision`, que recusa qualquer decisão que não passe nas regras (índices dentro do bloco, alternativas em sequência A.., comentário contíguo, sem título dentro da questão, comentário ≤ 8.000 caracteres, resposta entre as alternativas). Recusada = continua como texto.
- Decisões em `content/sefaz-pe/text-structure.json` (`id`, `hash` do 1º parágrafo, limites, `answer`, `answer_source` = texto|ia, `ia_ok`). Se o texto do 1º parágrafo mudar, a decisão é ignorada.
- **Resposta**: 1.839 vêm do próprio texto ("Gabarito:", "(Letra B)", "Questão correta/errada", tabela "72. B"). Quando o texto não traz, a IA resolve e **só vale com segunda resolução independente** (alternativas embaralhadas, sem ver a primeira) concordante e confiança ≥ 4: 215 de 275. As demais continuam como texto. O comentário dessas leva o aviso "Gabarito sugerido por inteligência artificial…".
- **Resultado**: +1.748 questões (19.730 no curso), +287 repetidas viraram marcador para a questão que já existia, 6.111 marcadores no texto. As 17.982 anteriores seguem idênticas (enunciado, alternativas, gabarito e comentário). Ficaram como texto o que a IA julgou não aproveitável (504 de 2.581 decisões): 153 dependem de tabela, figura ou texto ausente; 110 são citações de jurisprudência; 102 têm duas ou mais questões coladas; o resto é formato duvidoso.
- Ambiente: um workflow de agentes parou em 87 agentes e os lotes seguintes não rodaram; foram refeitos à parte. Conferir sempre se todos os lotes de saída existem e estão completos antes de fechar as decisões.

## Marcador de cores no celular

No toque o navegador abre o menu dele (Copiar | Selecionar tudo) logo acima da seleção; a barra de cores agora fica **44 px abaixo** do fim da seleção (longe do menu e das alças) e só sobe se não houver espaço. No computador continua 10 px acima. Teste: `highlights.test.mjs`; medido em Chromium com `pointer: coarse`.

## Impressão da aula (botão discreto, aula inteira, gabarito no fim)

Na barra da janela da aula, no canto superior direito (ao lado de maximizar), um botão de impressora
("Imprimir a aula inteira") monta a aula completa — título, TODAS as seções em sequência e as
questões que estão no meio do texto, numeradas e sem resposta — e abre o diálogo do navegador.

- **Gabarito comentado segregado:** no fim, em seção própria e em três colunas, "Gabarito comentado"
  com a resposta certa (letra + texto, ou Certo/Errado) e o comentário de cada questão, na ordem
  delas. A rota `POST /api/courses/{id}/lessons/{id}/answer-key` (só leitura, mesmo acesso da aula)
  entrega os gabaritos das questões citadas no texto; não registra tentativa nem mexe no progresso.
- **Compacta:** fonte 8,4 pt, linha 1,0, sem margem entre parágrafos, itens ou cartões; o respiro
  vertical fica só antes/depois de títulos e subtítulos. Margem esquerda de 20 mm para o fichário de
  dois furos (sem furar o texto), direita 10 mm, topo 8 mm, rodapé 12 mm. A aula de Português ficou
  em 43 páginas A4 com as tabelas restauradas (era 65).
- **Rodapé direito:** cada página leva, no canto direito do rodapé, o nome da seção (disciplina ·
  aula · título) e “Página N de M”. É gerado pelo próprio componente da impressão (`@bottom-center`
  com largura total e alinhamento à direita); o Chromium não aceita `@bottom-right`.
- **Linhas quebradas:** na impressão, junta parágrafos seguidos de uma só palavra (exemplos de
  sílaba, listas) em uma linha com “·” e junta frases que terminam em preposição com o parágrafo
  seguinte, sem engolir alternativas (`a)`, `A)`, `I.`) nem rótulos (`Comentários:`, `Gabarito:`).
  `text-wrap: pretty` evita a última palavra sozinha no fim do parágrafo. Varredura das 321 aulas:
  3.370 frases/quadros quebrados juntados, 1.238 listas de uma palavra juntadas, 0 quebras de
  frase remanescentes; 46 enunciados antes de alternativas ficaram separados de propósito. Rótulos com
  dois-pontos (Comentários:, Gabarito:, etc.) são colados ao texto seguinte; exemplos e palavras
  isoladas de conteúdo (Jiló, Jeca, Oxítonas…) continuam como estão. A tela continua igual.
- **Na tela** o botão só pede o gabarito ao clicar; a aula continua em seções, sem peso extra. O
  papel usa a aula inteira.

## Revisão de gabaritos e carga de 24/12/2026

- **Questões de Direito:** 787 resolvidas às cegas; 203 tinham conflito entre o comentário e o gabarito;
  17 com divergência de alta confiança foram adjudicadas por mais duas resoluções cegas. Resultado:
  **4 gabaritos corrigidos** (`key-overrides.json`, cada um com o motivo) e **3 questões retiradas** —
  duas anuladas pela banca e uma com duas questões coladas (`sefaz-pe:19:17:1:1:1`).
- **286 questões que estavam fora** foram recuperadas por `question-fixes.json` (enunciado/alternativas/
  gabarito conferidos contra o texto; aparece o aviso quando a resposta vem de IA).
- **Carga final:** 20.018 questões; 307 criadas (286 recuperadas + 21 de texto que fecharam), 19 arquivadas
  (14 da correção de blocos da etapa 1, 2 de texto re-chaveadas e 3 retiradas acima), **4 gabaritos
  trocados**. Nenhuma questão arquivada tinha tentativa de aluno. Nenhuma questão existente mudou a
  quantidade de alternativas. A carga entra com `--aceito-arquivadas 19 --aceito-troca-gabarito 4`.
## Pareamento de listas: correção das 41 listas (segunda carga, 24/12/2026)

O pareamento agora é: cada lista usa o **primeiro GABARITO depois dela**; se não houver depois, o
último antes. Antes era pela ordem das listas, e um GABARITO de outra seção que aparecia antes
deslocava a resposta da lista inteira.

- **51 gabaritos corrigidos** em questões existentes (mesma chave e mesma quantidade de alternativas;
  uma delas, `sefaz-pe:19:05:2:32:3`, também teve o enunciado separado da questão seguinte). Só 4
  discordâncias sem defeito apareceram nas duas revisões cegas; as 4 foram conferidas no GABARITO
  original e mantidas.
- **4 questões novas e limpas** entraram (confirmadas por duas resoluções cegas).
- **29 questões novas de lista foram recusadas** porque o enunciado de origem engoliu a questão
  seguinte, repetiu as alternativas ou depende de imagem/tabela que não vem no texto. A regra só vale
  para chave nova; questão antiga não é arquivada em massa.
- **1 questão retirada**: `sefaz-pe:19:05:2:24:2`, que tinha duas questões coladas e alternativas da
  questão seguinte; sem tentativa de aluno.
- **0 alternativas mudaram de quantidade**; 0 perda de progresso. Carga:
  `--aceito-arquivadas 1 --aceito-troca-gabarito 51`.
- Testes: `test_sefaz_parse.py` (pareamento depois/antes, GABARITO compartilhado, filtro de questão
  nova e linha de base) e `test_sefaz_overrides.py`.


