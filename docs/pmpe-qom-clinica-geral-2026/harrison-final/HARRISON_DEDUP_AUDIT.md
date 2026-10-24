# Harrison 20e — auditoria de duplicidade textual

Branch: `content/pmpe-harrison-section-i-complete`

## Resultado do cruzamento automatizado

- Questões indexadas nos lotes ativos Harrison: **1.281**.
- IDs de origem únicos: **1.281**.
- IDs duplicados entre lotes ativos: **0** após correção do conflito `VII-115`.
- Hashes repetidos no índice interno: **0** para enunciado normalizado e **0** para enunciado + alternativas; o índice foi parseado novamente nesta rodada.
- Questões comparadas no conteúdo de staging PMPE já versionado no repositório: **344**.
- Correspondências exatas de enunciado normalizado: **0**.
- Correspondências exatas de enunciado + alternativas normalizados: **0**.
- Recontagem independente dos nove arquivos de staging confirmou o total de **344** questões e **0 candidatos por hash de enunciado normalizado** contra as 1.281 entradas Harrison.

Arquivos comparados: `iaupe-2018-hp.json`, `ibfc-2023.json`, `incremental-061.json` a `incremental-065.json`, `pmgo-2022.json` e `pmrn-2022.json`.

Método: normalização de caixa, acentos, pontuação e espaços; hash FNV-1a de 32 bits sobre o enunciado e sobre enunciado + alternativas. Não houve candidatos por hash, portanto não foi necessário confirmar correspondências individuais por texto.

## Correção aplicada

`VII-115` aparecia em `BATCH_008_REBUILD_SECTION_VII.json` e em `BATCH_020_MODERNIZE_SECTION_VII_PART2.json`. Como a classificação canônica é REBUILD, a cópia do lote MODERNIZE foi removida. O índice agora contém 1.281 entradas e 1.281 IDs únicos.

Índice reproduzível: `HARRISON_DEDUP_INDEX.json`.

## Validação estrutural pré-importação

Foi concluída uma verificação estrutural dos **57 lotes ativos**: JSON e schema editorial válidos, 1.281 objetos, IDs únicos, campos de questão não vazios, cinco alternativas por item e exatamente um gabarito correto. Foram corrigidos os metadados stale dos lotes MODERNIZE das Seções V (30 objetos, antes declarava 22) e VI (14 objetos, antes declarava 12). Relatório: `HARRISON_PREIMPORT_VALIDATION.md`.

Essa verificação não equivale a execução de um importador real. O handler de API atual persiste enunciado/explicação/alternativas, mas não recebe os metadados de lote como `source_id`, `topic` e `status`; é necessário definir o mapeamento de proveniência antes de qualquer importação.

## Pré-filtro adicional por tópico

Foi normalizado o campo `topic` do índice ativo: 1.281 entradas, 1.252 rótulos distintos, 28 grupos repetidos, 57 questões envolvidas e 30 pares possíveis para comparação textual/clinicamente semântica. A lista de IDs está em `HARRISON_SEMANTIC_DEDUP_CANDIDATES.md`. **Tópico repetido não confirma duplicata**; nenhum par foi reprovado automaticamente. A comparação de enunciados, alternativas e explicações permanece pendente.

## Limitações — não declarar deduplicação completa

Este é um cruzamento de duplicidade textual contra os **344 itens de staging disponíveis no repositório**, não contra todo o banco de produção nem contra o conteúdo atualmente publicado no banco de dados. A verificação de similaridade semântica/near-duplicates também permanece pendente. Não importar nem publicar com base apenas neste resultado; é necessário obter exportação somente-leitura do banco ativo e executar revisão semântica dos candidatos.

Estado: `REPOSITORY_EXACT_TEXT_CHECK_COMPLETE`; `TOPIC_PREFILTER_COMPLETE`; `PRODUCTION_DB_DEDUP_PENDING`; `SEMANTIC_NEAR_DUPLICATE_REVIEW_PENDING`.
