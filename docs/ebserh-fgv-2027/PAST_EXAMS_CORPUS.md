# PAST_EXAMS_CORPUS — EBSERH + FGV

Estado: corpus-âncora 2026 decomposto em grupos/tipos oficiais; nenhuma questão marcada como VERIFIED/PUBLISHABLE neste checkpoint.

| exam_id | year | institution | organizer | area | cargo | specialty | level | location | exam_type | question_count | source_url | primary_source | answer_key_source | answer_key_status | retification_status | rights_status | ingestion_status | notes |
|---|---:|---|---|---|---|---|---|---|---|---:|---|---|---|---|---|---|---|---|
| EBSERH-FGV-2026-MED | 2026 | EBSERH/HU Brasil | FGV | Médica | múltiplos | 27 grupos/especialidades de prova | superior | nacional | objetiva | 60 por caderno | https://conhecimento.fgv.br/concursos/ebserh26 | YES | FGV preliminar + definitivo retificado | PAIRED_AT_SURFACE | 1ª/2ª retificações + gabarito definitivo retificado | PENDING | BOOKLETS_CATALOGED | aplicação 29/03/2026; 43 instâncias de caderno/tipo catalogadas; deduplicação ainda pendente |
| EBSERH-FGV-2024-MED | 2024/2025 | EBSERH | FGV | Médica | múltiplos | múltiplas | superior | nacional | objetiva | PENDING_EXTRACTION | https://conhecimento.fgv.br/concursos/ebserh24/2 | YES | PENDING_INVENTORY | DISCOVERED | PENDING_INVENTORY | PENDING | DISCOVERED | concurso histórico ainda com atualizações judiciais em 2026 |
| EBSERH-FGV-2024-ASSIST | 2024/2025 | EBSERH | FGV | Assistencial | múltiplos | múltiplas | médio/técnico/superior | nacional | objetiva | PENDING_EXTRACTION | https://conhecimento.fgv.br/concursos/ebserh24/3 | YES | PENDING_INVENTORY | DISCOVERED | PENDING_INVENTORY | PENDING | DISCOVERED | decompor por cargo/tipo antes de medir estilo |
| EBSERH-FGV-2024-ADM | 2024/2025 | EBSERH | FGV | Administrativa | múltiplos | múltiplas | médio/técnico/superior | nacional | objetiva | PENDING_EXTRACTION | https://conhecimento.fgv.br/concursos/ebserh24/4 | YES | PENDING_INVENTORY | DISCOVERED | PENDING_INVENTORY | PENDING | DISCOVERED | decompor por cargo/tipo antes de medir estilo |

## Corpus-âncora 2026

Detalhamento em `corpus/EXAMS_INDEX.md`.

Contagens confirmadas a partir da página oficial FGV e do gabarito definitivo retificado:

- 27 grupos/especialidades de prova;
- 43 instâncias de caderno/tipo;
- 60 itens por caderno;
- gabarito preliminar localizado;
- respostas a recursos localizadas;
- gabarito definitivo retificado localizado;
- questões anuladas explicitamente marcadas no gabarito definitivo.

**Não usar 43 × 60 = 2.580 como quantidade de questões únicas.** Tipos podem conter as mesmas questões em ordem/alternativas diferentes. A contagem única permanece bloqueada até deduplicação textual/semântica.

## Contadores
- exam surfaces discovered: 4
- exam instances/booklets cataloged: 43 (EBSERH-FGV-2026-MED)
- exam groups cataloged: 27
- historical exam instances verified: 0
- past questions discovered: 0
- past questions extracted: 0
- past questions verified: 0
- past questions reviewed: 0
- past questions publishable: 0

## Próxima decomposição obrigatória
1. criar IDs individuais para os 43 cadernos/tipos do concurso médico 2026;
2. parear cada caderno com o gabarito definitivo retificado;
3. executar piloto de deduplicação no grupo Clínica Médica (Tipos 1–4);
4. registrar anulações/alterações por recurso;
5. repetir inventário para áreas Médica, Assistencial e Administrativa de 2024/2025;
6. somente após pareamento/deduplicação iniciar métricas empíricas da banca.
