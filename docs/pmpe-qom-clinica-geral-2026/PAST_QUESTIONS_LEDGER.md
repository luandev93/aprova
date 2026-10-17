# Ledger de questões anteriores

**Atualização048:**410 referências,268 pareamentos históricos e zero aprovadas.97 questões completas;37 PMGO agora comentadas com185 análises,60 PMRN sem comentário. [Lote004](CLINICAL_REVIEW_BATCH_004.md) · [Bancas ampliadas](EXPANDED_BOARDS_RESEARCH.md). Contagens de checkpoints anteriores abaixo são históricas.


**Atualização checkpoint047:**350 referências e208 pareamentos históricos (61 primárias/147 espelhadas), zero verificadas/publicáveis. [PMRN2022](PMRN_STAGING.md) acrescenta80 referências:60 questões aproveitadas no manifesto bloqueado,10 Português pendentes e10 Raciocínio Lógico fora. Com PMGO há97 questões completas/485 alternativas estruturadas;130 itens com texto integral extraído. As contagens e afirmações de ausência de transcrição nos checkpoints abaixo são históricas.


Registros: 0. Não inserir linhas fictícias de exemplo no conjunto contado.

Campos mínimos: id, exam_id, source_type, board, year, institution, contest, position, specialty, exam, question_number, official_answer, final_answer, annulled, topic, subtopic, difficulty, source_url, source_document, verified_at, pmpe_match, clinical_currency, publication_permission_status; acrescentar current_medical_answer, permission_evidence e gate_evidence.

OFFICIAL_PAST_EXAM_VERIFIED somente com P1–P13 comprovados. Valores de licença: OFFICIAL_PUBLIC_SOURCE, LICENSED, REVIEW_REQUIRED, NOT_FOR_PUBLICATION. **OFFICIAL_PUBLIC_SOURCE descreve origem; não dispensa evidência de permissão de republicação comercial.** Sem permissão suficiente, corpus apenas. Anulada/desatualizada/duplicada não conta para mínimo líquido.

## Lote 002

50 referências individuais em [past-question-references.json](past-question-references.json); nenhuma contém texto integral de questão e nenhuma é countable. O contador found significa referência identificada por caderno/tipo/número, não item validado ou importável. 3 anuladas, 2 fora do edital e 8 Português pendentes. Verified/publishable continuam 0.

Respostas 11–13 foram confrontadas com definitivo apenas como gabarito histórico; isso não aprova condutas atuais. Os demais final_answer permanecem null até conferência individual. Clinical currency PENDING ainda não pertence aos quatro estados finais: é estado de revisão, exportação bloqueada.

Lote 003: 50 posições do gabarito histórico pareadas; 47 respostas A–E e 3 null/X. 40 temas CE candidatos. Estados de gates documentais são separados de VERIFIED/publicável; nenhum item aprovado. Sem stems/opções no repositório.

Lote 005: ledger soma 100 referências. UFPA usa gabarito PRELIMINAR, nunca final; anulações desconhecidas ficam null com revisão PENDING. 29 temas candidatos adicionais (25 CE/4 GS), sem current/match/rights aprovados. Todos countable=false.

## Checkpoint 007 — pareamento UFPA

100 referências permanecem sem aprovação. UFPA: 50 posições pareadas com definitivo espelhado, todas iguais ao preliminar, sem X na seção; confirmação primária/pareceres ainda pendentes. PMGO: 50 posições com definitivo primário. O corpus não ganhou questões novas neste lote. Onze testes de integridade; nova regra impede VERIFIED com gabarito final sem primária.

## Checkpoint 008 — estado atual

140 referências de pesquisa; 0 verificadas/publicáveis/inéditas. Distribuição candidata: CE 65, LP 28, GS 27, SP 1, HP 0; fora 14, desconhecidas 5. Cem posições pareadas com definitivo (50 primárias + 50 espelhadas). Novo caderno SES-PE Sanitarista 2018: 40 referências, 25 examinadas individualmente; gabarito desconhecido. Onze testes. Capacidade de 2.000 anteriores ainda NOT_DEMONSTRATED.

[Capacidade e cobertura](CAPACITY_REPORT.md). Blocos anteriores são histórico dos lotes.

## Checkpoint 009 — História PE

151 referências: 140 AOCP e 11 IAUPE para lacuna de HP. Todas permanecem sem aprovação. HP tem 11 candidatas, uma anulada; Q33 cultura classificada por conteúdo, e Q36/42/44 requerem revisão de aderência ampla. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas); quatro anuladas no corpus. Onze testes.

SRC-020–022; IAUPE excluída da calibração/predição AOCP. Questão anulada não conta; todos os direitos e revisão histórica/aderência pendentes. O símbolo primário NULA de Q36 é preservado em source_answer_key_symbol e normalizado para X no ledger.

## Estado atual — lote 011

151 referências; zero verificadas/publicáveis. CE 65, LP 28, GS 32, HP 11, SP 1 e 14 fora do escopo. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas). Mais 40 símbolos SES-PE transcritos de HTML pós-recursos em campos separados, sem final_answer. Seis referências em quarentena por anulação: quatro documentais e duas indicadas pelo espelho textual (SES Q9/Q35), primária pendente. Dezenove testes.

Este checkpoint substitui a codificação SES-PE do lote 008: a ordem das colunas havia trocado vários temas entre números. Q19 é o plano estadual excluído. Q11–15 obtidas apenas em espelhos HTML; outras 25 posições reconferidas por número no PDF espelhado. Transcrição textual de key não integra os 111 pareamentos definitivos. Não duplicar comuns por cargo ou tipos.

## Correção de aderência — lote 013

Matriz alvo prevalece sobre categorias genéricas de catálogo: SES Q13/18/26 → SP-03/05/06; Q20 estatuto fora. Estado atual: GS 29, SP 3, fora 15; 151 referências e zero aprovadas. Os totais do lote 011 eram provisórios e ficam substituídos.

## Ampliação 014

161 referências; HP 21 (10 AOCP 2024 tipo 02 Q11–20 e 11 IAUPE 2018). SRC-027 espelho textual com páginas/posições conhecidas; SRC-028 comentário preliminar só corrobora temas. Dez respostas null, anulações desconhecidas, todos os gates pendentes. Não duplicar tipos/cargos nem declarar calibração.

## Ampliação 017

173 referências, 162 AOCP + 11 IAUPE. Doze posições SES-SC Sanitarista tipo 01 adicionadas como candidatas GS/SP, sem key/primária. Dados e limites em [SES_SC_RESEARCH.md](SES_SC_RESEARCH.md). Não constituem calibração ou quantidade aprovada.

## Coleta ENARE — lote 022

Doze referências comuns AOCP Odontologia ENARE 2023/2024 (cinco GS/sete SP): 185 totais, 174 AOCP + 11 IAUPE; GS 41/SP 15. SP-01/02/04 recebem candidatas: 44/62 tópicos com candidatas (71,0%), 18 lacunas. Zero verificadas/publicáveis. [Auditoria](ENARE_RESEARCH.md).

Gabarito preliminar espelhado SRC-036 transcrito em preliminary_answer; final_answer/official_answer null, anulação PENDING. Guard novo impede qualquer preliminar de preencher campos finais, mesmo fora do estado de pareamento histórico. 38 testes. Não duplicar o bloco comum por profissão/tipo; não usar como calibração QOM. Caderno/key primários, definitivo, pareceres, direitos e atualização pendentes.

## Coleta PMDF — lote 023

Doze referências AOCP Administrativo tipo 02 (nove GS/três CE-20 legais): 197 totais, 186 AOCP + 11 IAUPE; GS 50, CE 68 (65 médicas + três legais). GS-13/17/18/21 e CE-20 recebem candidatas: 49/62 tópicos com candidatas (79,0%), 13 lacunas. Zero aprovadas. [Auditoria](PMDF_RESEARCH.md).

GS é match amplo sem contexto hospitalar; ECA/Maria da Penha não cobrem Estatuto da Juventude nem atualização completa. Respostas null, key/anulação/primária/direitos pendentes. CE-20 requer revisão normativa CURRENT para VERIFIED e admite NOT_APPLICABLE clínico; demais CE continuam exigindo clínica CURRENT. Duas regressões adicionais, 40 testes. SRC-041 é lead oficial ENARE, sem PDFs extraídos; não libera primária nem capacidade.

## Coleta médica ENARE — lote 024

Treze candidatas AOCP acesso direto tipo 04, SRC-042; 210 referências totais, 199 AOCP + 11 IAUPE. CE 81 (78 médicas/três legais). CE-12/18/19 recebem candidatas: 52/62 tópicos (83,9%), dez lacunas. Zero aprovadas.

Respostas null; primária, definitivo, anulações, direitos e revisão clínica independente pendentes. Não transferir o preliminar de Odontologia para este caderno, nem multiplicar tipos/programas. Caso clínico é somente uma característica candidata do texto, sem validação médica. [Auditoria](ENARE_RESEARCH.md).

## Ampliação e versões ENARE — lote 025

Doze referências adicionais (sete CE, três SP, duas GS): 222 totais, 211 AOCP + 11 IAUPE; CE 88 (85 médicas/três legais), SP 18, GS 52. Coleta em 53/62 tópicos (85,5%), nove lacunas; zero aprovadas. CE-15 recebe candidata ampla, sem comprovar suficiência.

Auditoria de versões [ENARE_RESEARCH.md](ENARE_RESEARCH.md): SRC-042/043 têm gabaritos sem versão oficial certificada e divergências. Nenhuma resposta promovida, anulação PENDING. SRC-044 é lead Médico Auditor SES-SC, sem posição/tipo, excluído das quantidades. Quarenta testes permanecem.

## Administração Hospitalar UFPA — lote 027

Dezesseis referências específicas AOCP adicionadas: 238 totais, 227 AOCP + 11 IAUPE; Gestão 68. GS-22 recebe candidatas; coleta em 54/62 tópicos (87,1%), oito lacunas, zero aprovadas. [Auditoria](UFPA_ADMIN_RESEARCH.md).

SRC-046 é caderno espelhado do edital administrativo 04/2016; tipo e data efetiva não identificados. SRC-047 é catálogo, sem documento de gabarito. Respostas null, anulação desconhecida; todos os gates pendentes. Não reutilizar o gabarito médico SRC-016, nem recontar o bloco comum entre cargos. Primária, definitivo próprio, direitos, revisão e deduplicação textual pendentes.

## Pareamento UFPA e coleta IFPB — lote 028

Dezesseis posições UFPA Administração Hospitalar pareadas com definitivo espelhado SRC-048, página 2, seção do cargo; 127 pareamentos históricos (61 primários, 66 espelhados). Sem X nessa seção, primária/pareceres pendentes; tipo não presumido. SRC-049 aponta rota AOCP legada id=104, que retornou 404; isso não comprova inexistência de arquivo.

Seis candidatas IFPB Enfermeiro tipo 01: cinco GS, uma SP. 244 referências totais, 233 AOCP + 11 IAUPE; GS 73/SP 19. GS-19 recebe candidata ampla de tecnologia aplicada ao trabalho em saúde, sem cobrir todos os subtemas. Coleta em 55/62 tópicos (88,7%), sete lacunas; zero aprovadas. SRC-051 não confirma versão/cargo/tipo, respostas finais null. [Auditoria](IFPB_RESEARCH.md).

## Infectologia SES-SC — lote 029

Nove candidatas específicas tipo 01: sete CE-14 e duas SP-05. 253 referências totais, 242 AOCP + 11 IAUPE; CE 95 (92 médicas/três legais), SP 21. CE-14 recebe candidatas: coleta em 56/62 tópicos (90,3%), seis lacunas. Zero aprovadas; pareamentos definitivos permanecem 127. [Auditoria](SES_SC_RESEARCH.md).

SRC-052 é espelho T0558058N, edital 001/2025; SRC-053 catálogo secundário 2026. Data efetiva null, respostas null, versão UNKNOWN e anulação PENDING. Não transferir key Sanitarista, Auditor ou outros tipos. Primária, definitivo próprio, direitos e revisão médica/normativa independente pendentes.

## Saúde Coletiva ENARE — lote 030

Oito candidatas SP específicas tipo 01 adicionadas: 261 referências totais, 250 AOCP + 11 IAUPE; SP 29. SP-08/09/10/11 recebem candidatas: coleta em 60/62 tópicos (96,8%), duas lacunas — HP-08 e GS-20. Zero aprovadas; pareamentos definitivos permanecem 127. [Auditoria](ENARE_RESEARCH.md).

SRC-054 espelhado, T1050013N, edital 04/2023, Saúde Coletiva; bloco comum Q1–20 não recatalogado. Q30/SP-08 e Q56/SP-10 são match amplo. Q56 precede a Portaria 3.005/2024: não comprova domínio da norma atual. Respostas null; primárias, definitivo próprio, anulações, direitos e revisão normativa independente pendentes.

## Médico Auditor SES-SC — lote 031

Sete candidatas específicas tipo 01: três GS e quatro SP. Corpus com 268 referências (257 AOCP + 11 IAUPE), zero aprovadas; 127 pareamentos definitivos. Coleta permanece 60/62 tópicos; HP-08 e GS-20 ainda sem candidatas. [Auditoria](SES_SC_RESEARCH.md).

SRC-055 é espelho do caderno; respostas null, versão UNKNOWN, anulação PENDING. Caderno/key primários, pareceres, data, direitos e revisão independente pendentes. Q37 trata risco genérico e Q49 licitação: menções a projeto nas alternativas não comprovam gestão de projetos em saúde. Sem inéditas antes do marco 1. CI lote 030 confirmado success; 43 testes.

## Lacunas e pareamento UFSCAR — lote 032

Corrigida a classificação PMPE tipo 02 Q13, de HP-05 para HP-08 após releitura de SRC-027; mesma referência, sem duplicação. Adicionada uma candidata GS-20, UFSCAR Administração Q33/SRC-056, com definitivo espelhado SRC-057, resposta histórica B. São 269 referências (258 AOCP + 11 IAUPE), 128 pareamentos definitivos (61 primários/67 espelhados) e zero aprovadas.

Coleta: 62/62 tópicos com candidatas, zero lacunas iniciais. Isso não demonstra suficiência, subtemas cobertos, frequência, capacidade ≥2.000 ou autorização de inéditas. HP-08 trata quilombos genéricos sob o bloco História PE; GS-20 trata PMBOK em concurso hospitalar, sem caso aplicado à saúde. Aderência regional/hospitalar e revisão independente pendentes. [Auditoria](GAP_REVIEW.md).

Tipo/data UFSCAR não presumidos; gates, primárias, pareceres, direitos e atualização permanecem pendentes. CI lote 031 confirmado success; 43 testes. Próxima frente: validação documental e revisão de aderência, Português/retificações e capacidade, antes de ampliar volumes ou autorar inéditas.

## Reconferência 034

[IAUPE_REVIEW.md](IAUPE_REVIEW.md): dez candidatas e uma anulada reconferidas textualmente; P4–P7 documentais. Quatro classificações corrigidas, sem novas referências ou aprovações. HP-08 agora usa Q41/Q45 regionais IAUPE; AOCP Q13 retorna a HP-05, que inclui quilombos. Revisão independente e direitos pendentes.

## PMGO — reconciliação 035

[Conferência](PMGO_DOCUMENTARY_REVIEW.md) e [comparação por posição](pmgo-documentary-audit.json): 50 símbolos iguais nos documentos 09/08 e 19/08. Pareceres posteriores SRC-059 reconfirmam três anuladas, sem novas questões; 47 P8 PASS_DOCUMENTARY e três P8 FAIL. Caderno primário, clínica, revisão independente e direitos continuam pendentes. A rota AOCP 419 não foi confirmada como certame PMGO; há conflito com indexação CBMGO. Errata 034: AOCP Q13 retorna HP-05; HP-08 usa candidatas IAUPE Q41/Q45.

## Primeiro lote comentado — checkpoint 039

Primeiro lote com 10 comentários explicativos de anteriores HP redigidos (IAUPE Q33/37–45): 6 núcleos apoiados nas fontes lidas, 2 fundamentos parciais e 2 retenções específicas. Q36 anulada excluída. Revisão independente/distratores/direitos/transcrição autorizada pendentes; zero aprovadas/publicáveis. Não é pacote de importação. [Conteúdo e pendências por item](HISTORY_REVIEW_BATCH_001.md).

No lote 039, Q45 teve fundamento inicial reforçado por SRC-074; Q41 ficou com conflito bibliográfico confirmado, e Q44 exige revisão de possível problema de unicidade. Nenhuma anulação ou letra oficial alterada.

## Revisão das alternativas — lote 040

Q40 teve a fundamentação inicial completada com dissertação UNICAP SRC-077. Lote mantém 10 questões históricas e 10 comentários principais: 7 apoiados inicialmente, 1 parcial e 2 retidos. Redigidas 50 análises por alternativa, com corroboração, inferências e lacunas explícitas; zero revisões independentes ou aprovações. [Lote](HISTORY_REVIEW_BATCH_001.md).

## Primeiro lote médico — checkpoint 041

[Cinco comentários de Clínica Geral e 25 análises A–E](CLINICAL_REVIEW_BATCH_001.md), PMGO Q11–15: síndrome nefrótica, doença péptica, gota, insuficiência cardíaca/choque e dengue. Corrigidas Q12 (intestinal → doença péptica; caso=true), Q14 (pé diabético/CE-06 → insuficiência cardíaca e choque/CE-02, aderência ampla) e Q15 (leptospirose → dengue; caso=true). As outras 35 referências médicas PMGO ainda exigem reconferência temática. Q11/Q12/Q13 retidas por contexto clínico/generalização/unicidade; Q14/Q15 exigem revisão de classificação e gravidade. Gabaritos históricos preservados.

Agora há 10 comentários HP + 5 CE, com 50 + 25 análises de alternativas. São rascunhos de revisão de anteriores, não inéditas ou itens importáveis. Zero aprovadas, zero publicáveis; 269 referências e 128 pareamentos mantidos. Revisão independente, direitos e comparação com caderno primário pendentes. CI checkpoint 040 confirmado success: https://github.com/luandev93/aprova/actions/runs/39050939780 .

## Reconferência temática médica — checkpoint 042

[40/40 referências médicas PMGO relidas por número](PMGO_THEMATIC_REVIEW.md): cinco no lote 041 e 35 agora. Neste checkpoint, 29 tópicos e 28 indicadores de caso corrigidos; demais descrições refinadas. São 13 casos individualizados no conjunto, não 40. Não houve revisão clínica independente ou mudança de gabaritos; Q24/25/28 permanecem anuladas.

Q23 é sorologia HBV, não ética. CE-11 perde sua única candidata: coleta corrigida para **61/62**, uma lacuna real, zero aprovadas. 269 referências e 128 pareamentos mantidos. Estatísticas temáticas antigas deste caderno não devem sustentar predição. CI lote 041 success: https://github.com/luandev93/aprova/actions/runs/39053010006 .

## Ética e segundo lote médico — checkpoint 043

[Cinco novos comentários médicos e 25 análises A–E](CLINICAL_REVIEW_BATCH_002.md), PMGO Q16–20: Child-Pugh, Glasgow, SOFA e pneumonia. São 10 comentários CE/50 análises CE, além de 10 HP/50 análises HP. Gabaritos históricos preservados; Q18/Q19 com retenções de definição/versão/limiar, zero aprovadas.

[Ética CE-11](ETHICS_REVIEW.md): candidata SES-SC Q58 catalogada com aderência ampla, sem letra oficial. Q55 foi lida, mas fica fora das contagens: a norma citada tem dispositivos assinalados como suspensos no arquivo oficial CFM. Não restaurado o erro PMGO Q23. Coleta volta a 62/62 com candidatas provisórias, sem comprovar suficiência ou publicação. Totais: 270 referências, CE96 (três legais), AOCP259/IAUPE11; 128 pareamentos históricos e zero verificadas/publicáveis. CI checkpoint042 success: https://github.com/luandev93/aprova/actions/runs/39053213320 .

## Lote médico ampliado — checkpoint044

[Dez novos comentários médicos e 50 análises A–E](CLINICAL_REVIEW_BATCH_003.md), Q21/22/23/26/27/29/30/31/32/33. Total CE20 comentários/100 análises; com HP, são30 comentários principais/150 análises. Não contam como questões inéditas ou aprovadas. Caxumba, sorologiaHBV, AVC, Parkinson, artrites, DII, delirium e sangramento digestivo abordados. Q27 retida por generalização sobre antipsicóticos; outras lacunas por alternativa estão indicadas. Q24/25/28 anuladas excluídas.

Corpus permanece270 referências,128 pareamentos e zero verificadas/publicáveis. Nenhum deploy/import/publicação. CI043 success: https://github.com/luandev93/aprova/actions/runs/39054106528 . A próxima execução prioriza comentários Q34–43, mantendo recepção de provas como apoio à extração e proveniência, não dispensa de revisão clínica ou direitos.

## Extração do PDF enviado — checkpoint045

[Extração concluída](PMGO_UPLOAD_EXTRACTION.md):69 páginas, quatro tipos,200 posições objetivas/1000 alternativas;50 objetivas únicas(40 específicas,8 Português,2 Goiás) e1 discursiva. Texto-base e destaques preservados; correspondências entre tipos no manifesto. Arquivos completos de leitura/JSON/ZIP preparados para o usuário. Sem gabarito nestePDF; respostasnull na extração.

Não são50 referências novas: o tipo01 já estava no catálogo. Mantidos270 achados,128 pareamentos históricos e zero aprovadas/publicáveis. Nenhuma importação/publicação. CI044 success: https://github.com/luandev93/aprova/actions/runs/39054644180 .
