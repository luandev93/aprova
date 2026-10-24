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

## Varredura lexical integral do corpus

A execução de `scripts/harrison_semantic_audit.py` analisou os **1.281 IDs** em **57 arquivos ativos**, com reconciliação do conjunto de IDs contra o índice, e gerou **1.631 pares candidatos** para adjudicação. O filtro encontrou zero grupos de enunciado normalizado exatamente igual, zero grupos de enunciado + alternativas exatamente iguais e zero grupos de enunciado + alternativas + explicação exatamente iguais. Os 28 grupos de tópicos repetidos permanecem úteis para revisão, mas não são prova de duplicidade.

Comparações de enunciado, alternativas e explicação identificaram 11 pares de prioridade alta no relatório `HARRISON_SEMANTIC_DEDUP_CANDIDATES.md`, incluindo `I-31/V-95`, `III-244/III-239`, `III-125/VII-18`, `III-124/VII-17`, `I-89/III-107`, `X-29/I-73`, `I-35/I-38`, `III-8/III-136`, `II-16/X-52`, `I-84/X-51` e `VI-6/X-4`. São candidatos para decisão humana, não exclusões confirmadas.

A auditoria integral do repositório está concluída; a adjudicação semântica final e a exportação somente-leitura do banco publicado continuam pendentes. Nenhuma questão foi excluída ou aprovada automaticamente.

## Bloqueio de fidelidade de fonte descoberto posteriormente

Uma revisão contra o PDF original mostrou que vários pares candidatos da versão anterior foram criados por itens cujo conteúdo não preservava o objetivo do `source_id`. Foram re-alinhados 16 IDs em 10 arquivos na revisão `4356c73da1e81793e71a58865232439dd7c340e2`. Portanto, as métricas desta seção são históricas; a análise precisa ser regenerada após o commit de correção. Relatório: `HARRISON_SOURCE_ID_FIDELITY_AUDIT.md`.

## Limitações — não declarar deduplicação completa

Este é um cruzamento de duplicidade textual contra os **344 itens de staging disponíveis no repositório**, não contra todo o banco de produção nem contra o conteúdo atualmente publicado no banco de dados. A verificação de similaridade semântica/near-duplicates também permanece pendente. Não importar nem publicar com base apenas neste resultado; é necessário obter exportação somente-leitura do banco ativo e executar revisão semântica dos candidatos.

Estado: `PREVIOUS_REVISION_FULL_CORPUS_SCAN_COMPLETE`; `SOURCE_ID_FIDELITY_CORRECTIONS_COMMITTED`; `REGENERATED_FULL_CORPUS_SCAN_PENDING`; `PRODUCTION_DB_DEDUP_PENDING`.
