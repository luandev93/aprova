# APROVA — Handoff de autoria: Guarda Civil Municipal (Trindade/PE 2026)

Este documento é o ponto de partida para quem for escrever as questões deste
módulo. Leia também `docs/content-authoring-handoff.md` (regras gerais do
projeto — política aditiva, formato schema v3, travas de qualidade, os dois
vícios já conhecidos) e `docs/content-import.md` (schema exato do manifesto).
Este arquivo só cobre o que é específico do cargo Guarda Civil Municipal.

Branch de trabalho: `content/guarda-civil-municipal-trindade-2026` (criada a
partir de `claude/aprova-app-structure-build-sjjy5p`, que tem todas as
ferramentas e travas já em vigor — `rebalance-answer-key.mjs`,
`audit-answer-key-balance.mjs` etc.).

Currículo estruturado: `content/guarda-civil-municipal-trindade-pe-2026-curriculum.json`
(mesmo formato dos outros 7 cursos — leia primeiro, é o mapa de tudo).

Migration do módulo já criada e testada localmente:
`apps/api/db/migrations/000020_guarda_civil_municipal_module.up.sql` /
`.down.sql`.

---

## 1. O cargo, em uma frase

Guarda Civil Municipal de Trindade/PE — Nível Médio e Técnico, 30h semanais,
R$ 3.242,00, 17 vagas (15 AC + 2 PCD). Requisitos: Ensino Médio completo,
CNH no mínimo categorias "A" e "B", Curso de Formação de Guarda Civil
Municipal (200h, matriz SENASP) concluído com aproveitamento.

A prova objetiva é a **única etapa que interessa a este módulo do APROVA**.
O cargo também tem TAF, avaliação psicológica, exames de saúde, investigação
social e curso de formação — nada disso vira questão de simulado; são
etapas físicas/documentais fora do escopo de um banco de questões.

## 2. Estrutura da prova (Anexo II, seções II.F e II.I do edital)

| Disciplina | Questões | Peso usado no APROVA |
|---|---:|---:|
| Língua Portuguesa | 10 | 20% |
| Informática | 10 | 20% |
| Conhecimentos Profissionais — Guarda Civil Municipal | 15 | 30% |
| Legislação Complementar | 15 | 30% |
| **Total** | **50** | **100%** |

50 questões, 5 alternativas cada, só uma correta — mesmo formato dos outros
6 cursos. O peso 20/20/30/30 é proporcional à quantidade de questões, igual
à convenção já usada em ACS/ACE/Técnico de Enfermagem — **não** é a
pontuação por questão do edital (que é 2,0/1,4/2,7/1,7 e resultaria em
20/14/40,5/25,5); ver a nota completa em `weight_note` no arquivo de
currículo antes de mudar isso.

## 3. Língua Portuguesa e Informática: reaproveitar, não reescrever

Os 9 tópicos de Língua Portuguesa e os 15 de Informática deste cargo batem
**1:1** com conteúdo já existente e testado em `content/staging/`:

- Língua Portuguesa: `content/staging/portugues-01-acentuacao-grafica.json`
  até `portugues-09-pontuacao.json`. **Não** usar `portugues-10` a
  `portugues-14` (regência nominal/verbal, significação de palavras, tipos e
  gêneros textuais, uso de pronomes) — esses tópicos são exclusivos do
  edital de Magistério (seção II.A), fora do programa deste cargo.
- Informática: `content/staging/informatica-01-aplicativos-edicao-texto.json`
  até `informatica-15-virus-malware.json`, os 15 arquivos inteiros.

Reaproveitar aqui significa: seu gerador de manifesto para este curso lê
esses arquivos existentes exatamente como o `build-acs-manifest.mjs` (ou
similar) já faz para o ACS, sem reescrever enunciado nem alternativa. Isso
poupa ~24 tópicos de redação nova e mantém as duas disciplinas gerais
consistentes entre cursos.

## 4. Conhecimentos Profissionais e Legislação Complementar: 100% inéditas

Estas duas disciplinas (30 questões) são específicas deste cargo e não têm
nada reaproveitável dos outros 6 cursos — nenhum deles cobre segurança
pública, guarda municipal ou o recorte penal abaixo. Escrever do zero,
seguindo o padrão de qualidade da seção 6 de `docs/content-authoring-handoff.md`
(enunciado com comando de prova, distratores plausíveis, situação-problema
sempre que o tópico permitir, explicação que desmonta a pegadinha).

### 4.1. Disciplina "Conhecimentos Profissionais — Guarda Civil Municipal" (15 questões)

O edital pede a **lei inteira** em cada item abaixo (não um recorte de
artigos) — copie os links, são a fonte oficial:

a. Lei nº 8.072/1990 — Lei dos Crimes Hediondos —
   <https://www.planalto.gov.br/ccivil_03/leis/l8072.htm>
b. Lei nº 10.826/2003 — registro, posse e comercialização de armas de fogo e
   munição; Sistema Nacional de Armas (Sinarm) —
   <https://www.planalto.gov.br/ccivil_03/leis/2003/l10.826.htm>
c. Lei nº 11.343/2006 — Lei de Drogas —
   <https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/lei/l11343.htm>
d. Lei nº 13.022/2014 — Estatuto Geral das Guardas Municipais —
   <https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l13022.htm>
e. Lei nº 13.675/2018 — Sistema Único de Segurança Pública (SUSP) —
   <https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13675.htm>
f. Lei nº 13.869/2019 — Lei do Abuso de Autoridade —
   <https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13869.htm>

Distribuição sugerida entre as 6 leis (~2-3 questões cada, priorizando a
Lei 13.022/2014, que é o Estatuto do próprio cargo — coloque mais peso
nela) — ajuste livremente, não é regra rígida do edital, só bom senso
editorial.

### 4.2. Disciplina "Legislação Complementar" (15 questões)

Aqui o edital **restringe explicitamente o recorte** de duas das cinco leis
— respeitar isso é obrigatório, não opcional:

a. Lei nº 7.716/1989 — Crimes resultantes de preconceito de raça ou de cor —
   lei inteira. <https://www.planalto.gov.br/ccivil_03/leis/l7716.htm>
b. **Lei nº 8.069/1990 (ECA) — SOMENTE o Título VII: "Dos Crimes e Das
   Infrações Administrativas".** Não escrever questão sobre nenhuma outra
   parte do ECA (direitos da criança, medidas de proteção, conselho
   tutelar etc.) — está fora do programa deste cargo, mesmo sendo um tema
   comum em outros editais do projeto (ver seção 5 abaixo).
   <https://www.planalto.gov.br/ccivil_03/leis/l8069.htm>
c. Lei nº 9.455/1997 — Lei de Tortura — lei inteira.
   <https://www.planalto.gov.br/ccivil_03/leis/l9455.htm>
d. Lei nº 11.340/2006 — Lei Maria da Penha — lei inteira.
   <https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/lei/l11340.htm>
e. **Decreto-Lei nº 2.848/1940 (Código Penal) — SOMENTE os títulos listados
   abaixo**, nenhum outro:
   Da Imputabilidade Penal · Da Periclitação da Vida e da Saúde · Das Lesões
   Corporais · Das Medidas de Segurança · Do Crime · Dos Crimes Contra a
   Administração Pública · Dos Crimes Contra a Dignidade Sexual · Dos
   Crimes Contra a Fé Pública · Dos Crimes Contra a Honra · Dos Crimes
   Contra a Liberdade Individual · Dos Crimes Contra a Paz Pública · Dos
   Crimes Contra a Propriedade Imaterial · Dos Crimes Contra a Vida · Dos
   Crimes Contra o Estado Democrático de Direito · Dos Crimes Contra o
   Patrimônio · Dos Crimes Contra o Sentimento Religioso e Contra o
   Respeito aos Mortos.
   <https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm>

O Código Penal sozinho cobre 16 títulos — distribua as questões dele com
critério (não dá pra fazer 1 questão por título em 15 questões faltando
espaço pras outras 4 leis; sugestão: ~7-8 questões de Código Penal, o
resto dividido entre as outras 4).

## 5. Cuidado com contaminação cruzada de outros cursos

Nenhum dos 7 cursos já existentes tem disciplina de direito penal, processo
penal, armas, drogas ou guardas municipais — então não há risco de reuso
indevido nessas duas disciplinas específicas. O risco é o oposto: **não
importar para cá** raciocínio de ECA genérico (proteção/direitos da
criança) que porventura já exista em algum banco de questões de outro
cargo — aqui o recorte é estritamente penal/infracional (Título VII).

## 6. Duas armadilhas já conhecidas neste projeto — evite desde o nascimento

Documentadas em detalhe em `docs/content-authoring-handoff.md`, seções 8 e
15 (com números reais, inclusive um incidente que já derrubou o gabarito de
produção uma vez). Resumo do que importa para quem escreve questão nova:

1. **Vício de posição do gabarito**: se você escrever, por hábito, a
   alternativa correta sempre na letra A (ou sempre a primeira que vier à
   cabeça), o gabarito final fica viesado — um aluno atento percebe o
   padrão e passa a "chutar A" com taxa de acerto anormal. **Distribua a
   posição da resposta certa deliberadamente enquanto escreve** (varie A,
   B, C, D, E de forma consciente a cada questão), em vez de depender do
   `rebalance-answer-key.mjs` para corrigir depois. O curso
   `professor-ensino-infantil` fez exatamente isso e não precisou de
   nenhuma correção posterior — é o padrão a seguir.
2. **Vício de comprimento da alternativa**: não escreva a alternativa
   correta sistematicamente mais longa/detalhada que as erradas — isso
   também vaza a resposta sem o aluno saber o conteúdo. Alternativas
   erradas plausíveis (ver seção 6 de `content-authoring-handoff.md`) já
   evitam isso na prática, porque um distrator bem escrito tem o mesmo
   tamanho de uma alternativa certa bem escrita.

Antes de considerar o módulo pronto para importar, rode (a partir da raiz
do repo):

```bash
node content/tools/audit-answer-key-balance.mjs
```

O curso `guarda-civil-municipal-trindade-pe-2026` só entra no relatório
depois que o manifesto `content/guarda-civil-municipal-trindade-pe-2026-v3.json`
existir (o script varre `content/*-trindade-pe-2026-v3.json`). Tem que sair
`PASS`, sem sequência de mesma letra maior que 3, antes de cogitar importar
para qualquer banco — local ou produção.

## 7. Onde as coisas vão, formato, e o que falta

- Conteúdo novo (Conhecimentos Profissionais + Legislação Complementar):
  `content/module-source/guarda-civil-municipal/` (crie o diretório) —
  mesma lógica de "cópia congelada" que ACE, Farmacêutico e Técnico de
  Enfermagem já usam, já que este também é um módulo adicionado depois do
  currículo original.
- O manifesto final vai em
  `content/guarda-civil-municipal-trindade-pe-2026-v3.json`, schema v3
  (ver `docs/content-import.md` para o formato exato — `course.module_slug`
  deve ser `"guarda-civil-municipal"`, batendo com a migration 000020).
- **Ainda faltam, e não são trabalho desta etapa de redação**: o gerador de
  manifesto (`content/tools/build-guarda-civil-municipal-manifest.mjs`,
  seguindo o padrão de `build-added-module-manifests.mjs`), o CI de
  validação (`.github/workflows/validate-guarda-civil-municipal.yml`, no
  padrão de `validate-professor-ensino-infantil.yml`), e a decisão de
  quando/como isso é importado ao banco. Escreva o conteúdo primeiro; quem
  revisar decide o resto depois — é o que o usuário do projeto pediu
  explicitamente ("depois eu volto aqui pra vc fazer revisão").
- Nenhuma questão deste módulo toca banco de produção enquanto não houver
  importação explícita e autorizada — mesma regra de sempre.

## 8. Revisão editorial de 2026-09-18 — concluída

O banco (1.300 questões, 35 arquivos, todas as 4 disciplinas) foi escrito e
marcado `VALIDADO`/`EM_REVISAO_EDITORIAL`. Revisão feita nesta data:

- **Schema/JSON**: 35/35 arquivos válidos.
- **Escopo legal**: sem violações. ECA restrito ao Título VII (com nota
  própria no conteúdo explicando o recorte), Código Penal sem menção aos
  títulos fora dos 16 já delimitados na seção 6.
- **Viés de posição do gabarito**: perfeito desde a redação original — 20%
  exatos por letra (A-E) em todas as disciplinas, sem sequências longas.
- **Viés de tamanho da alternativa** (a segunda armadilha da seção 6):
  encontrado em nível crítico — a alternativa correta era a mais longa das
  5 em 89% das questões de Informática e Conhecimentos Profissionais, 72%
  em Legislação Complementar, 48% em Português (esperado ao acaso: ~20%).
  **Corrigido** (commit `d5ba15d` nesta branch): alternativas incorretas
  curtas foram reescritas com detalhe comparável à correta, sem tocar
  gabarito/posição/enunciado. Resultado final: 22% no total (298/1.300),
  dentro da faixa de acaso em todas as disciplinas.

**Achado não corrigido, registrar para quem gerar o manifesto:** o banco é
fortemente "templatizado" — cada tópico tem só ~10-12 questões-base
distintas, repetidas várias vezes (até 7x) com o enunciado reformulado
("Em um simulado...", "Considerando o edital...") mas as 5 alternativas
byte-idênticas entre as repetições. Isso não é um bug de exibição nem afeta
o aluno vendo uma aula isolada, mas **um simulado que sorteie várias
repetições do mesmo template vai parecer repetitivo** para quem já viu uma
delas. Antes de gerar o manifesto v3, vale decidir: (a) aceitar como está
(banco ainda tem variedade suficiente pra um simulado de 10-15 questões
por disciplina), (b) deduplicar mantendo só 1-2 variações por template, ou
(c) pedir mais variação real de enunciado/contexto por template. Não é
bloqueante, é uma decisão de produto. A decisão acabou sendo (a) por ora —
ver seção 9.

## 9. Manifesto v3 gerado e testado localmente — 2026-09-18

Com a revisão editorial concluída, gerei o manifesto e testei o import
completo, só contra Postgres local (nenhuma escrita em produção):

- Adicionada a entrada `guarda-civil-municipal` em
  `content/tools/build-added-module-manifests.mjs` (mesmo padrão genérico já
  usado por ACE/Farmacêutico/Técnico de Enfermagem — lê `staging_file` de
  cada tópico do currículo, valida disciplina/tópico/schema de questão, e
  monta o manifesto). Rodado com `node content/tools/build-added-module-manifests.mjs`.
- Saída: `content/guarda-civil-municipal-trindade-pe-2026-v3.json` — 4
  disciplinas, 35 aulas, 1.300 questões, 6.500 alternativas.
- `node content/tools/audit-answer-key-balance.mjs` (auditor oficial,
  descobre o manifesto automaticamente): `status: PASS`, 0 falhas. 20%
  exatos por letra e `max_streak` ≤2 nas 4 disciplinas; `length_ratio`
  (pista de vício de tamanho, só gera aviso, nunca bloqueia) entre 0.84 e
  1.22 — bem abaixo do limiar de aviso (1.3).
- `content-import -dry-run` e depois import real, ambos contra
  `postgresql://aprova:aprova@localhost:5432/aprova` (banco de teste local,
  recriado do zero com as 20 migrations, incluindo a `000020` deste módulo):
  `Import complete: 1 course, 4 subject(s), 35 lesson(s), 1300 question(s),
  6500 option(s)`.
- Pesos por disciplina (zeram no import, como documentado em
  `docs/content-authoring-handoff.md` seção 10.2 — "rode depois de cada
  import") aplicados manualmente e conferidos: Língua Portuguesa 20%,
  Informática 20%, Conhecimentos Profissionais — Guarda Civil Municipal
  30%, Legislação Complementar 30%. A mesma query precisa rodar de novo
  depois do import em produção — ver bloco SQL a adicionar à lista da
  seção 10.2 daquele documento:
  ```sql
  UPDATE subjects s SET exam_weight_percent=w.p, updated_at=now() FROM (VALUES
   ('Língua Portuguesa',20.00),('Informática',20.00),('Conhecimentos Profissionais — Guarda Civil Municipal',30.00),('Legislação Complementar',30.00)) AS w(t,p)
  WHERE s.title=w.t AND s.course_id=(SELECT id FROM courses WHERE slug='guarda-civil-municipal-trindade-pe-2026');
  ```
- Conferido direto no Postgres local (não só no relatório do importador):
  1.300 questões, 6.500 `question_options`, distribuição de gabarito por
  posição exatamente 20% em cada disciplina — bate com o manifesto.

**O que NÃO foi feito, de propósito:** nenhuma importação em produção.
Este é um curso novo (sem histórico de aluno para perder), mas a
importação em produção continua exigindo autorização explícita, como
qualquer escrita em produção neste projeto. `is_published` do curso
segue como o importador deixou (falso/padrão) — publicar é decisão
separada de quem revisar o resultado final.
