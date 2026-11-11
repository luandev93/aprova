# Harrison 20e — auditoria de duplicidade e pré-importação

Branch: content/pmpe-harrison-section-i-complete  
Data: 24/10/2026  
Estado: FULL_TEXT_SCAN_PASS / EDITORIAL_ADJUDICATION_PENDING / PRODUCTION_EXPORT_PENDING

## Resultado textual exato

- Lotes ativos: 57; questões: 1.281; IDs únicos: 1.281.
- Grupos de enunciados normalizados exatamente iguais: 0.
- Grupos de enunciado + alternativas normalizados exatamente iguais: 0.
- Grupos de texto completo normalizado (enunciado + alternativas + explicação) exatamente iguais: 0.
- O cruzamento textual anterior com 344 questões de staging versionadas também não encontrou candidatos exatos por hash normalizado.
- O agregado superseded BATCH_030_KEEP_SECTION_VI.json permanece excluído da análise; utilizar somente PART1 e PART2 da Seção VI.
- Cobertura dos identificadores contra o PDF original: **1.281/1.281 IDs presentes e sem lacunas**, nos mesmos intervalos por seção do índice ativo. A fidelidade do objetivo clínico do conteúdo adaptado permanece em auditoria-piloto.

## Varredura lexical integral

O workflow de CI executou scripts/harrison_semantic_audit.py sobre os 1.281 itens ativos. Resultado completo: 9 grupos de tópicos repetidos (18 questões; 9 pares possíveis) e 1.576 pares na fila lexical ampla. A fila foi construída com TF-IDF/cosseno de enunciado, Jaccard de enunciado e Jaccard de texto composto, incluindo pares que compartilham tópico normalizado. O score não representa probabilidade de duplicação e o filtro gera falsos positivos por estruturas de pergunta reutilizadas.

Execução verde em https://github.com/luandev93/aprova/actions/runs/40134978910. O artefato harrison-semantic-audit fornece o JSON de auditoria reprodutível.

## Adjudicação editorial inicial

III-24/III-150 foi reavaliado após a reescrita: III-24 agora testa a inadequação de metronidazol isolado; III-150 recupera o cenário clínico original e a decisão terapêutica empírica. O score caiu de 0,346 para 0,174 e os objetivos são distintos; o par não permanece como quase-duplicata provável nem exige bloqueio de importação conjunta. I-105/IV-11 também foi diferenciado (Valsalva para intensificação versus elevação passiva das pernas para redução do sopro); o score caiu de 0,445 para 0,342. I-134/VII-28 permanece em revisão média após restaurar no I-134 o contexto de colite ulcerativa, TVP recente e varfarina, além de um distrator relevante ao diferencial. VI-24/IX-83 não aparece mais na fila como par candidato depois da restauração dos objetivos originais de cada ID. Nenhum item foi excluído, fundido ou aprovado automaticamente.

Os candidatos que ainda exigem revisão clínica/editorial são III-8/III-136 foi diferenciado, com cenário de ferida costeira para tratamento versus ostras cruas para etiologia, IV-148/IX-28 (síndromes hereditárias de feocromocitoma) e I-134/VII-28 (diagnóstico de pioderma gangrenoso em contextos clínicos diferentes). VIII-40/VIII-45 deixou de ser candidato depois que VIII-45 foi restaurado para a etiologia entérica da artrite reativa; I-85/I-86 voltou a cobrir os dois passos originais de avaliação auditiva; I-105/IV-11 agora testa manobras complementares do sopro de HCM. Não se classificam esses pares como duplicatas apenas pelo score.

A auditoria piloto de fidelidade de source_id (60 IDs comparados diretamente com o PDF; 51 itens realinhados) revelou que candidatos anteriores foram parcialmente criados por desvio de objetivo de aprendizagem. Os pares I-31/V-95, I-89/III-107, X-29/I-73 e I-35/I-38 não devem continuar na lista de alta prioridade após as correções: os objetivos atuais são diferentes. Relatório: HARRISON_SOURCE_ID_FIDELITY_AUDIT.md.

## Importação e produção

A CLI e a migração 000028 foram validadas em PostgreSQL descartável pelo CI, incluindo dry-run de 57 lotes, teste de inserção/reimportação idempotente e invariantes de estado editorial inativo. Isso não é importação em staging real. Nenhuma questão foi importada ou publicada em produção.

Permanecem pendentes:
1. Decisão humana sobre quase-duplicatas e os demais candidatos relevantes.
2. Expansão da auditoria de fidelidade de fonte além dos 60 IDs revisados no piloto consolidado. A cobertura dos IDs no livro foi conferida em 1.281/1.281, mas o conteúdo clínico de todos eles ainda não foi auditado.
3. Exportação somente-leitura autorizada do banco publicado e comparação com as 1.281 questões.
4. QA médico/editorial em staging e eventual aprovação deliberada.

Não declarar a deduplicação global concluída: a deduplicação textual exata no repositório passou, mas a adjudicação semântica e a comparação contra o banco publicado continuam pendentes.