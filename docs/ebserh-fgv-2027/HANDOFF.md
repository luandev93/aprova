# HANDOFF — EBSERH / HU Brasil — FGV 2027

## Objetivo
Construir a frente pré-edital do próximo Concurso Nacional EBSERH/HU Brasil com FGV, em padrão corpus-first e SDD, sem presumir a estrutura do edital futuro.

## Branch e base
- branch: `content/ebserh-fgv-nacional-2027`
- base: `content/pmpe-qom-clinica-geral-2026`
- commit-base: `6bd03c8c4cc2575fdf7a83f564fcf4fc23bc3d88`
- motivo: é a frente SDD mais recente e contém controles de corpus, proveniência, gates e bloqueio de autoria antes do marco inicial.

## Fase
`BOOTSTRAP + OFFICIAL_STATUS + CORPUS_DISCOVERY`

## Concluído no checkpoint 001
- branch isolada criada;
- SPEC inicial criado;
- OFFICIAL_STATUS criado com separação entre histórico, inferência e confirmação pendente;
- STATUS e HANDOFF estruturados;
- inventário inicial de superfícies oficiais FGV/EBSERH iniciado;
- autoria massiva mantida bloqueada.

## Evidência já localizada
### Primária/histórica
- FGV Conhecimento: concurso EBSERH 2026 — Área Médica, com prova de 30/03/2026 e gabaritos subsequentes;
- HU Brasil/EBSERH: Edital nº 02 — Área Médica, Concurso Público 01/2026;
- FGV Conhecimento: concurso EBSERH 2024/2025, áreas Médica, Assistencial e Administrativa.

### Secundária recente sobre 2027
- imprensa especializada de 27/08/2026 relata comissão instituída para Concurso Nacional 2027;
- imprensa especializada de 02/09/2026 relata estudos de cargos, especialidades, localidades e vagas;
- imprensa especializada de 06/10/2026 relata FGV vinculada ao próximo concurso a partir de informação da 6ª MNNP de 30/09/2026.

Esses pontos permanecem `PENDING_OFFICIAL_CONFIRMATION` até a fonte primária correspondente entrar no ledger.

## Pendências
1. localizar ato oficial da comissão 2027;
2. localizar documento primário que sustente a continuidade da FGV/contratação 2024–2029;
3. construir catálogo completo de editais, provas e gabaritos 2024/2025 e 2026;
4. separar `DISCOVERED`, `EXTRACTED`, `VERIFIED`, `REVIEWED`, `PUBLISHABLE`;
5. medir empiricamente padrão FGV antes de criar blueprint;
6. preparar watch do edital e hard stop automático/documental.

## Decisões
- ano da branch: 2027, pois a preparação pública é descrita como Concurso Nacional 2027; se fonte oficial futura corrigir a cronologia, renomear/documentar sem preservar suposição errada;
- nenhuma disciplina, cargo, especialidade, vaga, peso ou quantidade de questões do histórico será projetada como definitiva;
- provas anteriores servem para corpus e calibração, não como edital futuro;
- nenhum conteúdo será publicado nesta frente sem ordem expressa.

## Erros/ambiguidades
- a página default do repositório aponta para uma branch antiga e não deve ser usada como base atual;
- resultados de busca recentes oferecem confirmação secundária forte da preparação 2027, mas ainda falta a documentação primária da comissão e do vínculo FGV.

## Próximo passo exato
Completar o `SOURCE_LEDGER.md` e `PAST_EXAMS_CORPUS.md` com IDs estáveis para EBSERH 2024/2025 e 2026; registrar links oficiais de edital, prova e gabarito; em seguida iniciar `FGV_RESEARCH.md` com métricas mensuráveis, sem frases genéricas sobre a banca.
