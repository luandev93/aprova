# HANDOFF — EBSERH / HU Brasil — FGV 2027

## Objetivo
Construir a frente pré-edital do próximo Concurso Nacional EBSERH/HU Brasil com FGV, em padrão corpus-first e SDD, sem presumir a estrutura do edital futuro.

## Branch e base
- branch: `content/ebserh-fgv-nacional-2027`
- base: `content/pmpe-qom-clinica-geral-2026`
- commit-base: `6bd03c8c4cc2575fdf7a83f564fcf4fc23bc3d88`
- base escolhida por conter o SDD recente, proveniência, gates e bloqueio de autoria antes do marco inicial.

## Fase
`OFFICIAL_STATUS + CORPUS_INVENTORY`

## Concluído
- branch isolada criada;
- SPEC, OFFICIAL_STATUS, STATUS e SOURCE_LEDGER criados;
- inventário inicial EBSERH+FGV em `PAST_EXAMS_CORPUS.md`;
- protocolo `EDITAL_WATCH.md` criado com hard stop pós-edital;
- metodologia mensurável da banca criada em `FGV_RESEARCH.md`;
- autoria massiva permanece bloqueada.

## Evidência primária/histórica localizada
- FGV Conhecimento: EBSERH Área Médica 2026, com provas objetivas de 30/03/2026, gabaritos e recursos;
- HU Brasil/EBSERH: Edital nº 02/2026 Área Médica;
- FGV Conhecimento: EBSERH 2024/2025 áreas Médica, Assistencial e Administrativa.

## Preparação 2027 — estado cauteloso
Fontes secundárias recentes relatam: comissão para Concurso Nacional 2027; estudos de cargos/especialidades/localidades/vagas; continuidade da FGV informada em reunião de 30/09/2026. Esses pontos continuam `PENDING_OFFICIAL_CONFIRMATION` até entrada das fontes primárias no ledger.

## Contagens atuais
- exam surfaces discovered: 4
- exam instances verified: 0
- past questions discovered/extracted/verified/publishable: 0/0/0/0
- original questions drafted/reviewed/validated: 0/0/0
- topics mapped/authored/validated: 0/0/0

## Pendências
1. ato oficial da comissão 2027;
2. documento primário do vínculo/contratação FGV;
3. decomposição individual de cadernos e tipos do EBSERH 2026;
4. pareamento com gabarito definitivo e recursos;
5. repetição do inventário 2024/2025 por área/cargo/tipo;
6. primeira amostra estatística somente após pareamento confiável.

## Decisões
- cronologia de branch 2027, sujeita a correção se fonte oficial futura divergir;
- histórico serve para corpus/calibração, não para declarar edital futuro;
- nenhuma disciplina, cargo, vaga, peso ou número de questões será inventado;
- sem migration/import/publicação/alteração de produção nesta frente.

## Próximo passo exato
Abrir a página oficial FGV `ebserh26`, catalogar todos os grupos/tipos de caderno e os artefatos de gabarito preliminar/definitivo, gerar IDs por caderno e só então iniciar extração controlada de questões para métricas da banca.
