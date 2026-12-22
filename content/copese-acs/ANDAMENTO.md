# ANDAMENTO — COPESE ACS (PLANO DSH)

Ramo: `claude/project-thread-4bogko`  
Worktree: `/mnt/ssd/work/copese-acs`

## Etapa 1 — comentar a COPESE

### Lotes gerados
- Lote 01 (CP): 40 questões — **comentado**, 0 erros, 4 avisos. Commit `fcf4c881`.
- Lote 02 (CP): 40 questões — aguardando comentários.
- Lote 03 (CP): 40 questões — aguardando comentários.
- Lote 04 (CP): 40 questões — aguardando comentários.
- Lote 05 (CP): 36 questões — aguardando comentários.
- Lote 06 (SP): 48 questões — aguardando comentários.

### Pendência antes do lote 02
O PDF de **Demerval Lobão-PI 2017** tem a camada de texto corrompida (perde letras como "B", "ú", "ô" e "õ": "Estratégia Sa de", "no rasil", "vacina CG"). O gerador incluiu 30 questões desse certame no lote 02 (CP), 10 no lote 06 (SP), além de 10 de LP e 30 de ACE. O plano manda deixar questões quebradas de fora, mas isso reduziria CP de 196 para 166 e SP de 48 para 38. Decisão pendente com o LUAN: excluir Demerval 2017, comentar mesmo assim marcando "texto quebrado" ou recuperar o texto por OCR antes de comentar.

### Avisos do lote 01
- `palmas-to-saude-2024:acs:35` — texto quebrado: a alternativa E termina com o fragmento de cabeçalho "PREFEITURA MUNICIPAL DE P".
- `beneditinos-pi-2022:acs:27` — texto quebrado: alternativas B e C idênticas (duplicidade no PDF original).
- `beneditinos-pi-2022:acs:30` — texto quebrado: a última afirmativa termina em "por meio de ações" sem complemento.
- `beneditinos-pi-2022:acs:41` — desatualizada: o Calendário Nacional passou a incluir a vacina contra dengue (Qdenga) em 2024, para 4 a 14 anos, com proteção contra os quatro sorotipos; na época da prova não havia essa vacina no calendário.

### "Conferir gabarito"
- Nenhum até o lote 01.

### Próximo comando
```bash
cd /mnt/ssd/work/copese-acs
python3 scripts/copese/validar_lote.py 02
```

### A fazer na Etapa 1
- [ ] Comentar lotes 02, 03, 04 e 05 (CP).
- [ ] Comentar lote 06 (SP).
- [ ] Fazer a revisão de saúde separada em todas as questões de saúde de cada lote (norma oficial vigente e aderência do gabarito).
- [ ] Habilitar INF e LP em `validar_lote.py` e em `ASSUNTOS.md` (Informática = `subjects[1]`, Português = `subjects[0]`).
- [ ] Extrair o texto-base dos PDFs de Português para campo próprio do enunciado.
- [ ] Triar as 117 questões de Endemias pelo edital do ACS.
- [ ] Deixar de fora anuladas, Oeiras/União 2022 (preliminar), Palmas 2014 (escaneado), questões quebradas ou com figura faltante.

## Etapas seguintes (não iniciar sem GO)
- Etapa 2: `incorporar.py`, merge com a base, PR, dry-run do conteúdo e publicação.
- Etapa 3: revisão dos comentários fracos do ACS.
- Etapa 4: limpeza do Google Cloud.
- Etapa 5: lista para decisão do LUAN.
