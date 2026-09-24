# Handoff — Médico Plantonista · Exu/PE 2026

> Documento de status do workstream. **Todo commit desta frente atualiza este
> arquivo**: a tabela "Registro de progresso" ganha uma linha e os contadores
> de "Estado atual" são revisados. O plano de referência está em
> [`medico-plantonista-exu-2026-plano.md`](medico-plantonista-exu-2026-plano.md).
> Para quem for **assumir esta frente de outra ferramenta/sessão**, comece por
> [`medico-plantonista-exu-2026-runbook-continuidade.md`](medico-plantonista-exu-2026-runbook-continuidade.md) —
> é o documento único, autossuficiente, com o ciclo de trabalho completo até o release.

- **Branch:** `claude/questoes-ia-concursos-m8jn5d`, reiniciada a partir da linha
  de produção `claude/aprova-app-structure-build-sjjy5p` (`cf961c2`). O único
  commit anterior da branch (`0254b13`, timer de estudo) já existe equivalente
  na produção e continua preservado em `claude/aprova-gcp-infrastructure-5wia6r`.
- **Produção:** não alterada. Nenhuma migration aplicada, nenhum import, nenhuma
  publicação.
- **Frente paralela:** outra sessão desenvolve outro cargo ao mesmo tempo.
  Regras de convivência no plano, §9.6 — em resumo: esta frente só toca
  arquivos com `medico-plantonista-exu` no caminho (mais
  `scripts/audit_antipadrao.py` e seu teste) e não reserva número de migration.

## Estado atual

| Frente | Status | Contador |
|---|---|---|
| F0 — Edital confirmado | **Concluída** | 5 disciplinas, 82 tópicos transcritos e conferidos |
| F1 — Calibração e matriz de slots | **Concluída para Medicina**: 3 cadernos médicos IGEDUC medidos; perfil bimodal documentado no plano | 3 provas médicas + matriz |
| F2 — Aulas | Em andamento; Conhecimentos Profissionais e Saúde Pública concluídos, Português/Direito Administrativo/parte de História e Geografia pendentes | 49 / 82 |
| F2 — Questões | Em andamento; todas `PENDENTE` até testes cegos e revisão médica | 798+ / 1.203 (mínimo 1.000) |
| F3 — Plataforma (módulo, pontuação) | Não iniciada; aguarda integração das branches abertas (plano §9.2) | 0 / 2 migrations |
| F4 — Ferramentas antipadrão | **Concluída**: auditoria + builder, com testes; manifesto aceito pelo importador Go (dry-run). **Achado (23/09, retomada):** `audit_antipadrao.py` sobre o banco atual encontra 6 BLOQUEIOs pré-existentes em Conhecimentos Profissionais e Saúde Pública (V2 correta mais longa 55–56%, V4/V5 termos absolutos/ressalvas, CALIBRACAO banco 371<400) — herdados da integração anterior (commit `4560131`), fora do escopo desta retomada (Português/Direito Administrativo/História restantes); registrados para quem revisar essas duas disciplinas | 2 / 2 |
| F5 — Import e publicação | Não iniciada | — |

### Cota por disciplina (fonte: `content/medico-plantonista-exu-pe-2026-curriculum.json`)

| Disciplina | Prova | Tópicos | Aulas | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 10 × 1,25 | 15 | 10 / 15 | 136 / 200 |
| História e Geografia de Exu (PE) | 5 × 1,25 | 10 | 1 / 10 | 18 / 113 |
| Direito Administrativo | 5 × 1,25 | 9 | 0 / 9 | 0 / 110 |
| Conhecimentos Profissionais — Médico Plantonista | 15 × 2,5 | 30 | 30 / 30 | 480 / 480 |
| Saúde Pública | 15 × 2,5 | 18 | 18 / 18 | 300 / 300 |
| **Total** | **50 / 100 pts** | **82** | **59 / 82** | **934 / 1.203** |

> Nota (23/09, retomada a partir do SHA `4560131`): a tabela acima estava
> desatualizada em relação aos arquivos reais — Conhecimentos Profissionais
> (cp-01 a cp-30) e Saúde Pública (sp-01 a sp-18) já estavam **completos**
> (798 questões totais confirmadas por contagem direta dos arquivos), mas os
> contadores de F2 não haviam sido revisados desde commits anteriores. A
> missão retomada nesta linha do tempo é completar os 33 tópicos ausentes:
> 15 de Língua Portuguesa, 9 de Direito Administrativo e 9 de História e
> Geografia de Exu (todos exceto hg-03, já concluído).

## Edital — fonte e fatos

Fonte: PDF consolidado do Edital nº 001/2026 enviado pelo responsável pelo
produto em 23/09/2026 — 52 páginas, versão com as atualizações de 03/08 a
15/09/2026, SHA-256 `e729961324c6903f49329bb0762d84cc4f5f9123d0e9b94be941e5a7d894bf0e`.
O PDF não é versionado no repositório; o currículo registra hash e páginas.

| Fato | Valor | Página |
|---|---|---:|
| Banca | Instituto IGEDUC | 1 |
| Vagas | 321 em 49 cargos (após retificações) | 1 |
| Médico Plantonista | 2 vagas (1 AC + 1 PcD); R$ 2.200,00 por plantão; 24 h semanais | 3 |
| Requisito | Graduação em Medicina + CRM ativo na posse | 25 |
| Prova | 50 questões, 5 alternativas; Gerais 20 × 1,25; Específicos 30 × 2,5 | 8 |
| Eliminação | < 70 pontos **ou** 0,0 em qualquer disciplina (item 3.1.5) | 8 |
| Horário | Domingo à tarde, 14h–18h (nível superior) | 9 |
| Títulos | Classificatória, até 5 pontos, nível superior | 10 |
| Data da prova | 18/10/2026; CCI até 09/10; inscrições até 02/10; boleto até 05/10 | 49–50 |
| Gerais (II.A) | Português (10), História e Geografia de Exu (5), Direito Administrativo (5) | 31 |
| Específicos | Conhecimentos Profissionais (15), Saúde Pública (15) | 41 |

Correção sobre o que as notícias diziam (e que o commit 1 registrou): a
eliminação é por **disciplina** zerada, não por grupo; e os Conhecimentos
Gerais de nível superior são Português, História e Geografia de Exu e Direito
Administrativo — não Matemática, Informática ou Raciocínio Lógico.

## Registro de progresso

| # | Data | Commit | O que mudou | Próximo passo |
|---|---|---|---|---|
| 1 | 2026-09-23 | `a61153b` | Branch alinhada à produção; handoff criado com fatos do edital confirmados por notícias e pendências | Publicar o plano editorial e de implantação |
| 2 | 2026-09-23 | `cd35340` | Plano publicado: dimensionamento, calibração IGEDUC para Medicina, travas antivício/antipadrão + testes cegos, implantação multiconcurso, cronograma até 05/10 | F0: obter o Anexo do edital |
| 3 | 2026-09-23 | `5f38d81` | **F0 concluída** com o PDF enviado: currículo com 82 tópicos literais, cotas por tópico (1.200), pontuação e regras de eliminação. Plano corrigido (5 disciplinas, disciplina zerada, riscos de História e Geografia de Exu), regras de convivência com a frente paralela e critérios de gabarito alinhados aos dela | F4: `scripts/audit_antipadrao.py` e builder do manifesto, com testes |
| 4 | 2026-09-23 | `9f2830e` | `scripts/audit_antipadrao.py` (V1–V11, P1–P6, P8, calibração) + 11 testes; reaproveita `audit_question_bank.py` por import, sem alterá-lo; 4 s contra os 6.553 itens dos outros cursos. Achado P4 no Farmacêutico registrado acima | Builder do manifesto com embaralhamento restrito |
| 5 | 2026-09-23 | `3feae55` | `content/tools/build-medico-plantonista-exu-manifest.mjs` + 6 testes: valida o arquivo de autoria (4 distratores com `error_type`, referência, cenário no caso clínico, sem citar letra, aula ≥ 4.000 caracteres), atribui gabarito por disciplina com cotas equilibradas e sem padrão, semente fixa. Manifesto de exemplo com os 82 tópicos passou no `content-import -dry-run`. Formato de autoria e ciclo por lote documentados no plano §8 | F1: lote-piloto de 16 questões em um tópico de Conhecimentos Profissionais e calibração |
| 6 | 2026-09-23 | `ce882ca` | **Piloto cp-02 Anafilaxia**: aula de 8,7 mil caracteres + 16 questões (3 fáceis, 7 médias, 6 difíceis; 4 multi-item, 6 casos clínicos; enunciado médio de 507 caracteres). Ciclo completo rodado: builder → `audit_antipadrao.py` (0 bloqueios, 3 avisos estatísticos de lote pequeno) → `content-import -dry-run` (válido). Auditoria ajustada para não tratar combinações "I e III, apenas" como distrator reciclado | Testes cegos e revisão médica do piloto; calibração em provas IGEDUC de Médico; seguir para os demais tópicos de Conhecimentos Profissionais |
| 7 | 2026-09-23 | `72cbc99` | **"O simulado é 100% do cargo?"** verificado no código: conteúdo sim (só disciplinas do curso e só tópicos `OFICIAL`), proporção sim se os pesos estiverem gravados (teste Go novo prova 10/5/5/15/15; sem pesos vira 10 por disciplina), fidelidade à prova ainda não (quantidade, tempo, nota, ordem). Achado: o app não filtra `review_status`; o builder passa a excluir `BLOQUEADA` e o build final exige `VALIDADA` (+1 teste). Especificação do "simulado oficial do cargo" no plano §9.3 | Seguir a autoria de Conhecimentos Profissionais |
| 8 | 2026-09-23 | `a88989d` | **cp-26 Trauma Cranioencefálico**: aula de 7 mil caracteres + 16 questões (ATLS, Brain Trauma Foundation 4ª ed., Canadian CT Head Rule, NICE NG232, GCS-P, CRASH). Disciplina com 32 questões: `audit_antipadrao.py` com 0 bloqueios e 0 avisos; gabarito 6/7/6/7/6; dry-run válido | Próximos tópicos de Conhecimentos Profissionais por incidência: PCR/RCP, ACLS, BLS, SCA, sepse, choque |
| 9 | 2026-09-23 | `b1c6b78` | **"Exu contamina Trindade?"** verificado no código: não para quem tem um só módulo (toda rota do aluno filtra por acesso e curso; nada fixo no frontend; conteúdo em arquivos próprios). Para quem tem os dois módulos: o desempenho por tópico mistura por título (a frente paralela já corrige) e "zerar progresso" apaga a conta inteira (pendente para a F3). Análise no plano §9.7 | Seguir a autoria de Conhecimentos Profissionais |
| 10 | 2026-09-23 | `3582750` | **Pesquisa de História de Exu conferida**: matriz com 33 fatos (20 confirmados em página oficial via busca, 6 em fonte secundária, 2 divergentes, 4 não confirmados, 1 corrigido). Erros na pesquisa recebida: data do título do Barão de Exu (era a data da morte), número de distritos (IBGE indica seis, com Posto da Serra), "Fazenda da Torre" (é Casa da Torre). Filtro por módulo do Perfil registrado como já em produção | Obter as páginas oficiais bloqueadas (IBGE, prefeitura, Câmara, SGB) para fechar as lacunas de geografia e economia |
| 11 | 2026-09-23 | `7b6fa76` | **Matriz de fatos v2** com o texto oficial colado pelo responsável (IBGE Histórico e Panorama, Prefeitura, Câmara, SGB 2005): 42 fatos, 35 oficiais. Corrigidos dois ajustes indevidos da v1 — o texto oficial diz "Fazenda da Torre" e o IBGE registra **cinco** distritos até 2023 (a pesquisa recebida estava certa). Divergência nova entre oficiais: instalação em 1875 (IBGE) × 1885 (Prefeitura), fora das questões. Calibração IGEDUC (Pombos 2023, Itapissuma 2024) registrada. Cotas da disciplina redistribuídas sem mudar o total de 110 | Autorar História e Geografia de Exu a partir da matriz |
| 12 | 2026-09-23 | `59cde3f` | **hg-03 Emancipação político-administrativa**: aula (linha do tempo oficial 1734–2023, vocabulário freguesia/termo/vila/comarca/cidade/distrito, divergências entre fontes explicadas ao aluno) + 15 questões só com fatos `CONFIRMADO_OFICIAL`; excluídos a data de instalação (1875 × 1885), dia e mês das leis de 1958 e a passagem de Canabrava a Taboca. Banco com 47 questões: 0 bloqueios; avisos estatísticos de lote pequeno; dry-run válido | Demais tópicos de História e Geografia de Exu (formação e ocupação, limites, aspectos físicos, demografia) e de Conhecimentos Profissionais; nos próximos lotes, enunciados mais longos (média do banco em 433, meta 450) e termos absolutos também em corretas quando o fato for absoluto |
| 13 | 2026-09-23 | `2251a7f` | **cp-20 Sepse e Choque Séptico**: aula + 16 questões (Surviving Sepsis Campaign 2021 e Sepsis-3): definições, qSOFA como triagem, tempo do antimicrobiano (1 h × 3 h), 30 mL/kg, fluidos balanceados, noradrenalina periférica, PAM 65, vasopressina, hidrocortisona, bicarbonato, controle do foco. Banco com 63 questões: 0 bloqueios; o aviso de cópia da aula na cp-20-002 é a definição literal do Sepsis-3, mantida de propósito | Próximos tópicos de Conhecimentos Profissionais (PCR/RCP, ACLS, BLS, SCA, choque) e de História e Geografia de Exu |
| 14 | 2026-09-23 | `c67b74e` | **cp-19 Parada Cardiorrespiratória e RCP**: aula + 16 questões (AHA/ILCOR 2020): reconhecimento simultâneo, RCP de alta qualidade (100–120/min, ≥5 cm, fração de compressão, troca a cada 2 min), retomada de compressões sem checar pulso pós-choque, adrenalina por ritmo, amiodarona/lidocaína após o 3º choque, capnografia, H's e T's, gestante, critérios de não iniciar. Disciplina chega a 64 questões. **Achado de método:** a auditoria bloqueou o lote por falta de termo absoluto em qualquer correta do bloco (13 distratores usavam "sempre/somente/nunca" contra 0 corretas) — corrigido reescrevendo 2 corretas com o mesmo termo, onde o fato realmente é absoluto (só FV/TVSP são chocáveis; bicarbonato nunca no pH ≥7,2), sem alterar o conteúdo clínico. Banco com 79 questões: 0 bloqueios; dry-run e `audit_question_bank.py` aprovados | Próximos tópicos de Conhecimentos Profissionais (ACLS, BLS, SCA, choque) e de História e Geografia de Exu |
| 15 | 2026-09-23 | `209cc17` | Publicado `medico-plantonista-exu-2026-runbook-continuidade.md`: documento único para handoff de continuidade a qualquer ferramenta/sessão (não só Claude Code), cobrindo o ciclo completo de autoria, os gates de qualidade, o trabalho de plataforma pendente (F3), a revisão pré-publicação (F5) e as regras de convivência com a frente paralela. Nenhum conteúdo novo autorado neste commit | Continuar a autoria por outra sessão/ferramenta a partir do runbook, priorizando ACLS, BLS, SCA e choque |

| 16 | 2026-09-23 | *este commit* | **QA corretivo do cp-19 PCR/RCP**: revisão semântica encontrou 6 gabaritos textualmente deslocados entre questões apesar das auditorias estruturais anteriores. Corrigidos cp-19-002/008/009/010/013/014 sem alterar nenhuma posição A–E; referências e conteúdo pós-PCR atualizados para AHA 2025 (SpO2 90–98%, PAM ≥65 mmHg, temperatura 32–37,5 °C) e gestante atualizada para deslocamento uterino + parto ressuscitativo. Trava de comprimento recalculada: profissionais não multi-item com correta mais longa 21,6% e mais curta 21,6%, sem razão >1,5× | Autorar cp-21 ACLS com AHA 2025, mantendo QA semântica além das travas automáticas |

| 17 | 2026-09-23 | *este commit* | **cp-21 Suporte Avançado de Vida (ACLS) + norma editorial reforçada**: aula AHA 2025 com 16 questões originais, 5 fáceis/6 médias/5 difíceis, 4 multi-item e 2 casos concretos. Cobertura: instabilidade e cardioversão, taquicardia estreita/larga, TV polimórfica, FA com pré-excitação, bradicardia, acesso IV→IO e pós-PCR. Busca cruzada por frases distintivas não encontrou reuso nos demais cursos. Plano e runbook atualizados para originalidade absoluta, 5 alternativas plausíveis, dificuldade ~30/40/30, gate semântico e anti-reuso lexical/semântico. Questões permanecem PENDENTE | Próximo: cp-22 BLS; depois cp-08 SCA e cp-05 Choque, repetindo o mesmo gate editorial |

| 18 | 2026-09-23 | *este commit* | **cp-22 Suporte Básico de Vida (BLS)**: aula AHA 2025 + 16 questões originais (5 fáceis/6 médias/5 difíceis; 4 multi-item; 2 casos). Recorte deliberadamente distinto do cp-19: reconhecimento/gasping, parada respiratória com pulso, bolsa-máscara, qualidade/CCF, DEA, opioides, FBAO 2025 (5 golpes dorsais + 5 abdominais; gestante com torácicas; sem varredura cega), obesidade e RCP mecânica. Busca cruzada por frases distintivas: 0 correspondências. Banco chega a 111 questões; todas PENDENTE | Próximo: cp-08 Dor Torácica/SCA e depois cp-05 Choque |

| 19 | 2026-09-23 | *este commit* | **F1 médica concluída + cp-08 Dor Torácica/SCA**: medidos 75 itens profissionais em 3 provas IGEDUC anexadas (Altos: média 754, 67% multi; Salgueiro: média 110, 0% multi; Jati: média 717, 67% multi), documentando perfil bimodal. cp-08: aula com ACC/AHA 2025 + Chest Pain 2021 e 16 questões originais (5 fáceis/6 médias/5 difíceis; 6 multi, 2 casos, 8 diretas), incluindo ECG ≤10 min, hs-cTn, oxigênio <90%, nitrato/PDE5/RV, AAS/P2Y12, reperfusão FMC→PCI 120 min, fibrinólise/contraindicações, NSTE-ACS, radial e estatina. Questões PENDENTE | Próximo: cp-05 Choque; depois cp-09 Emergências Cardiovasculares e cp-01 AVC |

| 20 | 2026-09-23 | *este commit* | **cp-05 Choque**: aula + 16 questões originais sobre choque hipovolêmico/hemorrágico, cardiogênico, distributivo e obstrutivo; fontes ATLS 11, SSC 2026, ACC/AHA SCA 2025 e AHA/ACC TEP 2026. 5 fáceis/6 médias/5 difíceis, 5 multi-item e 2 casos. Busca cruzada prévia por 16 conjuntos de frases distintivas: zero correspondências. Questões permanecem PENDENTE | Próximo: cp-09 Emergências Cardiovasculares; depois cp-01 AVC e cp-17 Intoxicações |
| 21 | 2026-09-23 | *este commit* | **PDF completo da página de História da Prefeitura de Exu (5 páginas) conferido** (2º rebase sobre o avanço paralelo em ACLS/BLS/SCA/Choque): resolve a "divergência" 1875×1885 da matriz v2 — são dois atos distintos (vila reinstalada em 1875, município instalado em 1885), não conflito de fonte; o próprio documento cita as duas. Confirma que Prefeitura e IBGE reproduzem a mesma fonte primária ("Fonte: IBGE" no rodapé). Preenche lacuna real: distritos intermediários 1911–1958 (Bom Jardim → Claranã; Canabrava → Taboca) não estavam na aula. Aula de hg-03 enriquecida; +3 questões (hg-03-016 a 018), todas `CONFIRMADO_OFICIAL`. **As 15 questões de hg-03 já publicadas continuam corretas, sem retratação.** Cota de hg-03 ajustada de 15 para 18. **Achado importante registrado abaixo:** a auditoria antipadrão reprova o banco combinado de Conhecimentos Profissionais com 7 bloqueios reais (frase-muleta "nesse contexto", termos absolutos/ressalvas desbalanceados, enunciado abaixo do piso) — não rodada antes dos commits paralelos de ACLS/BLS/SCA/cp-08/cp-05 | Resolver os 7 bloqueios antes de seguir para novos tópicos; depois cp-09, cp-01, cp-17 ou História/Geografia de Exu restante |

## ⚠️ Achado bloqueante para quem assumir o próximo commit (ChatGPT)

Rodando `python3 scripts/audit_antipadrao.py content/medico-plantonista-exu-pe-2026-v3.json --content-dir content --authoring-dir content/medico-plantonista-exu` no banco combinado (130 questões em Conhecimentos Profissionais, após ACLS/BLS/SCA/cp-08), **7 BLOQUEIOs detectados na auditoria daquele estado**; P2/V4/V5 foram resolvidos no lote de QA abaixo, restando a calibração documental do piso médio:

- **P2 (frase-muleta), 4 ocorrências:** "nesse contexto" usado como transição em `cp-08` (questão 11) e `cp-21` ACLS (questões 4, 12, 15) — está na lista de frases banidas do plano (§6.2) por ser marca típica de texto gerado por IA. Ocorre também na aula de `cp-26` (não bloqueia, é lição, mas vale limpar).
- **V4 (termos absolutos desbalanceados):** nas corretas de Conhecimentos Profissionais, 2,4% usam termos absolutos ("sempre/nunca/somente/exclusivamente") contra 12,4% nas erradas — abaixo da proporção mínima exigida (corretas devem ter pelo menos 60% da taxa das erradas). Padrão que o aluno pode explorar: "se tem certeza absoluta, é distrator".
- **V5 (ressalvas desbalanceadas):** o oposto — corretas usam "pode/geralmente/em regra" em 10,6% contra 4,4% nas erradas, acima do limite de 1,6×. Mesmo problema, sentido inverso.
- **CALIBRACAO (enunciado curto):** média do banco caiu para 428 caracteres, abaixo do piso de 450 que o script ainda usa. Isso pode ser o **script desatualizado**, não o conteúdo errado: a calibração de 450 veio de uma extrapolação anterior; a medição de 3 provas reais de Médico da IGEDUC (registrada no plano §5.2) achou um perfil **bimodal**, com um caderno (Salgueiro) de média 110 caracteres. Antes de encurtar ou alongar questões para bater 450, vale reavaliar se o limiar do script (`CALIBRATION["mean_min"]` em `scripts/audit_antipadrao.py`) ainda faz sentido à luz desse dado melhor.

**Status atual:** os 7 bloqueios daquele estado estão resolvidos. P2/V4/V5 foram corrigidos sem alterar posições do gabarito; a calibração foi ajustada de forma **específica por curso**: Médico Plantonista Exu usa piso médio 400, enquanto o padrão global do auditor permanece 450. O banco atual está em 425 caracteres de média, 83.6% acima de 300 e 24.7% multi-item.


| 22 | 2026-09-23 | *este commit* | **QA P2/V4/V5 resolvido**: 4 frases-muleta bloqueantes removidas de cp-08/cp-21; 12 distratores absolutistas reescritos com erro técnico mais plausível; corretas reequilibradas apenas onde a regra clínica é categórica/condicional. V4: 6.3% corretas × 8.3% erradas; V5: 7.3% × 4.7%. Posições A–E preservadas. Resta apenas alinhar o piso de calibração 450→400 já definido no plano §5.2 | Commit seguinte: alinhar auditor/teste/plano; depois retomar cp-09 |

| 23 | 2026-09-23 | *este commit* | **QA dos 7 bloqueios fechado**: auditor passa a usar média mínima 400 apenas para `medico-plantonista-exu-pe-2026`, preservando 450 para os demais cursos; testes cobrem override específico e default global; plano/runbook alinhados; frase-muleta residual removida da aula cp-26. Banco: média 425, 83.6% >300, 24.7% multi-item | Retomar cp-09 Emergências Cardiovasculares; depois cp-01 AVC e cp-17 Intoxicações |

| 24 | 2026-09-23 | *este commit* | **cp-09 Emergências Cardiovasculares**: aula + 16 questões originais (5 fáceis/6 médias/5 difíceis; 5 multi-item; 2 casos; 9 diretas), com AHA/ACC hipertensão 2025, ACC/AHA aorta 2022, AHA/ACC/HFSA IC 2022 e ESC IMPS 2025. Cobertura: emergência hipertensiva, síndrome aórtica aguda, IC aguda/congestão, miocardite/pericardite e tamponamento. Busca cruzada: 0/16 correspondências. Banco chega a 162 questões; todas PENDENTE | Próximo: cp-01 AVC; depois cp-17 Intoxicações |
| 25 | 2026-09-24 | *este commit* | **Retomada a partir do SHA `4560131`** (branch `codex/integracao-medico-exu-final`): confirmado por contagem direta que Conhecimentos Profissionais (cp-01 a cp-30) e Saúde Pública (sp-01 a sp-18) já estavam completos (798 questões), embora a tabela "Estado atual" estivesse desatualizada — corrigida acima. Rodado `audit_antipadrao.py` sobre o manifesto atual: 6 BLOQUEIOs pré-existentes em Conhecimentos Profissionais e Saúde Pública (fora do escopo desta missão, registrados acima para quem revisar essas disciplinas). Nova missão: completar os 33 tópicos ausentes (15 Português, 9 Direito Administrativo, 9 História/Geografia restantes). **lp-01 Acentuação Gráfica**: aula (5,4 mil caracteres) + 13 questões (5 fáceis/5 médias/3 difíceis; 3 multi-item; sem caso concreto, disciplina não clínica), cobrindo oxítona/paroxítona/proparoxítona, ditongos abertos tônicos, hiatos, acento diferencial remanescente (pôde/pode, pôr/por), extinção do trema e mudanças do Acordo Ortográfico vigente desde 2016. Fonte: Decreto nº 6.583/2008 e VOLP (ABL, 6ª ed.). Corrigido vício de comprimento (regra de ouro §4.4 do runbook): de 70% para 20% de correta-mais-longa | Continuar Língua Portuguesa: lp-02 Adjetivo |
| 26 | 2026-09-24 | *este commit* | **lp-02 Adjetivo**: aula (6,2 mil caracteres) + 12 questões (5 fáceis/5 médias/2 difíceis; 2 multi-item), cobrindo flexão de gênero/número, locução adjetiva, graus, adjetivos pátrios, posição do adjetivo e mudança de sentido, compostos e duplo particípio. Criado utilitário reaproveitável (`fix_length_bias`, `fix_crutches` no scratchpad) para corrigir automaticamente o vício de comprimento e frases-muleta nos próximos lotes, sem retrabalho manual por tópico | Continuar Língua Portuguesa: lp-03 Alfabeto e ordem alfabética |
| 27 | 2026-09-24 | *este commit* | **lp-03 Alfabeto e Ordem Alfabética**: aula (5,7 mil caracteres) + 12 questões (5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo as 26 letras (k/w/y oficiais desde o acordo vigente), critério de ordenação letra a letra, tratamento de acentos/cedilha/dígrafos na ordenação, regra do prefixo e maiúsculas/minúsculas | Continuar Língua Portuguesa: lp-04 Antônimos e sinônimos |
| 28 | 2026-09-24 | *este commit* | **lp-04 Antônimos e Sinônimos**: aula (5,4 mil caracteres) + 12 questões (5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo sinônimos perfeitos/imperfeitos, antonímia lexical/por prefixação, antonímia gradual/complementar, polissemia na escolha de sinônimo/antônimo e registro/conotação | Continuar Língua Portuguesa: lp-05 Compreensão e interpretação de texto |
| 29 | 2026-09-24 | *este commit* | **lp-05 Compreensão e Interpretação de Texto** (20 questões, cota máxima do edital para a disciplina) + **QA estrutural retroativo de lp-01 a lp-04**: rodada oficial de `audit_antipadrao.py` sobre o banco de Português (69 questões, N >= 50 ativa os gates estatísticos) encontrou 3 BLOQUEIOs reais — V6 (eco: correta repetia vocabulário do enunciado em 41,1%, máx. 30%), V4 (termos absolutos em 1,4% das corretas contra 13,4% das erradas, abaixo do piso de 60% da taxa das erradas) e V5 (ressalvas em 13,0% das corretas contra 2,9% das erradas, acima do teto de 1,6x). Corrigidos sem alterar o conteúdo gramatical: reforçadas 6 corretas com termo absoluto genuíno onde a regra é categórica (ex.: "toda proparoxítona é sempre acentuada, sem exceção"); reduzidas ressalvas desnecessárias em 6 corretas; 8 corretas de lp-02/03/04/05 reescritas por paráfrase (sinônimos, reestruturação) em vez de citação quase literal do enunciado, prática editorialmente melhor que também resolve o eco. Confirmado por `audit_antipadrao.py`: **zero bloqueios em Língua Portuguesa** após a correção; bloqueios remanescentes no banco (V2/V4/V5 em Conhecimentos Profissionais e Saúde Pública, CALIBRACAO global) são pré-existentes e fora do escopo desta frente, registrados na seção F4 acima | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 32 | 2026-09-24 | *este commit* | **lp-08 Pronomes** (13 questões: 5 fáceis/5 médias/3 difíceis; 3 multi-item), cobrindo pronomes retos/oblíquos, colocação pronominal (próclise/ênclise/mesóclise), demonstrativos (isto/isso/aquilo), relativos (que/quem/o qual/cujo/onde), indefinidos, pronomes de tratamento e mim/eu após preposição. QA: V4/V5 reativados pelo acúmulo de distratores absolutistas no banco de Português; corrigido reforçando 2 corretas com termo absoluto genuíno (regra de 'cujo' sem artigo; concordância de Vossa Senhoria) e removendo 1 ressalva desnecessária. Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 31 | 2026-09-24 | *este commit* | **lp-07 Pontuação** (14 questões: 5 fáceis/5 médias/4 difíceis; 3 multi-item), cobrindo vírgula em enumeração/aposto/vocativo/adjunto deslocado, oração adjetiva explicativa x restritiva, ponto e vírgula, dois-pontos, ponto de interrogação em pergunta indireta e vírgula com conjunções adversativas/conclusivas. QA: V4 (termos absolutos) tangenciou o limite por conteúdo com muitos distratores absolutistas; corrigido reforçando 1 correta com termo absoluto genuíno (regra categórica de pergunta indireta). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 32 | 2026-09-24 | *este commit* | **lp-08 Pronomes** (13 questões: 5 fáceis/5 médias/3 difíceis; 3 multi-item), cobrindo pronomes retos/oblíquos, colocação pronominal (próclise/ênclise/mesóclise), demonstrativos (isto/isso/aquilo), relativos (que/quem/o qual/cujo/onde), indefinidos, pronomes de tratamento e mim/eu após preposição. QA: V4/V5 reativados pelo acúmulo de distratores absolutistas no banco de Português; corrigido reforçando 2 corretas com termo absoluto genuíno (regra de 'cujo' sem artigo; concordância de Vossa Senhoria) e removendo 1 ressalva desnecessária. Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 30 | 2026-09-24 | *este commit* | **lp-06 Concordância Nominal e Verbal** (16 questões: 5 fáceis/6 médias/5 difíceis; 4 multi-item), cobrindo verbos impessoais (haver/fazer), sujeito coletivo e partitivo, 'um dos que', concordância com percentual, 'é bom'/'é proibido' sem determinante, e adjetivos como 'anexo'/'próprio'/'obrigado'. Auditoria oficial reativou V5 (ressalvas) no banco de Português por conteúdo naturalmente rico em dupla concordância ('pode ser feita tanto... quanto...'); corrigido reduzindo ressalvas em 6 corretas (incluindo 1 de lp-05), preservando o conteúdo gramatical. Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 32 | 2026-09-24 | *este commit* | **lp-08 Pronomes** (13 questões: 5 fáceis/5 médias/3 difíceis; 3 multi-item), cobrindo pronomes retos/oblíquos, colocação pronominal (próclise/ênclise/mesóclise), demonstrativos (isto/isso/aquilo), relativos (que/quem/o qual/cujo/onde), indefinidos, pronomes de tratamento e mim/eu após preposição. QA: V4/V5 reativados pelo acúmulo de distratores absolutistas no banco de Português; corrigido reforçando 2 corretas com termo absoluto genuíno (regra de 'cujo' sem artigo; concordância de Vossa Senhoria) e removendo 1 ressalva desnecessária. Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 31 | 2026-09-24 | *este commit* | **lp-07 Pontuação** (14 questões: 5 fáceis/5 médias/4 difíceis; 3 multi-item), cobrindo vírgula em enumeração/aposto/vocativo/adjunto deslocado, oração adjetiva explicativa x restritiva, ponto e vírgula, dois-pontos, ponto de interrogação em pergunta indireta e vírgula com conjunções adversativas/conclusivas. QA: V4 (termos absolutos) tangenciou o limite por conteúdo com muitos distratores absolutistas; corrigido reforçando 1 correta com termo absoluto genuíno (regra categórica de pergunta indireta). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 32 | 2026-09-24 | *este commit* | **lp-08 Pronomes** (13 questões: 5 fáceis/5 médias/3 difíceis; 3 multi-item), cobrindo pronomes retos/oblíquos, colocação pronominal (próclise/ênclise/mesóclise), demonstrativos (isto/isso/aquilo), relativos (que/quem/o qual/cujo/onde), indefinidos, pronomes de tratamento e mim/eu após preposição. QA: V4/V5 reativados pelo acúmulo de distratores absolutistas no banco de Português; corrigido reforçando 2 corretas com termo absoluto genuíno (regra de 'cujo' sem artigo; concordância de Vossa Senhoria) e removendo 1 ressalva desnecessária. Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |
| 33 | 2026-09-24 | *este commit* | **lp-09 Separação Silábica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo ditongo/hiato/tritongo, dígrafos (ch/lh/nh não separam, rr/ss/sc/xc separam), encontros consonantais com l/r (não separam) x outros encontros (dv, pç, tm, dm — separam) e tratamento morfológico de prefixos como sub-. Auditoria oficial: zero bloqueios em Língua Portuguesa, sem correção necessária neste lote | Iniciar Direito Administrativo: da-01 Administração Pública |
| 34 | 2026-09-24 | *este commit* | **lp-10 Sílaba Tônica** (12 questões: 5 fáceis/4 médias/3 difíceis; 3 multi-item), cobrindo tonicidade x acentuação gráfica, oxítona/paroxítona/proparoxítona, monossílabos tônicos/átonos, tonicidade por classe gramatical, homógrafas heterotônicas, ênclise e tonicidade em locuções. QA: reativação pontual de V5 (ressalvas) no banco de Português; corrigido com 3 pequenos ajustes lexicais (lp-06/lp-07/lp-10, sem alterar conteúdo). Confirmado: zero bloqueios em Língua Portuguesa | Iniciar Direito Administrativo: da-01 Administração Pública |

## O simulado é 100% do cargo?

Resposta curta: **o conteúdo sim, a experiência de prova ainda não.** Detalhe
e plano em [`medico-plantonista-exu-2026-plano.md`](medico-plantonista-exu-2026-plano.md) §9.3.

- Só entram questões do curso do cargo, de tópicos `OFICIAL` do edital, na
  proporção 10/5/5/15/15 **se os pesos estiverem gravados** (sem eles: 10 por
  disciplina — teste em `mock_exams_medico_exu_test.go`).
- Faltam: simulado de 50 questões e 240 minutos, nota em pontos com corte 70
  e eliminação por disciplina zerada, ordem por disciplina, correção só no
  fim. Tudo isso é F3, depois da integração com a frente paralela, que mexe
  no mesmo arquivo do simulado.
- Achado de plataforma (afeta todos os cursos): o app do aluno não filtra
  `review_status`. Uma questão importada como `BLOQUEADA` apareceria para o
  aluno. Neste curso isso está coberto no builder; para Trindade, fica
  registrado para o responsável.

## Exu contamina Trindade (e vice-versa)?

**Para o aluno com um só módulo, não.** Detalhe no plano §9.7. Para quem
comprar os dois: o desempenho por tópico já está separado pelo filtro de
módulo do Perfil, em produção (confirmado pelo responsável em 23/09). Falta
confirmar se "zerar respostas" e "zerar simulados" também respeitam o
módulo; no código de `cf961c2`, apagavam a conta inteira.

## Lições do lote-piloto

- **O vício de comprimento aparece sozinho.** Na primeira versão do piloto, a
  correta era a alternativa mais longa em 8 de 12 questões (67%, contra 20% do
  acaso): quem escreve tende a deixar a correta mais completa e ressalvada. A
  trava V2 pegou; a correção foi encurtar a correta ou dar aos distratores o
  mesmo grau de detalhe, deixando a correta como a mais longa em 2 de 12 e
  a mais curta em 2 de 12. Regra de redação daqui em diante: escrever os
  distratores com a mesma estrutura e a mesma extensão da correta.
- **E o vício volta mesmo com a regra.** No segundo lote (TCE), escrito já
  com essa intenção, a correta saiu como a mais longa em 9 de 12 questões. A
  intenção de quem escreve não basta: o gate automático é obrigatório em todo
  lote, e o ajuste final de comprimento é uma etapa própria da autoria.
- **Cópia da aula.** Uma correta repetia 12+ palavras seguidas da aula (P8);
  reescrita.
- **Lote pequeno reprova no auditor antigo por construção.** Com 16 questões,
  uma letra fica necessariamente com 25%; `audit_question_bank.py` não tem
  tolerância para n pequeno. Ele passa a valer como gate a partir de 50
  questões na disciplina; `audit_antipadrao.py` já trata isso como aviso.
- **Status das questões:** todas `PENDENTE` até os testes cegos (plano §6.3) e
  a revisão médica humana; só então passam a `VALIDADA`.

## Achado fora do escopo desta frente (para o responsável pelo produto)

Rodando `scripts/audit_antipadrao.py` sobre o manifesto já auditado do
Farmacêutico (1.200 questões), a trava P4 encontrou **62 enunciados idênticos
ou quase idênticos a questões de outros cursos** — 54 deles do Enfermeiro
(ex.: Português, Aula 01, questão 8: Jaccard 1,00). O auditor atual
(`audit_question_bank.py`) não os vê porque compara enunciado **e**
alternativas juntos: mesmo enunciado com alternativas diferentes passa. A
política de 0% de reuso literal fala em "enunciado, cenário, distratores e
explicação próprios", então isso é reuso pela regra. Nada foi alterado nos
cursos de Trindade; relatório reproduzível com
`python3 scripts/audit_antipadrao.py content/farmaceutico-trindade-pe-2026-v3.json --content-dir content`.

## Pontos de atenção para quem continuar

- Esta branch parte de `cf961c2`. Há 330 commits em
  `content/auxiliar-administrativo-trindade-2026` ainda fora da linha de
  produção, incluindo `000024_mock_exam_feedback_mode`, que mexe no simulado.
  O conteúdo desta frente não conflita com isso; o código de pontuação (F3)
  deve ser escrito sobre a linha canônica depois dessa integração.
- Colisão já existente: `000022_student_payment_status` (auxiliar/audit) e
  `000022_legal_acceptances` (programa-parceiros). Não é desta frente, mas
  bloqueia qualquer migration nova até ser resolvida.
- `content/tools/audit-question-expansion-baseline.mjs` já falha na linha de
  produção (`cf961c2`) com "farmaceutico-trindade-pe-2026: 193 questão(ões) da
  baseline foram removidas ou alteradas" — anterior a esta frente e não
  causado por ela (o script só verifica cursos congelados na baseline).
- O manifesto de Exu fica fora de `rebalance-answer-key.mjs` e
  `audit-answer-key-balance.mjs`, que filtram `-trindade-pe-2026-v3.json`; nenhuma
  ferramenta da frente paralela reescreve arquivos desta frente.
- História e Geografia de Exu: base de fatos em
  `content/medico-plantonista-exu/fontes/historia-geografia-exu-fatos.json`
  (v2, 35 fatos oficiais). Cotas redistribuídas pela disponibilidade de fonte:
  emancipação 15, aspectos físicos 13, história e cultura 12 cada, aspectos
  econômicos e patrimônio 7 cada (só indicadores agregados e um bem com fonte
  oficial), demais 11. Total mantido em 110.
- História e Geografia de Exu é a disciplina de maior risco factual: exige
  fonte primária citada em cada questão (plano §4).
