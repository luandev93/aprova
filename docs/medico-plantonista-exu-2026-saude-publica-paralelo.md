# Handoff paralelo — Médico Plantonista Exu/PE 2026 — Saúde Pública

> Frente isolada de autoria dos tópicos `sp-*`. Base imutável de partida: `4cc0414e00c514035bacb58f08868aa16a660eaf`.
> Branch: `claude/medico-exu-saude-publica-paralelo`.
> Regra de concorrência: esta branch só cria/edita `content/medico-plantonista-exu/sp-*.json` e este handoff.
> Não altera currículo, manifesto principal, handoff/plano/runbook oficiais, scripts, builders, migrations, backend, frontend ou qualquer `cp-*`, `hg-*`, Português e Direito Administrativo.

## Status

| Tópico | Questões | Dificuldade | Formatos | Status |
|---|---:|---|---|---|
| sp-01 — Atenção Primária à Saúde | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-02 — Controle Social no SUS | 17 | 5 fácil / 7 média / 5 difícil | 13 padrão / 4 multi-item | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-03 — Determinantes Sociais da Saúde | 16 | 5 fácil / 6 média / 5 difícil | 12 padrão / 4 multi-item | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-04 — Estratégia Saúde da Família | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-05 — Humanização da Assistência em Saúde | 16 | 5 fácil / 6 média / 5 difícil | 9 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-06 — Lei nº 8.080/1990 | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-07 — Lei nº 8.142/1990 | 17 | 5 fácil / 7 média / 5 difícil | 12 padrão / 5 multi-item | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-08 — Lei nº 13.146/2015 (LBI) | 16 | 5 fácil / 6 média / 5 difícil | 9 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-09 — Pactos e Redes de Atenção à Saúde | 16 | 5 fácil / 6 média / 5 difícil | 9 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-10 — PNAB | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-11 — PNH | 16 | 5 fácil / 6 média / 5 difícil | 9 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-12 — Prevenção e Promoção da Saúde | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-13 — PNI | 17 | 5 fácil / 7 média / 5 difícil | 10 padrão / 4 multi-item / 3 casos | CONCLUÍDO — autoria PENDENTE de revisão global |
| sp-14 — Saúde Coletiva | 16 | — | — | PRÓXIMO |
| sp-15 a sp-18 | 68 | — | — | PENDENTE |

**Progresso desta frente:** 216 / 300 questões (72,0%); 13 / 18 aulas.

## Registro de commits

### 2026-09-23 — sp-01 Atenção Primária à Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-01-atencao-primaria-a-saude.json`.
- Aula robusta com definição e escopo da APS, papel na RAS, principal x exclusiva porta de entrada, universalidade/equidade/integralidade, territorialização/adscrição, cuidado centrado na pessoa, resolutividade, longitudinalidade, coordenação, integração com Vigilância em Saúde e relação APS–ESF.
- 17 questões originais, todas com `review_status: "PENDENTE"`.
- Distribuição cognitiva: **5 FACIL / 7 MEDIO / 5 DIFICIL**.
- Formatos: **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes principais: Portaria GM/MS nº 2.436/2017 (PNAB, consolidada no Anexo XXII da Portaria de Consolidação GM/MS nº 2/2017); Decreto nº 7.508/2011, arts. 8º–13; Portaria GM/MS nº 3.493/2024; página oficial de legislação da SAPS atualizada em 03/07/2026.
- Atualização normativa conferida: a Portaria nº 3.493/2024 alterou o cofinanciamento federal da APS, sem substituir a definição organizativa da PNAB; ESF segue como estratégia prioritária, não como sinônimo exclusivo de APS.
- Anti-reuso: comparação lexical por shingles de 5 palavras contra arquivos de Atenção Primária e expansões de Saúde Pública existentes no snapshot-base, abrangendo ACE, ACS, Farmacêutico, Enfermeiro e Técnico de Enfermagem; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**.
- Gate estrutural local: 17 IDs únicos; exatamente 4 distratores por questão; alternativas distintas; `error_type` presente; cenários completos nos casos clínicos; itens I/II em linhas próprias nos multi-item; zero citação de letra na explicação; zero frase-muleta bloqueada; aula > 4.000 caracteres.
- Problemas encontrados: os cursos existentes já exploram de forma direta longitudinalidade, coordenação, primeiro contato e resolutividade. Para evitar reaproveitamento superficial, o lote foi deslocado para diferenças cognitivas mais finas: principal x exclusiva porta, adscrição x barreira de acesso, frequência de consultas x longitudinalidade, referência x coordenação efetiva e integralidade x concentração de tecnologias.
- Nenhum import, publicação, migration ou alteração de produção foi realizado.

### 2026-09-23 — sp-02 Controle Social no SUS — este commit

- Criado `content/medico-plantonista-exu/sp-02-controle-social-no-sus.json`.
- Aula cobre conceito de controle social, Conselho x Conferência, paridade, autonomia dos segmentos, funcionamento, formulação/execução, transparência, prestação de contas, LC nº 141/2012, ouvidoria e coexistência com outros controles públicos.
- 17 questões originais, todas `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; formatos **13 padrao / 4 multi_item**.
- Fontes principais: Lei nº 8.142/1990; Resolução CNS nº 453/2012; LC nº 141/2012; Resolução CNS nº 765/2024 (Regimento atual do CNS); páginas oficiais do CNS sobre composição e Conferências, incluindo o processo da 18ª CNS.
- Separação de escopo: `sp-02` privilegia conceito e aplicação do controle social; o futuro `sp-07` ficará responsável pela leitura sistemática da Lei nº 8.142/1990, inclusive transferências intergovernamentais, evitando duplicar o banco.
- Anti-reuso: comparação de enunciados por shingles de 5 palavras contra os arquivos de Controle Social/Participação Social de ACE, ACS, Farmacêutico, Enfermeiro e Técnico de Enfermagem; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**. Maior similaridade: 0.8%.
- Gate local: IDs únicos; 4 distratores distintos por item; referências presentes; zero vazamento de letra; zero frase-muleta bloqueada; multi-itens formatados corretamente; distribuição cognitiva atingida sem reclassificação artificial.
- Problema editorial tratado: os bancos anteriores já cobriam diretamente “Conselho permanente”, “Conferência a cada 4 anos”, paridade e ouvidoria. O novo lote desloca a cobrança para conflitos institucionais, autonomia representativa, coexistência de controles, transparência substantiva e ciclo de planejamento/prestação de contas.
- Nenhum currículo, manifesto, script, builder, migration, backend/frontend ou produção foi alterado.

### 2026-09-23 — sp-03 Determinantes Sociais da Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-03-determinantes-sociais-da-saude.json`.
- Aula cobre conceito legal ampliado, art. 3º vigente da Lei nº 8.080/1990, inclusão de atividade física, causalidade não reducionista, equidade/iniquidade, vulnerabilidade, território, intersetorialidade, promoção da saúde, redes de apoio e avaliação distributiva de políticas.
- 16 questões originais `PENDENTE`: **5 FACIL / 6 MEDIO / 5 DIFICIL**; **12 padrao / 4 multi_item**.
- Fontes: Lei nº 8.080/1990 em redação vigente; Lei nº 12.864/2013; páginas oficiais de Equidade e Promoção da Saúde do Ministério da Saúde; BVS/MS; materiais oficiais de 2026 do Programa Brasil Saudável.
- Anti-reuso: comparação por shingles de 5 palavras contra módulos e expansões relacionados a DSS/saúde pública de ACE, ACS, Farmacêutico, Enfermeiro e Técnico de Enfermagem; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 3.8%.
- Ajuste editorial: bancos antigos já cobravam definições diretas de DSS, equidade, vulnerabilidade e intersetorialidade. O lote novo enfatiza inferência causal, interação exposição-proteção, média populacional x desigualdade interna, DSS na segurança terapêutica e diferença entre articulação intersetorial e transferência de responsabilidade.
- Gate local aprovado: schema, IDs, alternativas, referências, multi-itens, explicações sem letra e controle de comprimento.
- Nenhum arquivo fora do namespace permitido foi alterado.

### 2026-09-23 — sp-04 Estratégia Saúde da Família — este commit

- Criado `content/medico-plantonista-exu/sp-04-estrategia-saude-da-familia-esf.json`.
- Aula atualizada com distinção ESF x eSF, composição mínima, carga horária de 40 h, comparação eSF x eAP, territorialização, população vinculada, atuação domiciliar/comunitária, ACS, trabalho multiprofissional, eMulti, coordenação e organização da agenda.
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes atuais: páginas oficiais do Ministério da Saúde sobre Estratégia Saúde da Família, equipe de Saúde da Família, FAQ de composição/carga horária e atribuições, eAP e eMulti; Portarias GM/MS nº 2.436/2017 e nº 3.493/2024.
- Atualização conferida em setembro/2026: composição mínima da eSF mantém médico, enfermeiro, auxiliar/técnico de enfermagem e ACS; membros da eSF com 40 h; ESF segue modelo prioritário; parâmetros atuais de pessoas vinculadas variam conforme porte municipal.
- Anti-reuso: comparação por shingles contra conteúdos existentes de APS, Saúde da Família e trabalho multiprofissional; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 1.4%.
- Gate local aprovado: schema, cenários, 4 distratores, IDs, multi-itens, referências, frases-muleta e comprimento. A primeira versão foi bloqueada por 4/7/6; `sp-04-005` foi corretamente classificada como FACIL pelo conteúdo cognitivo básico, fechando 5/7/5 sem reescrever a questão para forçar quota.
- Delimitação interna: composição/processo de trabalho ficaram em `sp-04`; `sp-10` ficará para leitura sistemática da PNAB e seus dispositivos.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-05 Humanização da Assistência em Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-05-humanizacao-da-assistencia-em-saude.json`.
- Aula atualizada com Lei nº 15.126/2025 (atenção humanizada como princípio expresso do SUS) e Lei nº 15.378/2026 (Estatuto dos Direitos do Paciente).
- Cobertura aplicada: acolhimento, risco, escuta, decisão compartilhada, recusa, confidencialidade, privacidade, acompanhante, comunicação, diretivas antecipadas, clínica ampliada, ambiência, cogestão, segurança e acessibilidade.
- 16 questões originais `PENDENTE`: **5 FACIL / 6 MEDIO / 5 DIFICIL**; **9 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: Leis nº 8.080/1990, 15.126/2025 e 15.378/2026; Portaria nº 1.820/2009 consolidada; HumanizaSUS/BVS; Portaria GM/MS nº 10.273/2026.
- Delimitação interna: `sp-05` foca assistência e direitos aplicados; `sp-11` ficará para princípios, método, diretrizes e dispositivos da PNH de forma sistemática.
- Anti-reuso: **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80** contra módulos existentes de Humanização e expansões relacionadas; maior similaridade 6.5%.
- Gate local aprovado. A primeira classificação saiu 4/6/6; `sp-05-006` foi ajustada para FACIL porque identifica diretamente confidencialidade/privacidade, sem alteração textual para manipular quota.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-06 Lei nº 8.080/1990 — este commit

- Criado `content/medico-plantonista-exu/sp-06-lei-no-8-080-1990-lei-organica.json`.
- Aula baseada no texto consolidado vigente em setembro/2026, cobrindo fundamentos, campo de atuação, princípios, direção, competências interfederativas, participação privada e assistência terapêutica.
- Atualizações: saúde bucal e estoques (2023), atenção humanizada (2025), imunoterapia em PCDT de câncer (abril/2026) e Ceis/Ensceis (julho/2026).
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: Lei nº 8.080/1990 consolidada; Leis nº 14.572/2023, 14.654/2023, 15.126/2025, 15.379/2026 e 15.471/2026; Constituição Federal, arts. 196–200.
- Anti-reuso: **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80** contra bancos de Lei 8.080 e expansões correlatas; maior similaridade 8.3%.
- Gate local aprovado. A primeira classificação saiu 4/8/5; `sp-06-006` foi classificada como FACIL por exigir identificação direta de alteração legal.
- Delimitação: `sp-06` cobra literalidade/aplicação da Lei Orgânica; `sp-15` ficará para arquitetura sistêmica do SUS.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-07 Lei nº 8.142/1990 — este commit

- Criado `content/medico-plantonista-exu/sp-07-lei-no-8-142-1990.json`.
- Aula sistematiza os arts. 1º a 5º: Conferência/Conselho, CONASS/CONASEMS, paridade, regimento, alocações do FNS, repasse regular e automático, regra literal dos 70%, consórcios e os seis requisitos do art. 4º.
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **12 padrao / 5 multi_item**.
- Fontes: Lei nº 8.142/1990 (texto oficial Câmara/Planalto), Lei nº 8.080/1990, LC nº 141/2012 e informações atuais do FNS sobre transferências fundo a fundo.
- Atualidade: a aula separa a literalidade ainda vigente da Lei nº 8.142 da operacionalização contemporânea do financiamento, hoje também organizada por normas posteriores e blocos de manutenção/estruturação.
- Delimitação interna: `sp-02` ficou com controle social conceitual/aplicado; `sp-07` concentra leitura legal, relações entre artigos e transferências.
- Anti-reuso: comparação por shingles contra bancos de Lei 8.142, Controle Social e expansões correlatas; **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 6.9%.
- Gate local aprovado: 17 IDs, 4 distratores, referências, 5/7/5, multi-itens em linhas próprias, zero vazamento de letra e zero frase-muleta.
- Nenhum arquivo compartilhado, import, migration ou produção foi alterado.

### 2026-09-23 — sp-08 Lei nº 13.146/2015 (LBI) — este commit

- Criado `content/medico-plantonista-exu/sp-08-lei-no-13-146-2015-lbi.json`.
- Aula cobre modelo biopsicossocial, barreiras, avaliação, capacidade civil, curatela, consentimento, habilitação/reabilitação, atenção integral, comunicação acessível, acompanhante, atendimento fora de domicílio, planos privados, violência e prioridade em emergência.
- Atualizações: Lei nº 14.724/2023, Lei nº 15.249/2025, Lei nº 15.280/2025 e Lei nº 15.492/2026.
- 16 questões originais `PENDENTE`: **5 FACIL / 6 MEDIO / 5 DIFICIL**; **9 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: LBI atualizada no Planalto/Câmara, leis modificadoras e materiais oficiais do MDHC sobre avaliação biopsicossocial.
- Anti-reuso externo: buscas exatas e amplas no repositório por termos distintivos de LBI/deficiência retornaram 0 ocorrências nos resultados de busca de código.
- Anti-reuso interno: comparação lexical contra **117 enunciados de sp-01 a sp-07**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 1.6%.
- Gate aprovado: 16 IDs, quatro distratores, 5/6/5, cenários completos, multi-itens corretos, referências presentes, zero vazamento de letra e zero frase-muleta.
- Primeiras passagens bloquearam classificações superestimadas; `sp-08-010` e `sp-08-015` foram corretamente ajustadas para MEDIO, sem alteração do conteúdo jurídico.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-09 Pactos e Redes de Atenção à Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-09-pactos-e-redes-de-atencao-a-saude.json`.
- Aula separa o Pacto pela Saúde 2006 (Vida, Defesa do SUS e Gestão) da organização contemporânea das Redes de Atenção, evitando tratar prioridades históricas como agenda sanitária imutável.
- Cobertura de RAS: Região de Saúde, conteúdo mínimo, portas de entrada, continuidade, ordenação do acesso, CIT/CIB/CIR, Mapa da Saúde, RENASES, RENAME, integralidade, governança, escala e acessibilidade.
- 16 questões originais `PENDENTE`: **5 FACIL / 6 MEDIO / 5 DIFICIL**; **9 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: Portaria GM/MS nº 399/2006; Portaria GM/MS nº 4.279/2010; Decreto nº 7.508/2011; páginas oficiais atuais do Ministério da Saúde sobre regionalização e RAS–APS.
- Anti-reuso externo: buscas no repositório por RAS, Região de Saúde, Pacto pela Saúde, Pacto pela Vida, Pacto de Gestão, RENASES, RENAME e regionalização retornaram 0 ocorrências de código.
- Anti-reuso interno: comparação contra **133 enunciados de sp-01 a sp-08**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 4.0%.
- Gate local aprovado. A primeira passagem saiu 4/7/5; `sp-09-013` foi classificada como FACIL por cobrar distinção direta RENASES x RENAME.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-10 Política Nacional de Atenção Básica (PNAB) — este commit

- Criado `content/medico-plantonista-exu/sp-10-pnab.json`.
- Aula sistematiza PNAB: princípios/diretrizes, responsabilidades interfederativas, UBS, integração AB–Vigilância, territorialização, atribuições profissionais, ACS/ACE, gerente, educação permanente, demanda espontânea e relação com financiamento atual.
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: Portaria GM/MS nº 2.436/2017/Anexo XXII da Portaria de Consolidação nº 2/2017; Portarias nº 3.493/2024 e 7.799/2025; legislação e FAQ oficiais da SAPS atualizados até 2026.
- Delimitação interna: `sp-01` cobre atributos gerais da APS; `sp-04` cobre ESF aplicada; `sp-10` concentra estrutura normativa da PNAB.
- Anti-reuso externo: buscas por gerente de AB, UBS, integração Vigilância–AB, outras estratégias e educação permanente retornaram 0 resultados de código.
- Anti-reuso interno: comparação contra **149 enunciados de sp-01 a sp-09**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 16.0%.
- Gate local aprovado. A primeira passagem saiu 5/6/6; `sp-10-012` foi classificada como MEDIO por cobrar aplicação direta da recomendação sobre gerente.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-11 Política Nacional de Humanização (PNH) — este commit

- Criado `content/medico-plantonista-exu/sp-11-politica-nacional-de-humanizacao-pnh.json`.
- Aula concentra a arquitetura da HumanizaSUS: transversalidade, indissociabilidade atenção–gestão, protagonismo/corresponsabilidade/autonomia, método da tríplice inclusão, diretrizes e dispositivos.
- Cobertura aplicada: acolhimento, clínica ampliada, PTS, equipe de referência, apoio matricial, cogestão, GTH, ambiência, valorização do trabalhador, sistemas de escuta, visita aberta e memória do “SUS que dá certo”.
- 16 questões originais `PENDENTE`: **5 FACIL / 6 MEDIO / 5 DIFICIL**; **9 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes oficiais: HumanizaSUS Documento Base, Cadernos HumanizaSUS, cartilhas de Clínica Ampliada, Cogestão, Acolhimento e Ambiência; contexto legal atualizado pelas Leis nº 15.126/2025 e 15.378/2026.
- Delimitação interna: `sp-05` ficou com humanização assistencial e direitos do paciente; `sp-11` foca arquitetura político-metodológica da PNH.
- Anti-reuso externo: buscas por transversalidade, tríplice inclusão, cogestão, clínica ampliada, GTH, PTS, apoio matricial e ambiência retornaram 0 resultados de código.
- Anti-reuso interno: comparação contra **166 enunciados de sp-01 a sp-10**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 4.8%.
- Gate aprovado. A primeira passagem saiu 4/6/6; `sp-11-014` foi corretamente classificada como FACIL por exigir reconhecimento direto de dispositivos.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-12 Prevenção e Promoção da Saúde — este commit

- Criado `content/medico-plantonista-exu/sp-12-prevencao-e-promocao-da-saude.json`.
- Aula diferencia promoção e prevenção e cobre PNPS, determinantes, intersetorialidade, autonomia, prevenção primordial/primária/secundária/terciária/quaternária, rastreamento, sobrediagnóstico, estratégias populacional e de alto risco e avaliação.
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes: PNPS consolidada no Anexo I da Portaria de Consolidação nº 2/2017; páginas oficiais do Departamento de Promoção da Saúde e de Promoção da Saúde/Alimentação Adequada e Saudável, atualizadas até 2026; materiais do MS sobre rastreamento.
- Atualidade: página de publicações de Promoção da Saúde do Ministério da Saúde estava atualizada em 10/07/2026 e mantém prevenção de DCNT articulada a políticas públicas e fatores de risco populacionais.
- Anti-reuso externo: buscas por promoção, níveis de prevenção, PNPS, prevenção quaternária e atividade física retornaram 0 resultados de código.
- Anti-reuso interno: comparação contra **182 enunciados de sp-01 a sp-11**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**; maior similaridade 1.7%.
- Gate aprovado. A primeira passagem saiu 4/7/6; `sp-12-007` foi classificada como FACIL por cobrar definição direta de sobrediagnóstico.
- Nenhum arquivo fora do escopo paralelo foi alterado.

### 2026-09-23 — sp-13 Programa Nacional de Imunizações (PNI) — este commit

- Criado `content/medico-plantonista-exu/sp-13-programa-nacional-de-imunizacoes-pni.json`.
- Aula cobre organização do PNI, calendário dinâmico, atualização de esquemas, Rede/Cadeia de Frio, simultaneidade, contraindicações, CRIE, ESAVI, erros de imunização, cobertura, homogeneidade, oportunidade perdida e hesitação.
- 17 questões originais `PENDENTE`: **5 FACIL / 7 MEDIO / 5 DIFICIL**; **10 padrao / 4 multi_item / 3 caso_clinico**.
- Fontes atuais: Calendário 2026; Manual de Normas e Procedimentos 2024; Manual da Rede de Frio 2025; Manual CRIE; FAQ ESAVI/Erros 2026.
- Atualidade: notas técnicas de 2026 confirmam que estratégias podem ser ajustadas no decorrer do ano; o lote evita cristalizar estratégias temporárias.
- Anti-reuso externo: buscas por PNI, Rede de Frio, ESAVI, CRIE, cobertura, simultaneidade e erros retornaram 0 resultados de código.
- Anti-reuso interno: comparação contra **199 enunciados de sp-01 a sp-12**, com **0 duplicatas exatas e 0 quase-duplicatas ≥ 0,80**.
- Gate aprovado. A primeira passagem saiu 4/7/6; `sp-13-009` foi classificada como FACIL por cobrar a distinção direta entre temporalidade e causalidade em ESAVI.
- Nenhum arquivo fora do escopo paralelo foi alterado.

## Próximo passo

Autorar `sp-14 — Saúde Coletiva` com 16 questões.
