# HANDOFF — EBSERH / HU Brasil — FGV 2027

## Objetivo
Construir a frente pré-edital do próximo Concurso Nacional EBSERH/HU Brasil com FGV, em padrão corpus-first e SDD, sem presumir a estrutura do edital futuro.

## Branch e base
- branch: `content/ebserh-fgv-nacional-2027`
- base: `content/pmpe-qom-clinica-geral-2026`
- commit-base: `6bd03c8c4cc2575fdf7a83f564fcf4fc23bc3d88`
- base escolhida por conter o SDD recente, proveniência, gates e bloqueio de autoria antes do marco inicial.

## Fase
`CORPUS_DECOMPOSITION + KEY_PAIRING`

## Concluído
- branch isolada criada;
- SPEC, OFFICIAL_STATUS, STATUS e SOURCE_LEDGER criados;
- inventário inicial EBSERH+FGV em `PAST_EXAMS_CORPUS.md`;
- protocolo `EDITAL_WATCH.md` criado com hard stop pós-edital;
- metodologia mensurável da banca criada em `FGV_RESEARCH.md`;
- concurso médico EBSERH/FGV 2026 definido como corpus-âncora;
- 27 grupos/especialidades de prova e 43 cadernos/tipos catalogados em `corpus/EXAMS_INDEX.md`;
- gabarito preliminar, recursos e gabarito definitivo retificado localizados;
- autoria massiva permanece bloqueada.

## Evidência primária/histórica localizada
- FGV Conhecimento: EBSERH Área Médica 2026, com provas objetivas, gabaritos preliminar/definitivo e recursos;
- HU Brasil/EBSERH: Edital nº 02/2026 Área Médica;
- gabarito definitivo retificado: 60 itens por caderno, com anulações explicitamente marcadas;
- FGV Conhecimento: EBSERH 2024/2025 áreas Médica, Assistencial e Administrativa.

## Corpus-âncora 2026
- grupos/especialidades catalogados: 27;
- cadernos/tipos catalogados: 43;
- itens por caderno: 60;
- quantidade bruta teórica 43 × 60 = 2.580, mas NÃO representa questões únicas;
- tipos podem reordenar questões e alternativas;
- contagem de questões únicas bloqueada até deduplicação textual/semântica.

## Preparação 2027 — estado cauteloso
O projeto continua em `PRE_EDITAL / PENDING_OFFICIAL_CONFIRMATION`. Nenhuma disciplina, cargo, especialidade, vaga, peso ou quantidade de questões do futuro certame pode ser inferida como oficial a partir do corpus histórico.

## Contagens atuais
- exam surfaces discovered: 4
- 2026 medical groups cataloged: 27
- 2026 medical booklet/type instances cataloged: 43
- historical exam instances verified: 0
- past questions discovered/extracted/verified/publishable: 0/0/0/0
- original questions drafted/reviewed/validated: 0/0/0
- topics mapped/authored/validated: 0/0/0

## Pendências
1. ato oficial da comissão 2027;
2. documento primário do vínculo/contratação FGV para o próximo concurso;
3. persistir URL/ID individual de cada um dos 43 cadernos;
4. piloto de deduplicação Clínica Médica Tipos 1–4;
5. pareamento questão a questão com gabarito definitivo e anulações;
6. repetir inventário 2024/2025 por área/cargo/tipo;
7. primeira amostra estatística somente após deduplicação confiável.

## Decisões
- cronologia de branch 2027, sujeita a correção se fonte oficial futura divergir;
- histórico serve para corpus/calibração, não para declarar edital futuro;
- nenhuma disciplina, cargo, vaga, peso ou número de questões será inventado;
- gabaritos por tipo não serão usados para inflar contagem de questões;
- sem migration/import/publicação/alteração de produção nesta frente.

## Próximo passo exato
Abrir e registrar os quatro cadernos oficiais de Clínica Médica 2026, criar IDs por tipo, comparar questões/alternativas para separar mera permutação de conteúdo realmente distinto e parear o conjunto ao gabarito definitivo retificado. Só então calcular a primeira contagem de questões únicas e iniciar métricas empíricas da FGV.
