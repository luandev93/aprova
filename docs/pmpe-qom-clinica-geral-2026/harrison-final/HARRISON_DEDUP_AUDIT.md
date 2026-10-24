# Harrison 20e — auditoria de duplicidade textual

Branch: `content/pmpe-harrison-section-i-complete`

## Resultado do cruzamento automatizado

- Questões indexadas nos lotes ativos Harrison: **1.281**.
- IDs de origem únicos: **1.281**.
- IDs duplicados entre lotes ativos: **0** após correção do conflito `VII-115`.
- Questões comparadas no conteúdo de staging PMPE já versionado no repositório: **344**.
- Correspondências exatas de enunciado normalizado: **0**.
- Correspondências exatas de enunciado + alternativas normalizados: **0**.

Arquivos comparados: `iaupe-2018-hp.json`, `ibfc-2023.json`, `incremental-061.json` a `incremental-065.json`, `pmgo-2022.json` e `pmrn-2022.json`.

Método: normalização de caixa, acentos, pontuação e espaços; hash FNV-1a de 32 bits sobre o enunciado e sobre enunciado + alternativas. Não houve candidatos por hash, portanto não foi necessário confirmar correspondências individuais por texto.

## Correção aplicada

`VII-115` aparecia em `BATCH_008_REBUILD_SECTION_VII.json` e em `BATCH_020_MODERNIZE_SECTION_VII_PART2.json`. Como a classificação canônica é REBUILD, a cópia do lote MODERNIZE foi removida. O índice agora contém 1.281 entradas e 1.281 IDs únicos.

Índice reproduzível: `HARRISON_DEDUP_INDEX.json`.

## Limitações — não declarar deduplicação completa

Este é um cruzamento de duplicidade textual contra os **344 itens de staging disponíveis no repositório**, não contra todo o banco de produção nem contra o conteúdo atualmente publicado no banco de dados. A verificação de similaridade semântica/near-duplicates também permanece pendente. Não importar nem publicar com base apenas neste resultado; é necessário obter exportação somente-leitura do banco ativo e executar revisão semântica dos candidatos.

Estado: `REPOSITORY_EXACT_TEXT_CHECK_COMPLETE`; `PRODUCTION_DB_DEDUP_PENDING`; `SEMANTIC_NEAR_DUPLICATE_REVIEW_PENDING`.
