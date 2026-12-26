# Fidelidade das aulas SEFAZ PE aos PDFs originais

Objetivo: cada aula do curso precisa ensinar o mesmo que a aula original em PDF — com as
**tabelas**, os **exemplos**, os **destaques** (negrito, itálico, quadros de atenção) e o texto
correto —, sem perder as chaves, as alternativas, os gabaritos ou o progresso dos alunos.

## Diagnóstico (por que a versão atual parece "sem tabela" e "sem exemplo")

- Os PDFs originais ficam em `/mnt/ssd/download ssd/SEFAZ PE - Auditor Fiscal - Estrategia - PDFs`,
  uma pasta por disciplina e uma subpasta por aula.
- `content/sefaz-pe/source/*.md` foi gerado por uma extração de PDF que **achatou tabelas** e
  perdeu **ênfase**. Exemplo real da Aula 00 de Português: a tabela de dígrafos virou o texto
  corrido "Dígrafo Exempl o / CH Chá SC Nascer..."; a tabela de vogais nasais virou
  "AM ou AN Campo, canto...". O conteúdo está lá, mas não se apresenta como tabela.
- Alguns títulos de célula de tabela viraram `###` (por exemplo "Sim", "Não", "Local",
  "Destinatário"). Eles poluíam o menu de seções da Legislação Tributária; a correção de menu já
  trata Legislação, mas o corpo ainda tem esse material achatado.
- `LessonMarkdown` (`apps/web/src/components/lesson-markdown.tsx`) só entende títulos, listas,
  citação, negrito (`**`) e marcador de questão. **Não renderiza tabela, itálico, sublinhado nem
  quadro de destaque.** Mesmo que a fonte seja corrigida, a tela/impressão precisa da tabela
  renderizada.
- As questões que o PDF trazia no meio da teoria já são cartões interativos e vão para o banco;
  isso é intencional. A comparação de fidelidade precisa ignorar os enunciados/comentários que já
  estão nos cartões e cobrar o **texto teórico** que ficou de fora, incluindo exemplos dentro de
  tabelas e quadros.
- A extração também deixou erros de grafia/recorte (por exemplo "Exempl o", quebras de palavra no
  meio, linhas de tabela fora de ordem). Esses erros precisam ser corrigidos no lote.
- A fonte continua com voz de professor ("falaaaa pessoal", "Vamos lá", "você", "eu acho",
  "nosso curso"). A limpeza formal é uma frente paralela, já pedida, e entra no mesmo lote.

## Como vamos corrigir

### Frente 1 — infraestrutura (uma vez, serve para todas as matérias)

1. **Renderização de tabela** no `LessonMarkdown` e no `PrintableLesson`: tabela Markdown (GFM),
   com rolagem horizontal na tela, bordas/cabeçalho no papel, sem quebrar a paginação. Também
   suportar **itálico**, **destaque colorido de letras/termos** (`<span class="pdf-hl">` e
   `pdf-hl-red`) e **`<br>`** dentro de célula, que as tabelas e os quadros exigem.
2. **Extração**: script com `pdfplumber` para tabelas e `pymupdf` para estilos (negrito/itálico/cor)
   por aula. Filtrar tabelas de paginação/rodapé; juntar tabelas que continuam de uma página para
   outra; normalizar `Exempl o` e spans quebrados.
3. **Confronto**: para cada aula, relatório do que o PDF tem e o Markdown não tem — tabelas,
   parágrafos/exemplos (excluindo os cartões), palavras em negrito e títulos. Também um relatório
   do que está no Markdown e não está no PDF (para pegar erro de extração).
4. **Conversão de tabela**: inserir a tabela real no ponto em que o texto achatado está hoje,
   removendo a versão achatada. O conteúdo textual não pode ser perdido.
5. **Emphasis**: aplicar negrito, itálico e cor (letras/termos) conforme o PDF, sem transformar
   todo o texto em negrito. Quadros de atenção/dica viram `>` (já renderizado) ou um bloco equivalente.
   A cor do PDF também marca letras dentro da palavra (ex.: `bai` em “baixa”, `Ch` em “Chuva”);
   isso precisa ser preservado, não só o caixa-alta.

### Frente 2 — conteúdo, matéria por matéria

Para cada aula:

1. Rodar o confronto e listar tabelas/exemplos/destaques/erros.
2. Corrigir a fonte em `content/sefaz-pe/source/<disciplina>.md` **sem mudar as chaves** nem a
   ordem das questões; o texto pode mudar, o identificador não.
3. Regenerar o manifesto com `content/tools/build-sefaz-pe-manifest.py`.
4. Rodar validações: nenhuma questão nova/arquivada/trocada sem justificativa; contagem de
   alternativas igual; nenhuma key reutilizada.
5. Ensaio `content-import -sync -dry-run`; se passar, backup lógico, carga e segunda passada para
   confirmar idempotência.
6. Testar leitor (tela) e impressão; conferir a aula no Chromium.
7. Registrar no relatório da matéria o que foi restaurado e o que sobrou.

### Frente 3 — linguagem formal (frente anterior)

Varredura por saudações/despedidas, `pessoal`/`galera`/`gente`, `vamos lá`, `hoje vamos`,
`olha que maravilha`, `você`, `eu acho`, `nosso curso`, gírias e exemplos pessoais. Onde for
narrativa, reescrever em terceira pessoa; onde for frase técnica, preservar o conteúdo. Isso
pode ir no mesmo lote de cada matéria, depois da restauração de estrutura, para não misturar
mudanças de forma com mudanças de conteúdo.

**Primeiro lote formal — Legislação Tributária I (4 aulas, 36 questões, ~268 mil caracteres):**
removidos os trechos citados pelo proprietário (`Falaaaa, pessoal! Tudo tranquilo?`,
`Vamos lá...Hoje vamos estudar`, `Olha que maravilha`, `Vamos com tudo`, `Falaaaaa, galera!
Prontos para mais uma batalha?`), os `Vamos`/`Vejamos`, a primeira pessoa singular/plural, os
vocativos, os imperativos diretos, `nossa/nosso`, símbolos de bullet quebrados e gírias
(`migué`, `linguiça`, `bebe...`, `B.O.`, `Caramba`, etc.). As 15 ocorrências de `pessoal` que
restaram são técnicas (responsabilidade/intimação/vista pessoal) e ficaram. A fonte e o manifesto
foram limpos; as 36 questões mantiveram chaves, alternativas e gabaritos, com apenas uma
explicação ajustada (`Esse é nosso gabarito` → `Esse é o gabarito`). Comentários da fonte que
não estavam no manifesto também foram formalizados.

**Segundo lote formal — Legislação Tributária II (14 aulas, ~765 mil caracteres):** as 14
introduções foram substituídas por textos formais e foram removidos fechamentos e interjeições
conversacionais (`Fala, galera!`, `Tudo beleza`, `Olha que maravilha`, `Vamos nessa`,
`Por hoje é só`, `Pessoal`/`Galera`, `Contem comigo no fórum` etc.). O corpo da aula ainda
contém voz pessoal (`você`, `Vamos`, `nossa/nosso`) e os comentários das questões ainda não
foram formalizados; esse é o próximo lote. Foram preservados 20.021 chaves, 20.021 questões
(sem nenhuma alteração de objeto), 22 marcadores no conteúdo e alternativas/gabaritos.
- Publicação do 1º lote formal da II: carga concluída com backup
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/f94f41d9/antes-231426.dump`
  (39.595.210 bytes; sha256 `4c9d73e01079…`). Foram 321 aulas e 20.021 questões atualizadas,
  0 criadas, 0 arquivadas e 0 trocas de gabarito; a segunda passada não mudou nada.
- Decisão: não aplicar substituição cega de `você`/`Vamos` no corpo da II. O teste em cópia
  mostrou que diálogos e exemplos ficariam artificiais; o corpo será reescrito por contexto,
  aula a aula, preservando citações e exemplos. O mesmo vale para os comentários das questões.
- Ainda no corpo da II: 134 `você`, 80 `Vamos`, 41 `nossa` e 26 `nosso` (parte são nomes de
  empresas em exemplos), além de 13 `pessoal` técnicos e diálogos de questões. O próximo lote
  formal da II deve começar por esse corpo.
- Publicação do lote formal: carga concluída com backup
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/c04ed564/antes-222814.dump`
  (39.603.233 bytes; sha256 `d83a2b61db5a…`). Foram 321 aulas e 20.021 questões atualizadas,
  0 criadas, 0 arquivadas e 0 trocas de gabarito; a segunda passada não mudou nada. Web segue
  `aprova-web-00197-tec`.

## Ordem de ataque

- **Piloto:** Português — Aula 00 (comparar com o PDF, restaurar tabelas/exemplos, aplicar
  destaque e corrigir erros). É a aula apontada pelo proprietário e a que tem mais tabelas
  didáticas visíveis. **Feito:** 16 tabelas + quadros, renderização de tabela na tela/impressão,
  correção de erros de extração, 94 trechos em negrito do PDF, 559 trechos com letras/termos
  coloridos e manifest preservando as 20.021 questões. **Falta:** itálico e limpeza formal.
- **Fechar Português:** as 15 aulas.
- **Frente formal:** começou em Legislação Tributária I (4 aulas); segue Legislação Tributária II
  e depois as demais matérias, em paralelo à restauração de tabelas/ênfase.
- **Depois, por peso do último edital SEFAZ PE (AFTE 2022):**
  1. Legislação Tributária I e II
  2. Direito Tributário
  3. Auditoria Fiscal
  4. Contabilidade Pública e Direito Financeiro
  5. Blocos de Conhecimentos Gerais, na ordem do edital: Português (já), RLM/Estatística,
     Constitucional, Administrativo, Empresarial/Penal/Civil, Contabilidade Geral e de Custos,
     Tecnologia da Informação, Economia e Finanças Públicas.
- **Não se restringir a Legislação:** a varredura de tabelas/destaques/exemplos vale para as 19
  disciplinas; Legislação só foi a primeira porque o menu de seções dela estava visivelmente
  quebrado.

## Cuidado com o gerador (chaves das questões em texto)

As questões extraídas do texto têm chave derivada do índice do parágrafo (`...:t:1:<n>`).
Quando uma edição de teoria insere ou remove parágrafos antes da questão, o índice muda e o
gerador antigo perdia as decisões (na Aula 00, 33 questões). Neste lote o manifesto foi editado
**junto com a fonte**, preservando todos os objetos de questão e chaves; o gerador ganhou uma
trava que **recusa gravar** se alguma chave existente sumir (`SEFAZ_PERMITIR_PERDA_DE_CHAVE=1`
só para retirada autorizada). Antes de rodar o gerador para o próximo lote, é preciso casar as
decisões de `text-structure.json` com os novos parágrafos (hash + conteúdo do enunciado) e manter
o campo de chave original. Um teste de remapeamento das 33 decisões da Aula 00 recuperou as
chaves, mas deixou uma ocorrência duplicada sem marcador (o bloco “ELETROBRAS / ELETROSUL”); o
lote publicado usa o manifesto correto, com os marcadores originais. Próximo item de
infraestrutura: preservar também os marcadores de duplicatas. Até lá, editar fonte e manifesto
juntos e não rodar o gerador sem conferir.

## Critérios de aceite por lote

- [ ] Tabelas do PDF presentes como tabelas de verdade (não texto achatado), com cabeçalho e
      linhas corretas; nenhuma linha de tabela vira título de seção.
- [ ] Exemplos que estavam em tabela/quadro aparecem; nenhum exemplo do PDF foi omitido sem
      justificativa.
- [ ] Negrito/itálico/quadros de destaque restaurados nos pontos do PDF.
- [ ] Erros de extração/recorte corrigidos.
- [ ] Nenhuma questão arquivada, nenhuma troca de gabarito, nenhuma alternativa alterada; chaves
      preservadas.
- [ ] `-sync -dry-run` sem arquivar/trocar gabarito; segunda passada sem mudança.
- [ ] Testes de leitor/impressão verdes; conferência visual no Chromium.
- [ ] Registro de progresso no fim deste arquivo.

## Lote 1 — Português, Aula 00 (publicado em 24/12/2026)

- 16 tabelas do PDF restauradas (dígrafos, classificação de sílabas, acentuação, acentos
  diferenciais, hífen, “por que”), mais os quadros de acento tônico/gráfico e o quadro-resumo.
- Tabela GFM renderizada na tela e no papel; a aula em PDF passou a 43 páginas, com 16 tabelas.
- Questões preservadas: 20.021 questões, 20.021 chaves; 0 criadas, 0 arquivadas, 0 trocas de
  gabarito, 0 alternativas reordenadas; 321 aulas e 20.021 questões regravadas sem mudança de
  chave (dry-run e idempotência verdes).
- Backup da carga: `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/85dbdab6/antes-200623.dump` (39.356.393 bytes; sha256 `346932d003db…`).
- Publicação da cor/letras: web `aprova-web-00197-tec` em 100% (renderização de `<span class="pdf-hl">`,
  `pdf-hl-red`, `<em>` e CSS de impressão preservando as cores); carga colorida concluída com backup
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/f2e940b4/antes-213810.dump`
  (39.439.513 bytes; sha256 `4a7cbffa6753…`). A carga terminou com 321 aulas e 20.021 questões
  atualizadas, 0 criadas, 0 arquivadas e 0 trocas de gabarito; a segunda passada não mudou nada.
- Testes: leitor 20 cenários, impressão 12, seções 18, tópicos 13; Chromium real confirmou
  16 tabelas no papel e rolagem/estrutura na tela. O renderizador real da Aula 00 foi exercitado
  com o conteúdo final: 559 `<span>` coloridos, 0 marcações literais e nenhum cruzamento de tags.
- Negrito: 94 trechos do PDF restaurados (88 do primeiro passe + 5 exemplos com maiúsculas
  internas + a legenda “dígrafos para consoantes”); ficaram de fora os trechos com linguagem
  pessoal que serão reescritos. Questões não foram alteradas.
- Cor/letras: 559 trechos coloridos em 130 blocos da Aula 00 (541 no destaque principal e 18 no
  vermelho), incluindo letras dentro de palavras (ex.: `bai` em “baixa”, `Ch` em “Chuva”, `ss` em
  “Assar”). O renderizador e a impressão agora preservam cor e itálico aninhados.
- Erro de extração corrigido: “Os dígrafos para consoantes são os seguintes:” estava colado na
  linha anterior; virou parágrafo próprio, com a expressão destacada como no PDF.
- Pendente: itálico (extração/aplicação), limpeza formal e o remapeamento completo do gerador
  (incluindo marcadores de duplicatas).

## Lote 2 — Português, Aula 01 (tabelas, publicado em 24/12/2026)

- 7 tabelas de teoria restauradas: classificação dos substantivos (com a linha de coletivos),
  biformes/uniformes, epicenos/sobrecomuns/comuns de dois gêneros, quadro de derivação, plurais
  alternativos, classificação dos adjetivos e pares de ordem da expressão nominal.
- Tabelas que continuavam de uma página para outra foram fundidas; “homem-bomba, pombo- correio”
  virou “pombo-correio” e “Cirurgião: — cirurgiões — cirurgiães” foi normalizado. O texto ao
  redor foi preservado.
- Preservados 31 marcadores, 42 questões da aula, 20.021 chaves e 0 alterações de objeto de
  questão. Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga: 321 aulas e 20.021 questões atualizadas, 0 criadas, 0 arquivadas, 0 trocas de gabarito;
  ensaio e idempotência verdes. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-24/9aa99895/antes-235357.dump`
  (39.684.041 bytes; sha256 `a943d53bd659…`). Web segue `00197-tec`; API, `00172-yem`.
- O levantamento de ênfase registrado neste lote foi executado no Lote 3; restam itálico e
  limpeza formal, além das tabelas das Aulas 02–14.
## Lote 3 — Português, Aula 01 (ênfase e cores, publicado em 24/12/2026)

- 176 trechos do PDF restaurados em **negrito**.
- 428 marcações de cor (387 no destaque principal e 41 no vermelho), inclusive letras dentro de
  palavras e marcações aninhadas ao negrito; 428 `<span>` abertos e 428 fechados.
- Corrigido o intervalo literal `***` em “Construção do muro = ***múrica...” e aplicado o
  negrito/itálico/vermelho do PDF; nenhum parágrafo ficou com `**` ímpar.
- 7 tabelas, 31 marcadores e 20.021 chaves preservados; 0 alterações em objetos de questão.
  Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga idempotente: 321 aulas e 20.021 questões atualizadas, 0 criadas, 0 arquivadas, 0 trocas
  de gabarito. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/1ed818f6/antes-003435.dump`
  (39.634.434 bytes; sha256 `4fd3398dd428…`). Web segue `00197-tec`; API, `00172-yem`.
- Pendente: itálico (102 candidatos únicos na Aula 01, além da Aula 00) e limpeza formal; tabelas
  das Aulas 02–14.

## Lote 4 — Português, Aula 02 (ênfase e cores, publicado em 24/12/2026)

- A Aula 02 não tem tabelas de grade na teoria; as caixas/diagramas de uma coluna não são tabelas
  e permanecem como texto.
- Restaurados 106 trechos em negrito e 209 marcações de cor, com quatro cruzamentos de `**`
  dentro de `<span>` corrigidos.
- Preservados 45 marcadores e 20.021 chaves; 0 alterações em objetos de questão. Testes: leitor
  20 cenários, impressão 12, tópicos 13.
- Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/27ca678c/antes-011522.dump`
  (39.774.682 bytes; sha256 `fca8950aae4f…`). Web segue `00197-tec`; API, `00172-yem`.

## Lote 5 — Português, Aulas 03–14 (tabelas, ênfase e cores em bloco, publicado em 25/12/2026)

- 61 tabelas no total (3 da Aula 03 restauradas à mão e 58 inseridas automaticamente nas Aulas
  04–14), 1.739 trechos em negrito e 6.188 marcações de cor.
- As tabelas foram localizadas por alinhamento automático (primeira/última célula + cobertura
  das células) e as ênfase/cores por extração em bloco dos PDFs. Todos os 356 marcadores das
  Aulas 03–14 e as 20.021 chaves foram preservados; 0 alterações em objetos de questão.
- Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga única idempotente: 321 aulas e 20.021 questões atualizadas, 0 criadas, 0 arquivadas,
  0 trocas de gabarito. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/ed385d82/antes-023902.dump`
  (39.748.722 bytes; sha256 `73dc9c2dc626…`). Web segue `00197-tec`; API, `00172-yem`.
- Pendente neste bloco: 4 tabelas teóricas não localizadas automaticamente — Aula 06, p. 36
  (quadro de voz ativa/passiva), Aula 08, p. 30 (quadro-resumo da vírgula) e p. 34 (uso dos dois
  pontos), e Aula 14, p. 50 (quadro de vírgula). As outras 10 tabelas não localizadas são de
  sumário ou de questões. Também faltam itálico e limpeza formal.

## Lote 6 — Português, quadros de pontuação das Aulas 08 e 14 (publicado em 25/12/2026)

- Aula 08: fundidos os quadros de vírgula das páginas 30/31 e inserido o quadro de dois pontos
  da página 34 (um único quadro de 3 colunas para vírgula e um de 2 colunas para dois pontos).
- Aula 14: fundidos os quadros de vírgula das páginas 49/50.
- A duplicação de “Utilizado para introduzir apostos…” foi removida; 48 marcadores, 20.021 chaves
  e 0 objetos de questão preservados. O diagrama de voz passiva da Aula 06 permanece como
  diagrama textual, não como tabela.
- Carga idempotente: 321 aulas/20.021 questões; 0 arquivadas, 0 trocas de gabarito. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/e5a83d07/antes-031747.dump`
  (39.867.191 bytes; sha256 `add433faa2af…`). Web `00197-tec`; API `00172-yem`.
- Pendente: ênfase/cor dentro das células das tabelas restauradas (a extração em bloco ignora
  tabelas), itálico e limpeza formal.

## Lote 7 — Português, itálico das 15 aulas (publicado em 25/12/2026)

- Restaurados 273 trechos em itálico do PDF nas 15 aulas.
- Corrigido o reconhecimento do cabeçalho da Aula 10, que estava quebrado por spans de cor na
  fonte (o parser antigo não separava a aula).
- Preservados 20.021 chaves, 489 marcadores e 85 tabelas; 0 objetos de questão alterados. Testes:
  leitor 20 cenários, impressão 12, tópicos 13.
- Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/a8fc03de/antes-040357.dump`
  (39.872.193 bytes; sha256 `760228cf6808…`). Web `00197-tec`; API `00172-yem`.
- Pendente em Português: ênfase/cor dentro das células das tabelas e limpeza formal.

### Teste em Legislação Tributária I (não publicado)

O PDF tem 4 tabelas nas 4 aulas, mas o texto já formalizado só alinhou 1 delas. Não publiquei a
extração automática porque ela perderia 3 tabelas e não cobriria os destaques do texto reescrito.
As próximas matérias exigem extração por contexto ou reextração que preserve a formalização.

## Lote 8 — Português, Aula 00 (formalização da teoria, publicado em 25/12/2026)

- Removida da teoria a voz do autor: “Vamos”, “Vejamos/Veremos/Vimos”, vocativos, primeira
  pessoa do plural e “você” usado como fala do professor.
- Os exemplos gramaticais que usam “você” ou “eu” foram preservados (por exemplo, “Por que você
  é grosseiro?” e “Onde você mora?”), assim como “Nós usamos”, “Estamos a cerca” e “Chegaremos”.
- Preservados 20.021 chaves, 0 objetos de questão alterados, 57 marcadores, 16 tabelas e 559
  marcações de cor. Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/ddd22dc2/antes-044948.dump`
  (39.917.063 bytes; sha256 `4d1751012204…`). Web `00197-tec`; API `00172-yem`.
- Pendente: comentários das questões da Aula 00, ênfase/cor dentro de tabelas e formalização das
  demais aulas de Português.

## Lote 9 — Português, Aulas 01 e 02 (formalização da teoria, publicado em 25/12/2026)

- Removida a voz conversacional do autor nas duas aulas: `Vamos`, `Vejamos/Veremos/Vimos`,
  vocativos, `você` de fala do professor e formas de primeira pessoa do plural em trechos do
  autor. Expressões como “Muito gramatiquês junto?!”, “Não se desespere!” e `ok` foram
  eliminadas.
- Exemplos gramaticais foram preservados: “Vem, vamos embora…”, “que vamos vencer”, “Somos da
  mesma cidade”, “Nós usamos” e as formas conjugadas.
- Preservados 20.021 chaves, 0 objetos de questão alterados, 31+45 marcadores, 7 tabelas,
  428+209 marcações de cor e 58 itálicos. Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga única idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/d1e7a983/antes-053008.dump`
  (39.969.918 bytes; sha256 `fbca927131ab…`). Web `00197-tec`; API `00172-yem`.
- Pendente: comentários das questões, ênfase/cor dentro de tabelas e formalização das demais
  aulas.

## Lote 10 — Português, Aulas 03 e 05 (formalização da teoria, publicado em 25/12/2026)

- Aula 03: removida a voz do autor (`Vamos/Vejamos/Vimos`, `você` de fala do professor,
  primeira pessoa, “Muito melhor, não acha?!”, “Não vou listar a galáxia”, “ok”, “Não entendeu?”,
  “regrinhas”, “muito carinho e atenção”). Exemplos com “Já temos aliados” e “Vamos pôr o
  menino” preservados.
- Aula 05: removida a voz direta e as expressões “Calma”, “Fique ligado”, “Se você não conseguiu,
  parabéns!”, “não se preocupem”, “leiam-nas”, “Desafio: tente aí você”. Exemplos de correlação
  verbal e conjugação preservados.
- Preservados 20.021 chaves, 0 objetos de questão alterados, 31+18 marcadores, 3+1 tabelas,
  427+107 marcações de cor e 20+3 itálicos. Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Carga única idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/abc9c67f/antes-060815.dump`
  (40.002.857 bytes; sha256 `548348a20858…`). Web `00197-tec`; API `00172-yem`.
- A Aula 04 ficou pendente por ser a maior (84 mil caracteres) e conter muitas formas conjugadas
  que são exemplos. Faltam também comentários das questões e ênfase/cor dentro de tabelas.

## Lote 11 — Português, Aulas 04 e 11 (formalização da teoria, publicado em 25/12/2026)

- Aula 04: voz do autor removida (incluindo “Fala”, “Vamos/Vejamos/Veremos/Vimos”, “você”
  dirigido ao leitor, primeira pessoa e “Fique atento”); exemplos de conjugação e citações
  preservados. 61 marcadores, 24 tabelas, 607 marcações de cor e 17 itálicos.
- Aula 11: removida a apresentação pessoal (“Fala, meus jovens! Aqui é o professor Luiz
  Felipe…”), “Vamos com tudo”, “Fiquem calmos”, “Calma” e “Fique atento”; 12 marcadores e
  169 marcações de cor preservados.
- Preservados 20.021 chaves, 0 objetos de questão alterados. Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/b84aeb66/antes-065340.dump`
  (40.022.259 bytes; sha256 `9d0eadecc9a9…`).
- Corrigido no ensaio um bug de substituição de “temos” dentro de “levantemos”; a versão final
  mantém as tabelas de conjugação corretas.

## Lote 12 — Português, Aulas 06 e 07 (formalização via DeepSeek, publicada em 25/12/2026)

- Aulas reescritas pelo DeepSeek com remoção da voz do autor; Aula 06 com 25/25 marcadores e
  1 tabela; Aula 07 com 31/31 marcadores. A Aula 07 precisou de duas continuações (“Continue”)
  no DeepSeek porque a primeira resposta parou em 25.835 caracteres.
- Preservados 20.021 chaves, 0 objetos de questão alterados e os exemplos/citações. Testes:
  leitor 20 cenários, impressão 12, tópicos 13.
- Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/e1a20802/antes-080733.dump`
  (40.047.601 bytes; sha256 `27e34297a97a…`).
- A Aula 08 foi gerada pelo DeepSeek e está pronta (48/48 marcadores), aguardando aplicação.
  As Aulas 09–14 ficaram pendentes porque o DeepSeek passou a exigir verificação humana; o
  ChatGPT está em “Um momento…” e o Qwen 4.0 está sem créditos semanais.

## Lote 13 — Português, Aulas 08, 09, 10 e 12 (DeepSeek, publicado em 25/12/2026)

- Aulas formalizadas com marcadores/tabelas preservados: A08 48 marcadores e 6 tabelas;
  A09 55 e 4; A10 34 e 0; A12 28 e 2. Total de 165 marcadores no lote.
- Preservados 20.021 chaves, 0 objetos de questão alterados; testes de leitor, impressão e
  tópicos passando. Carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/82f2dba7/antes-094741.dump`
  (40.067.531 bytes; sha256 `6df54ce02b1c…`).

## Lote 14 — Português, Aulas 13 e 14 (DeepSeek em blocos, publicado em 25/12/2026)

- As respostas únicas foram truncadas no limite de saída; as duas aulas foram refeitas em blocos
  (A13 em 2, A14 em 3), cortando em títulos de seção. A13 fechou com 115.773 caracteres,
  13 marcadores, 32 títulos e 0 tabelas; A14 com 127.552 caracteres, 0 marcadores (a original não
  tem nenhum), 102 títulos e 21 tabelas. Finais comparados com as originais.
- Uma continuação da A14 acrescentou referências bibliográficas ausentes na original e foi
  descartada; a versão em blocos não contém essas referências.
- 0 objetos de questão alterados; carga idempotente; backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/9b778716/antes-103107.dump`
  (40.125.450 bytes; sha256 `471a677e4459…`).

## Marco — Português

As 15 aulas de Português (00–14) estão com a teoria formalizada e carregadas. Permanecem, na
frente da disciplina, comentários de questões e ênfase/cor dentro de tabelas.

## Lote 15 — Legislação Tributária I (tabelas restauradas dos PDFs via DeepSeek, 25/12/2026)

- As 4 aulas receberam 15 tabelas reais do PDF: A00 1, A01 6, A02 1, A03 7. Os 28 marcadores
  foram preservados e não entraram questões/GABARITO extras.
- Títulos que eram, na verdade, células de tabela (`AI`, `AA`, `Mercadorias`, `Irregular` etc.)
  deixaram de aparecer como seções de menu; a A01 caiu de 39 para 28 títulos por essa correção.
- 0 objetos de questão alterados; testes de leitor, impressão e tópicos passando; carga
  idempotente. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-25/9fbadf0a/antes-112431.dump`
  (40.107.870 bytes; sha256 `6fdd6063f70a…`).
- Este lote restaurou tabelas; **destaques coloridos/ênfase e gráficos** seguem pendentes.


## Lote 16 — Legislação Tributária II (teoria formalizada, 25/12/2026)

- Teoria formalizada nas 14 aulas; a A13 já era curta e formal. Três cargas idempotentes:
  A00 (PR #84, `ba02ff0f`, backup `antes-164005.dump`), A01/A03/A04/A06/A08/A09/A10/A12
  (PR #85, `4801c159`, backup `antes-170939.dump`) e A02/A05/A07/A11 (PR #86,
  `145d5c29`, backup `antes-173536.dump`).
- A02/A05/A07/A11 saíram do DeepSeek com DeepThink; a A00 veio de Kimi + local.
  20.021 chaves preservadas, 0 objetos de questão alterados, testes de leitor/impressão/
  tópicos passando.
- Faltam na matéria: tabelas/detalhes do PDF, destaques coloridos/ênfase e comentários de
  questões. A Aula 06 de Direito Civil (PR #88) e o lote de Contabilidade de Custos (PR #89)
  foram formalizados depois, em lotes próprios.

## Lote 17 — Raciocínio Lógico Matemático (teoria, tabelas e ênfase, 26/12/2026)

- As 19 aulas tiveram a teoria formalizada (voz do autor, `você`, `Vamos`, `Veja`, primeira
  pessoa e gírias), mantendo exemplos, números, títulos, listas e os 248 marcadores;
  20.021 chaves e 0 objetos de questão preservados.
- 5 tabelas restauradas dos PDFs: A03 p. 33, A06 p. 14, A12 p. 4 e A12 p. 24 (duas tabelas
  lado a lado, agora sequenciais). O quadro de sinais da A12 p. 64 ficou em texto: o grupo de
  células não cobre todo o texto ao redor e a validação de perda de conteúdo recusou a
  substituição.
- 1.211 negritos, 4.360 marcações `<span>` e 2 itálicos restaurados. Ficam pendentes
  comentários de questões, ênfase/cor dentro de tabelas e o quadro p. 64.
- Fonte sincronizada pelos trechos de teoria; os comentários das questões da fonte continuam
  com a redação original. Carga idempotente em 26/12/2026: 321 aulas e 20.021 questões
  regravadas, 0 criadas, 0 arquivadas, 0 trocas de gabarito e 0 alternativas reordenadas.
  Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-26/cfc6bbe8/antes-080436.dump`
  (40.210.264 bytes; sha256 `11420bb95e58…`). API/Web seguem `00172-yem`/`00197-tec`; o
  importador foi reconstruído (build de US$ 0 pela franquia).
- Testes: leitor 20 cenários, impressão 12, tópicos 13.
- Novas ferramentas reutilizáveis: `content/tools/sefaz_formalize.py` (formalização com
  validação de estrutura e sincronização da fonte) e `content/tools/sefaz_pdf_restore.py`
  (tabelas, negrito, cor e itálico por aula, com recusa de perda de texto).


## Lote 18 — Direito Tributário (tabelas, teoria e ênfase, 26/12/2026)

- As 17 aulas tiveram a teoria formalizada (A00–A15 via Claude; A16 Simples Nacional via Gemini,
  após o limite do Claude). Foram preservados 280 marcadores e 20.021 chaves; 0 objetos de
  questão alterados. A limpeza final removeu `Veja-se`, `Vejamos`, `grifo nosso`, `nosso texto
  constitucional`, `Vamos imaginar`, `aqui` e outras marcas de exposição; restaram apenas termos
  técnicos (`pessoal`, `fala`), citações legais e três ocorrências de `você` em citações
  externas.
- 28 tabelas restauradas dos PDFs (A00 8, A01 2, A04 10, A06 4, A07 1, A11 1, A12 1, A13 1).
  O extrator passou a recusar caixas de texto jurídico confundidas com tabelas e a exigir limite
  de palavra nas células; o quadro A15 p. 7 e as tabelas detectadas na A16 ficaram sem
  substituição para não perder texto. A extração de tabelas não perdeu tokens de teoria.
- 3.649 negritos, 23.672 marcações `<span>` e 105 itálicos restaurados. Ficam pendentes
  comentários de questões, ênfase/cor/negrito dentro de tabelas e os quadros não restaurados.
- Carga idempotente em 26/12/2026: 321 aulas e 20.021 questões regravadas, 0 criadas,
  0 arquivadas, 0 trocas de gabarito e 0 alternativas reordenadas. Backup:
  `gs://aprova-33-db-backups-681658596417/publicar/2026-12-26/e573806f/antes-110437.dump`
  (40.248.805 bytes; sha256 `1acb30824d6d…`). API/Web seguem `00172-yem`/`00197-tec`.
- Testes: leitor 20 cenários, impressão 12, tópicos 13.


## Progresso

| Ordem | Matéria | Estado |
|---:|---|---|
| — | Português — Aula 00 (piloto) | tabelas, negrito, cores e itálico restaurados; teoria com voz do autor formalizada (exemplos preservados); faltam comentários de questões, ênfase/cor dentro de tabelas e formalização das demais aulas |
| — | Português — Aula 01 | 7 tabelas, 176 negritos, 428 cores e 58 itálicos restaurados; teoria com voz do autor formalizada; faltam comentários de questões, ênfase/cor dentro de tabelas e formalização das demais aulas |
| — | Português — Aula 02 | 106 negritos e 209 cores restaurados; sem tabelas de grade; teoria com voz do autor formalizada; faltam comentários de questões, ênfase/cor dentro de tabelas e formalização das demais aulas |
| 1 | Legislação Tributária I | 4 aulas com teoria formalizada e 15 tabelas restauradas dos PDFs; faltam destaques coloridos/ênfase/gráficos e comentários de questões |
| 1 | Legislação Tributária II | teoria formalizada nas 14 aulas e carregada; faltam tabelas/detalhes do PDF, destaques coloridos/ênfase e comentários de questões |
| 2 | Direito Tributário | 17 aulas com teoria formalizada, 28 tabelas, 3.649 negritos, 23.672 cores e 105 itálicos; faltam comentários de questões, ênfase/cor dentro de tabelas e alguns quadros (A15 p. 7 e A16) |
| 3 | Auditoria Fiscal | pendente |
| 4 | Contabilidade Pública | pendente |
| 4 | Direito Financeiro | pendente |
| 5 | Português — Aulas 00–14 | teoria formalizada nas 15 aulas e carregada; 61 tabelas, 1.739 negritos, 6.188 cores e itálico restaurados; faltam comentários de questões e ênfase/cor dentro de tabelas |
| 5 | Raciocínio Lógico Matemático | 19 aulas com teoria formalizada, 5 tabelas, 1.211 negritos, 4.360 cores e 2 itálicos; faltam comentários de questões, 1 quadro de sinais e ênfase/cor dentro de tabelas |
| 5 | Estatística | pendente |
| 5 | Direito Constitucional | pendente |
| 5 | Direito Administrativo | pendente |
| 5 | Direito Empresarial | pendente |
| 5 | Direito Penal | pendente |
| 5 | Direito Civil | A06 formalizada via Gemini (PR #88); 12 aulas sem teoria (conteúdo nas questões); faltam tabelas/detalhes, destaques e comentários |
| 5 | Contabilidade Geral — Parte 1 | pendente |
| 5 | Contabilidade Geral — Parte 2 | pendente |
| 5 | Contabilidade de Custos | 7 aulas formalizadas via Gemini e carregadas (PR #89); faltam tabelas/destaques e comentários |
| 5 | Tecnologia da Informação | pendente |
| 5 | Economia e Finanças Públicas | pendente |
