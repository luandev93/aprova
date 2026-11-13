# Agente de Trânsito — Trindade/PE 2026

Preparatório APROVA para o Edital 001/2026, organizado pelo Instituto Igeduc. A matriz segue o item 3 e o Anexo II do edital atualizado em 04/11/2026. [Página do concurso](https://igeduc.selecao.net.br/informacoes/188/).

## Matriz da prova

| Disciplina | Questões | Pontos por acerto | Total |
| --- | ---: | ---: | ---: |
| Língua Portuguesa | 10 | 2,0 | 20 |
| Informática | 10 | 1,4 | 14 |
| Conhecimentos Profissionais (CTB) | 15 | 2,7 | 40,5 |
| Resoluções do CONTRAN | 15 | 1,7 | 25,5 |

A objetiva tem 50 questões de cinco alternativas. O simulado completo usa 10/10/15/15 e exige 50 pontos e pelo menos um acerto em cada disciplina.

## O que está nesta branch

| Artefato | Caminho | Conteúdo |
| --- | --- | --- |
| Manifesto importável | `manifest/agente-transito-trindade-pe-2026.json` | schema v3, 1.010 questões, 88 aulas, 4 disciplinas |
| Bancos por disciplina | `bancos/` | Português (200), Informática (140), CTB (415), CONTRAN (255) |
| Aulas | `aulas/` | uma aula por tópico/lote, com o carrossel de IDs |
| Vínculos | `vinculos/aulas-carrossel.json` | aula → IDs das questões |
| Briefs | `briefs/` | texto legal oficial que sustenta cada lote |
| Fontes | `referencias/fontes/` | CTB em 341 artigos e as nove resoluções em texto do DOU |
| Simulados | `simulados/` | quatro cadernos completos e gabaritos |
| Validação | `validacao/` | contagens, revisão cega, vínculos, fontes e ensaio de importação |
| Ferramentas | `ferramentas/` | seleção, validação, manifesto, simulados e correção |

## Reaproveitamento

- **Português.** 170 questões já incorporadas do Auxiliar Administrativo (sete tópicos) e 27 do mesmo acervo (14 de interpretação e 13 de crase), mais 3 autorais. Total: 200. IDs originais preservados.
- **Informática.** 137 questões do acervo do Auxiliar (15 tópicos) e 3 autorais. Total: 140.
- **CTB.** 415 questões autorais, em 37 lotes, cobrindo os 341 artigos e o Anexo I.
- **CONTRAN.** 255 questões autorais, em 27 lotes, cobrindo as nove resoluções.

Cada questão tem cinco alternativas, uma única correta, comentário com dispositivo e justificativa dos distratores. As questões reaproveitadas mantêm enunciado, gabarito, comentário e ID de origem; as autorais passaram por revisão cega e embaralhamento reproduzível do gabarito.

## Aulas e carrosséis

São 88 aulas breves: 9 de Português, 15 de Informática, 37 de CTB e 27 de CONTRAN. Cada aula declara os pontos ensinados e o carrossel correspondente. A conferência nos dois sentidos está em `validacao/vinculos.json`:

- toda questão do carrossel pertence ao tópico da aula;
- todo ponto ensinado tem questão com aderência;
- nenhum ID aparece em duas aulas.

## Como importar

Pré-requisito: módulo `agente-transito` criado pela migration `apps/api/db/migrations/000036_agente_transito_module.up.sql`.

```bash
go run ./apps/api/cmd/content-import \
  -file content/agente-transito-trindade-2026/manifest/agente-transito-trindade-pe-2026.json
```

O manifesto nasce com `is_published: false`. A publicação é uma etapa separada, feita no admin.

## Simulados

`simulados/simulado-01.json` a `simulado-04.json`, com gabaritos em `simulados/gabaritos/`. A correção usa `ferramentas/corrigir_simulado.py` e aplica os pesos 2,0 / 1,4 / 2,7 / 1,7, o mínimo de 50 pontos e a exigência de um acerto por disciplina.

## Fontes

- [Edital 001/2026 atualizado em 04/11/2026](https://anexos-r2.selecao.net.br/uploads/797/concursos/188/anexos/1d9cbe5c-0f35-4021-855a-fd7f0789463e.pdf).
- [CTB — Lei 9.503/1997, texto atualizado da Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/lei/1997/lei-9503-23-setembro-1997-372348-normaatualizada-pl.pdf), conferido até a Lei 15.428/2026.
- Nove resoluções do CONTRAN, texto do DOU; links, publicação e vigência em `validacao/fontes-oficiais.md`.
- Corpus Igeduc de 238 questões preservado em `referencias/` como calibração; não conta como banco aprovado.

## Estado editorial

O demonstrativo completo está em [DEMONSTRATIVO_QUESTOES.md](DEMONSTRATIVO_QUESTOES.md). O ensaio de importação em PostgreSQL isolado está em `validacao/ensaio-importacao.md`. Nenhuma publicação em produção foi feita nesta branch.
