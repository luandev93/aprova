# ANDAMENTO — COPESE ACS (PLANO DSH)

Ramo: `claude/project-thread-4bogko`  
Worktree: `/mnt/ssd/work/copese-acs`

## Etapa 1 — comentar a COPESE

### Lotes gerados
- Lote 01 (CP): 40 questões — **comentado**, 0 erros, 4 avisos. Commit `fcf4c881`.
- Lote 02 (CP): 40 questões — **comentado**, 0 erros, 7 avisos.
- Lote 03 (CP): 40 questões — **comentado**, 0 erros, 10 avisos.
- Lote 04 (CP): 40 questões — **comentado**, 0 erros, 13 avisos.
- Lote 05 (CP): 6 questões — **comentado**, 0 erros, 2 avisos.
- Lote 06 (SP): 28 questões — **comentado**, 0 erros, 4 avisos.
- Lote 07 (INF): 21 questões — **comentado**, 0 erros, 3 avisos.

### Decisão sobre Demerval Lobão-PI 2017
O PDF de **Demerval Lobão-PI 2017** tem a camada de texto corrompida (perde letras como "B", "ú", "ô" e "õ": "Estratégia Sa de", "no rasil", "vacina CG"). O LUAN decidiu **excluir o certame**. As 80 questões foram marcadas com a flag `texto_corrompido`, o gerador passou a bloqueá-las e os lotes 02-06 foram regenerados sem elas.
Saldo após a exclusão: CP 166 (lote 01 + 126 restantes), SP 28, LP 80, INF 21, ACE 87. Os lotes 02-04 ficaram com 40, o 05 com 6, o 06 com 28 e o 07 com 21.

### Decisão sobre os básicos da Luís Correia 2016
O LUAN decidiu: as 5 questões de Matemática (Luís Correia 2016, Q11–15), com texto corrompido e fora do edital, ficam fora; as 5 de Informática (Q16–20) foram movidas para o lote 07 (INF). O lote 06 passou a ter 28 questões de SP; o 07 ficou com 25 e, após a exclusão das imagens faltantes, com 21.

### Decisão sobre imagens faltantes
Quatro questões de Informática que dependem de figura sem imagem no lote ficaram de fora: Guaraí 2016 ACS 13 e FMS Teresina 2009 ACS 27, 29 e 30. O lote 07 ficou com 21 questões. O validador e o ASSUNTOS.md foram habilitados para INF e LP.

### Avisos do lote 07
- `porto-nacional-to-2019:acs:11` — texto quebrado: a alternativa D termina com o fragmento "munitário de Saúde".
- `guarai-to-2016:acs:14` — texto quebrado: a alternativa D termina com o fragmento "munitário de Saúde".
- `fms-teresina-pi-2009:acs:24` — texto quebrado: a alternativa E termina com o fragmento "7 Prefeitura Municipal de Teresina/Fundação Municipal de Saúde – Cargo: Agente Comunitário de Saúde".

### Avisos do lote 06
- `palmas-to-saude-2024:acs:16` — texto quebrado: a palavra "predicamente" deve ser "periodicamente".
- `palmas-to-saude-2024:acs:19` — texto quebrado: a alternativa E termina com o fragmento "PREFEITURA MUNICIPAL DE P".
- `palmas-to-saude-2024:acs:23` — texto quebrado: o número da lei aparece como "8.80/90"; o correto é Lei 8.080/1990.
- `palmas-to-saude-2024:acs:25` — texto quebrado: o enunciado termina com o fragmento "LEGISLAÇÃO PERTINENTE AO MUNICÍPIO DE PALMAS/TO"; conferir gabarito: a CNDSS inclui fatores ambientais e todas as alternativas dizem que algum fator não faz parte; o gabarito oficial é E.

### Avisos do lote 05
- `fms-teresina-pi-2009:acs:45` — texto quebrado: a alternativa E termina com o fragmento "12 Prefeitura Municipal de Teresina/Fundação Municipal de Saúde – Cargo: Agente Comunitário de Saúde".
- `fms-teresina-pi-2009:acs:49` — conferir gabarito: no nível federal, a direção do SUS é do Ministério da Saúde (alternativa B); os Conselhos de Saúde são controle social, não gestão. O gabarito oficial é C.

### Avisos do lote 04
- `bom-jesus-pi-2015:acs:25` — conferir gabarito: o enunciado mistura universalidade e equidade; "as necessidades variam" aponta para equidade, mas a banca deu universalidade.
- `bom-jesus-pi-2015:acs:26` — conferir gabarito: a alternativa C reproduz o texto da PNAB e é a que a banca marcou; a alternativa D é a efetivamente incorreta ao dizer que a Atenção Básica não é o contato preferencial.
- `bom-jesus-pi-2015:acs:36` — desatualizada: o SIAB foi substituído pelo e-SUS APS (Siaps); a descrição é histórica.
- `bom-jesus-pi-2015:acs:37` — desatualizada: a atribuição atual está na Lei 11.350/2006; o Decreto 3.189/1999 é referência histórica.
- `bom-jesus-pi-2015:acs:40` — conferir gabarito: a alternativa B também está correta; o enunciado permite mais de uma situação de adiamento.
- `bom-jesus-pi-2015:acs:45` — conferir gabarito: nuliparidade não é fator de risco reconhecido pelo INCA; o gabarito oficial é A, mas a questão não apresenta uma alternativa claramente correta.
- `bom-jesus-pi-2015:acs:46` — desatualizada: não se recomenda afastar filhos de pessoas com hanseníase; a criança deve receber BCG e acompanhamento, sem separação familiar.
- `bom-jesus-pi-2015:acs:48` — texto quebrado: a alternativa E termina com o fragmento "10 | P á g i n".
- `bom-jesus-pi-2015:acs:50` — texto quebrado: a alternativa E termina com o fragmento "11 | P á g i n a".
- `fms-teresina-pi-2009:acs:31` — conferir gabarito: a poliomielite não é transmitida pelo ar; a transmissão é fecal-oral. A gripe é aérea, mas o par não corresponde ao critério.
- `fms-teresina-pi-2009:acs:32` — desatualizada: o calendário atual aos 2 meses inclui pentavalente, VIP, pneumocócica 10-valente e rotavírus; a VOP foi substituída por VIP nas primeiras doses e outras vacinas foram incorporadas.
- `fms-teresina-pi-2009:acs:35` — texto quebrado: a alternativa E termina com o fragmento "10 Prefeitura Municipal de Teresina/Fundação Municipal de Saúde – Cargo: Agente Comunitário de Saúde".
- `fms-teresina-pi-2009:acs:40` — texto quebrado: a alternativa E termina com o fragmento "11 Prefeitura Municipal de Teresina/Fundação Municipal de Saúde – Cargo: Agente Comunitário de Saúde".

### Avisos do lote 03
- `luis-correia-pi-2016:acs:43` — conferir gabarito: o PNTN é o teste do pezinho; "orelhinha" e "olhinho" são triagens neonatais distintas, e atualmente a triagem neonatal inclui o "coraçãozinho".
- `luis-correia-pi-2016:acs:44` — texto quebrado: a alternativa E termina com o fragmento "10 | P á g i n".
- `luis-correia-pi-2016:acs:49` — conferir gabarito: a alternativa E também está correta; o enunciado pede uma única opção correta.
- `luis-correia-pi-2016:acs:50` — texto quebrado: a alternativa E termina com o fragmento "11 | P á g i n a".
- `timon-ma-2016:acs:38` — desatualizada: a vacina tetravalente (DTP+Hib) foi substituída pela pentavalente (DTP+Hib+hepatite B) no Calendário Nacional de Vacinação.
- `timon-ma-2016:acs:39` — desatualizada: crianças vacinadas na faixa etária sem cicatriz de BCG não devem ser revacinadas, exceto em situações excepcionais de dose inválida.
- `timon-ma-2016:acs:41` — texto quebrado: a alternativa E termina com o fragmento "10 | P á g i n".
- `timon-ma-2016:acs:48` — texto quebrado: a alternativa E termina com o fragmento "11 | P á g i n".
- `timon-ma-2016:acs:50` — texto quebrado: a alternativa E termina com o fragmento "12 | P á g i n a"; desatualizada: a aposentadoria por invalidez passou a ser denominada aposentadoria por incapacidade permanente (EC 103/2019).
- `bom-jesus-pi-2015:acs:24` — conferir gabarito: a alternativa A também está incorreta; a leishmaniose visceral ocorre na África, Ásia e Europa, não apenas nas Américas.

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
- Lote 03: conferido; PNTN, tetravalente → pentavalente, BCG sem cicatriz e aposentadoria por invalidez → incapacidade permanente foram sinalizados. Três dúvidas de gabarito listadas abaixo.
- Lote 04: conferido; SIAB substituído, Decreto 3.189/1999 histórico, separação de filhos de hansenianos não indicada e calendário vacinal aos 2 meses atualizado foram sinalizados. Cinco dúvidas de gabarito listadas abaixo.
- Lote 05: conferido; única dúvida é o comando federal do SUS (Ministério da Saúde x Conselhos de Saúde).
- Lote 06: conferido; CNDSS inclui fatores ambientais e a questão não tem alternativa correta; os demais pontos são de texto. Nenhuma norma nova em conflito além do gabarito listado.

### "Conferir gabarito"
- `luis-correia-pi-2016:acs:43` — o PNTN é o teste do pezinho; "orelhinha" e "olhinho" são triagens neonatais distintas; atualmente a triagem neonatal inclui o "coraçãozinho".
- `luis-correia-pi-2016:acs:49` — a alternativa E também está correta; o enunciado pede uma única opção correta.
- `bom-jesus-pi-2015:acs:24` — a alternativa A também está incorreta; a leishmaniose visceral ocorre na África, Ásia e Europa, não apenas nas Américas.
- `bom-jesus-pi-2015:acs:25` — o enunciado mistura universalidade e equidade; a banca deu universalidade.
- `bom-jesus-pi-2015:acs:26` — a alternativa C reproduz a PNAB; a alternativa D é a que está incorreta.
- `bom-jesus-pi-2015:acs:40` — a alternativa B também é situação de adiamento da vacinação.
- `bom-jesus-pi-2015:acs:45` — nuliparidade não é fator de risco reconhecido pelo INCA.
- `fms-teresina-pi-2009:acs:31` — a poliomielite não é transmitida pelo ar; a transmissão é fecal-oral.
- `fms-teresina-pi-2009:acs:49` — a direção federal do SUS é do Ministério da Saúde (alternativa B); os Conselhos de Saúde são controle social, não gestão.
- `palmas-to-saude-2024:acs:25` — a CNDSS inclui fatores ambientais; todas as alternativas dizem que algum fator não faz parte, mas todos fazem parte.

### Português — texto-base preparado
O arquivo `content/copese-acs/textos-base-lp.json` reúne o texto-base das 8 provas de LP (Beneditinos, Bom Jesus, FMS Teresina, Guarai, Luís Correia, Palmas, Porto Nacional e Timon). O gerador e o conferidor já leem o campo `texto_base`; questões de LP marcadas com `precisa_texto_base` sem texto-base dão erro. Ficaram fora 10 questões de LP que dependem de imagem (Guarai 06–10 e ACE 08; Palmas 04–07). LP restante para lote futuro: 70 questões (65 com texto-base e 5 independentes).

### Endemias — triagem
As 87 questões ACE com gabarito definitivo foram triadas em `content/copese-acs/triagem-endemias.json`: 78 selecionadas e 9 excluídas por serem específicas de atribuições/operações do Agente de Combate a Endemias (Leis 11.350/2006, 13.595/2018 e 14.536/2023). Critério: o que cabe no edital do ACS.

### Relatório final da Etapa 1
- Lotes comentados: 01–05 CP (166), 06 SP (28) e 07 INF (21) — **215 questões**; 0 erros. O lote 07 INF foi além do previsto (a base do plano era 01–06).
- AVISOS: **43** (lote 01: 4; 02: 7; 03: 10; 04: 13; 05: 2; 06: 4; 07: 3).
- Conferir gabarito: **10** (lista abaixo).
- Fora: Demerval Lobão 2017 (80); Oeiras/União 2022 (LP, gabarito preliminar); Palmas 2014 (PDF escaneado); 5 de Matemática da Luís Correia (texto corrompido/fora do edital); 4 de INF com imagem faltante; 10 de LP com imagem faltante. As 5 de Informática da Luís Correia foram movidas para INF.
- Texto-base de LP: 8 provas preparadas; 70 questões de LP disponíveis.
- Endemias: 78 selecionadas de 87.
- Nada publicado, nada gravado no banco, nenhum merge.

### Antes de qualquer publicação
A Etapa 2 (`incorporar.py`, merge, PR, dry-run e publicação) só começa com GO do LUAN.

### Próximo comando
```bash
cd /mnt/ssd/work/copese-acs
# aguardar GO para a Etapa 2
```

### A fazer na Etapa 1
- [x] Revisão de saúde dos lotes 01-06 concluída.
- [x] Habilitar INF e LP em `validar_lote.py` e em `ASSUNTOS.md` (Informática = `subjects[1]`, Português = `subjects[0]`).
- [x] Extrair o texto-base dos PDFs de Português para campo próprio do enunciado.
- [x] Triar as 87 questões de Endemias pelo edital do ACS (após excluir Demerval 2017): 78 selecionadas, 9 fora.
- [x] Deixar de fora anuladas, Oeiras/União 2022 (preliminar), Palmas 2014 (escaneado), questões quebradas ou com figura faltante.

## Etapas seguintes (não iniciar sem GO)
- Etapa 2: `incorporar.py`, merge com a base, PR, dry-run do conteúdo e publicação.
- Etapa 3: revisão dos comentários fracos do ACS.
- Etapa 4: limpeza do Google Cloud.
- Etapa 5: lista para decisão do LUAN.
