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
