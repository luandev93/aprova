# ANDAMENTO — COPESE ACS (PLANO DSH)

Ramo: `claude/project-thread-4bogko`  
Worktree: `/mnt/ssd/work/copese-acs`

## Etapa 1 — comentar a COPESE

### Lotes gerados
- Lote 01 (CP): 40 questões — **comentado**, 0 erros, 4 avisos. Commit `fcf4c881`.
- Lote 02 (CP): 40 questões — **comentado**, 0 erros, 7 avisos.
- Lote 03 (CP): 40 questões — aguardando comentários.
- Lote 04 (CP): 40 questões — aguardando comentários.
- Lote 05 (CP): 6 questões — aguardando comentários.
- Lote 06 (SP): 38 questões — aguardando comentários.

### Decisão sobre Demerval Lobão-PI 2017
O PDF de **Demerval Lobão-PI 2017** tem a camada de texto corrompida (perde letras como "B", "ú", "ô" e "õ": "Estratégia Sa de", "no rasil", "vacina CG"). O LUAN decidiu **excluir o certame**. As 80 questões foram marcadas com a flag `texto_corrompido`, o gerador passou a bloqueá-las e os lotes 02-06 foram regenerados sem elas.
Saldo após a exclusão: CP 166 (lote 01 + 126 restantes), SP 38, LP 80, INF 20, ACE 87. Os lotes 02-04 ficaram com 40, o 05 com 6 e o 06 com 38.

### Avisos do lote 02
- `porto-nacional-to-2019:acs:35` — texto quebrado: a alternativa D termina com o fragmento "munitário de Saúde".
- `guarai-to-2016:acs:34` — desatualizada: o PNTN recomenda a coleta do teste do pezinho preferencialmente entre o 3º e o 5º dia de vida; o enunciado fala em 3º a 7º dia.
- `guarai-to-2016:acs:36` — texto quebrado: a alternativa D termina com o fragmento "munitário de Saúde".
- `guarai-to-2016:acs:39` — desatualizada: os NASF foram substituídos pelas equipes multiprofissionais (eMulti) na APS; a composição e o financiamento mudaram.
- `guarai-to-2016:acs:40` — texto quebrado: a alternativa D termina com o fragmento "munitário de Saúde".
- `luis-correia-pi-2016:acs:36` — desatualizada: o modelo de cofinanciamento federal da APS mudou em 2024, com novos componentes (equidade, vínculo e acompanhamento territorial, qualidade e outros).
- `luis-correia-pi-2016:acs:37` — desatualizada: os NASF foram substituídos pelas equipes multiprofissionais (eMulti); as modalidades NASF 1, 2 e 3 não existem mais.

### Avisos do lote 01
- `palmas-to-saude-2024:acs:35` — texto quebrado: a alternativa E termina com o fragmento de cabeçalho "PREFEITURA MUNICIPAL DE P".
- `beneditinos-pi-2022:acs:27` — texto quebrado: alternativas B e C idênticas (duplicidade no PDF original).
- `beneditinos-pi-2022:acs:30` — texto quebrado: a última afirmativa termina em "por meio de ações" sem complemento.
- `beneditinos-pi-2022:acs:41` — desatualizada: o Calendário Nacional passou a incluir a vacina contra dengue (Qdenga) em 2024, para 4 a 14 anos, com proteção contra os quatro sorotipos; na época da prova não havia essa vacina no calendário.

### Revisão de saúde (segunda passada)
- Lote 01: conferido; só a vacina contra dengue (lote 01, questão 41) está desatualizada. Nenhuma dúvida de gabarito.
- Lote 02: conferido; PNTN entre o 3º e o 5º dia, NASF substituído por eMulti e novo cofinanciamento federal da APS (2024) foram sinalizados. Nenhuma dúvida de gabarito.

### "Conferir gabarito"
- Nenhum até o lote 02.

### Próximo comando
```bash
cd /mnt/ssd/work/copese-acs
python3 scripts/copese/validar_lote.py 03
```

### A fazer na Etapa 1
- [ ] Comentar lotes 03, 04 e 05 (CP).
- [ ] Comentar lote 06 (SP).
- [ ] Fazer a revisão de saúde separada nos lotes restantes (norma oficial vigente e aderência do gabarito).
- [ ] Habilitar INF e LP em `validar_lote.py` e em `ASSUNTOS.md` (Informática = `subjects[1]`, Português = `subjects[0]`).
- [ ] Extrair o texto-base dos PDFs de Português para campo próprio do enunciado.
- [ ] Triar as 87 questões de Endemias pelo edital do ACS (após excluir Demerval 2017).
- [ ] Deixar de fora anuladas, Oeiras/União 2022 (preliminar), Palmas 2014 (escaneado), questões quebradas ou com figura faltante.

## Etapas seguintes (não iniciar sem GO)
- Etapa 2: `incorporar.py`, merge com a base, PR, dry-run do conteúdo e publicação.
- Etapa 3: revisão dos comentários fracos do ACS.
- Etapa 4: limpeza do Google Cloud.
- Etapa 5: lista para decisão do LUAN.
