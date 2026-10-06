# Auditoria de gabarito

Status: NOT_RUN; n=0. ANSWER_KEY_UNPREDICTABILITY=PENDING, nunca PASS em banco vazio.

Relatório futuro answer_key_pattern_audit.json: frequências A–E, bigrams/trigrams, streaks, transições, runs, autocorrelação, periodicidade, entropia; estratos disciplina/difficulty/type/lesson/author/batch. Comparar características textuais correta/distratores (comprimento, detalhes, números, siglas, ressalvas, termos absolutos).

Classificador sem conteúdo: avaliação fora da amostra, separar por prova/lote para evitar vazamento, baseline 20%, intervalos/efeito e investigação de ganho material; treino/teste no mesmo item é inválido. Teste adversarial humano sem conteúdo registra amostra e resultado real. Não proibir streaks naturais nem criar ciclos compensatórios. Decisão estatística depende de tamanho amostral e multiplicidade, não só contagem equilibrada.

## Evidência histórica lote 002

Definitivo PMGO 2022 tipo 01 localizado, 3 anuladas (24/25/28). É conferência documental histórica parcial, não ANSWER_KEY_UNPREDICTABILITY PASS do banco APROVA. Auditar tipos sem duplicar itens e preservar gabarito oficial separado da revisão médica vigente.

## Lote 003 — conferência completa do key histórico

[Auditoria estruturada](anchor-descriptive-audit.json), SRC-006 p.5 tipo 01: 50 posições, 47 letras válidas, 3 anuladas. Distribuição {'A': 10, 'B': 6, 'C': 11, 'D': 11, 'E': 9}; maior sequência natural 3, com X interrompendo sequência. Não reordenar gabarito oficial. Nenhum PASS de imprevisibilidade do futuro banco foi concedido.

Lote 005: gabarito CH-UFPA p.5 é PRELIMINAR; 50 letras guardadas somente em preliminary_answer. Não compõe auditoria de gabaritos definitivos nem permite inferir ausência de anulações. Validator bloqueia promoção de preliminar para final e VERIFIED com anulação desconhecida.

## Checkpoint 007 — pareamento UFPA

100 referências permanecem sem aprovação. UFPA: 50 posições pareadas com definitivo espelhado, todas iguais ao preliminar, sem X na seção; confirmação primária/pareceres ainda pendentes. PMGO: 50 posições com definitivo primário. O corpus não ganhou questões novas neste lote. Onze testes de integridade; nova regra impede VERIFIED com gabarito final sem primária.

## Checkpoint 009 — História PE

151 referências: 140 AOCP e 11 IAUPE para lacuna de HP. Todas permanecem sem aprovação. HP tem 11 candidatas, uma anulada; Q33 cultura classificada por conteúdo, e Q36/42/44 requerem revisão de aderência ampla. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas); quatro anuladas no corpus. Onze testes.

SRC-020–022; IAUPE excluída da calibração/predição AOCP. Questão anulada não conta; todos os direitos e revisão histórica/aderência pendentes. O símbolo primário NULA de Q36 é preservado em source_answer_key_symbol e normalizado para X no ledger.

## Estado atual — lote 011

151 referências; zero verificadas/publicáveis. CE 65, LP 28, GS 32, HP 11, SP 1 e 14 fora do escopo. 111 posições com definitivo pareadas (61 primárias, 50 espelhadas). Mais 40 símbolos SES-PE transcritos de HTML pós-recursos em campos separados, sem final_answer. Seis referências em quarentena por anulação: quatro documentais e duas indicadas pelo espelho textual (SES Q9/Q35), primária pendente. Dezenove testes.

Este checkpoint substitui a codificação SES-PE do lote 008: a ordem das colunas havia trocado vários temas entre números. Q19 é o plano estadual excluído. Q11–15 obtidas apenas em espelhos HTML; outras 25 posições reconferidas por número no PDF espelhado. Transcrição textual de key não integra os 111 pareamentos definitivos. Não duplicar comuns por cargo ou tipos.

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

## Resposta final exige versão e pareamento — lote 026

O validador rejeita final_answer preenchida sem answer_key_version FINAL, sem answer_pairing_status HISTORICAL_FINAL_KEY_PAIRED ou sem final_key_paired true no registro da prova. Três regressões cobrem versão UNKNOWN, marcação FINAL sem pareamento registrado e linha não pareada mesmo com key final registrado. São fixtures temporárias; nenhum registro real foi aprovado. Suíte com 43 testes.

SRC-045: catálogo PCI Médico Auditor SES-SC, ano 2025 no catálogo em contraste com SRC-044 2026. Lista nomes de caderno e key, mas exige verificação de segurança; PDFs não lidos. Não confirmar identidade, data, respostas ou primária pelo nome de arquivo. Coleta permanece 222 referências, 53/62 tópicos e nove lacunas; zero aprovadas.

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
