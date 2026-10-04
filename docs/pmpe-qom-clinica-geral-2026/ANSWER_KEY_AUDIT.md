# Auditoria de gabarito

Status: NOT_RUN; n=0. ANSWER_KEY_UNPREDICTABILITY=PENDING, nunca PASS em banco vazio.

Relatório futuro answer_key_pattern_audit.json: frequências A–E, bigrams/trigrams, streaks, transições, runs, autocorrelação, periodicidade, entropia; estratos disciplina/difficulty/type/lesson/author/batch. Comparar características textuais correta/distratores (comprimento, detalhes, números, siglas, ressalvas, termos absolutos).

Classificador sem conteúdo: avaliação fora da amostra, separar por prova/lote para evitar vazamento, baseline 20%, intervalos/efeito e investigação de ganho material; treino/teste no mesmo item é inválido. Teste adversarial humano sem conteúdo registra amostra e resultado real. Não proibir streaks naturais nem criar ciclos compensatórios. Decisão estatística depende de tamanho amostral e multiplicidade, não só contagem equilibrada.
