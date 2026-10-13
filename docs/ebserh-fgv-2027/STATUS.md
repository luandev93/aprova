# STATUS — EBSERH / HU Brasil — FGV 2027

Atualizado em 2026-10-13 UTC · checkpoint 003.

- phase: `CORPUS_DECOMPOSITION + KEY_PAIRING`
- branch: `content/ebserh-fgv-nacional-2027`
- base_branch: `content/pmpe-qom-clinica-geral-2026`
- base_commit: `6bd03c8c4cc2575fdf7a83f564fcf4fc23bc3d88`
- head_commit: `RESOLVE_FROM_GIT_HISTORY`
- official_exam_status: `PRE_EDITAL / PENDING_OFFICIAL_CONFIRMATION`
- historical_exam_surfaces_discovered: 4
- 2026_medical_groups_cataloged: 27
- 2026_medical_booklets_cataloged: 43
- historical_exams_verified: 0
- past_questions_discovered: 0
- past_questions_extracted: 0
- past_questions_verified: 0
- past_questions_publishable: 0
- original_questions_drafted: 0
- original_questions_reviewed: 0
- original_questions_validated: 0
- topics_total: 0
- topics_mapped: 0
- topics_authored: 0
- topics_validated: 0
- anti_reuse_status: `NOT_RUN`
- answer_key_status: `SURFACE_PAIRED_2026_MEDICAL / QUESTION_LEVEL_PENDING`
- red_team_status: `NOT_RUN`
- candidate_status: `NOT_CREATED`
- release_status: `BLOCKED_PRE_EDITAL`

## Progresso por fase
```text
Estado oficial     ███░░░░░░░ 30%
Corpus FGV/EBSERH  ████░░░░░░ 40%
Matriz edital      ░░░░░░░░░░ 0%
Blueprint FGV      █░░░░░░░░░ 10%
Currículo          ░░░░░░░░░░ 0%
Autoria            ░░░░░░░░░░ 0%
Revisão            ░░░░░░░░░░ 0%
Release            ░░░░░░░░░░ 0%
```
Percentuais refletem avanço documental da fase, não percentual do curso pronto.

## Entregas
- `SPEC.md` — regras controladoras;
- `OFFICIAL_STATUS.md` — estado pré-edital sem invenção;
- `SOURCE_LEDGER.md` — fontes e leads;
- `PAST_EXAMS_CORPUS.md` — inventário atualizado;
- `corpus/EXAMS_INDEX.md` — 27 grupos e 43 cadernos/tipos do concurso médico EBSERH/FGV 2026;
- `EDITAL_WATCH.md` — protocolo de hard stop;
- `FGV_RESEARCH.md` — método empírico, sem estatísticas inventadas;
- `HANDOFF.md` — continuidade operacional.

## Evidência consolidada neste checkpoint
- página oficial FGV EBSERH Área Médica 2026 confirmada como corpus-âncora;
- 27 grupos/especialidades de prova catalogados;
- 43 instâncias de caderno/tipo catalogadas;
- 60 itens por caderno no gabarito oficial;
- gabarito preliminar, recursos e gabarito definitivo retificado localizados;
- anuladas aparecem explicitamente no gabarito definitivo;
- contagem de questões únicas permanece bloqueada até deduplicação dos tipos.

## Blockers
- ato primário da comissão 2027 ainda não arquivado;
- fonte primária da continuidade/contratação FGV para o próximo concurso ainda não arquivada;
- edital 2027 não publicado/localizado;
- URLs/IDs individuais dos 43 cadernos ainda precisam ser persistidos;
- deduplicação por grupo/tipo ainda não executada;
- inventário 2024/2025 por área/cargo/tipo ainda pendente.

## Próxima ação
Executar piloto de deduplicação no grupo Clínica Médica (Tipos 1–4), persistindo IDs/URLs dos quatro cadernos e pareando-os ao gabarito definitivo retificado; somente depois calcular a primeira contagem de questões únicas e métricas de estilo.
