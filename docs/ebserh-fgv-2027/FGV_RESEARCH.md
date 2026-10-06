# FGV_RESEARCH — protocolo empírico

Estado: metodologia definida; estatísticas ainda `NOT_MEASURED`.

## Regra central
Não usar descrições genéricas da banca sem medição. Toda conclusão futura deve apontar amostra, período, área/cargo, métrica e limitações.

## Unidade de análise
Cada questão extraída recebe, no mínimo:
- exam_id / booklet / question_number;
- discipline / normalized_topic / subtopic;
- stem_chars / stem_words;
- options_chars_min/max/mean;
- direct_or_contextual;
- clinical_case / administrative_case;
- normative_interpretation / literal_norm / jurisprudence / calculation;
- assertion_format / exception_negative / association / scenario_analysis;
- cognitive_level;
- difficulty_rubric;
- distractor_semantic_proximity;
- absolute_terms;
- irrelevant_information;
- source_currency_dependency;
- final_answer_status.

## Métricas obrigatórias
1. mediana e distribuição do tamanho dos enunciados;
2. mediana e dispersão do tamanho das alternativas;
3. frequência de questões diretas vs contextuais;
4. frequência de casos clínicos/administrativos;
5. literalidade normativa vs aplicação/interpretação;
6. frequência de negativas, exceções e assertivas;
7. dificuldade por rubrica objetiva;
8. proximidade semântica entre distratores;
9. assuntos recorrentes por área e recência;
10. alterações entre 2024/2025 e 2026.

## Segmentação mínima
- EBSERH 2024/2025: Médica;
- EBSERH 2024/2025: Assistencial;
- EBSERH 2024/2025: Administrativa;
- EBSERH 2026: Médica;
- cargos/disciplinas somente depois de identificação confiável dos cadernos.

## Estados das conclusões
- `EVIDENCE`: medida diretamente no corpus validado;
- `INFERENCE`: interpretação quantitativa/qualitativa sustentada;
- `EDITORIAL_HYPOTHESIS`: decisão de produção a ser testada.

## Proibições
- não inferir distribuição 30/40/30 por conveniência;
- não transformar caderno localizado em questão verificada;
- não misturar gabarito preliminar com definitivo;
- não usar item anulado como âncora válida;
- não usar frequência de um único cargo como padrão universal da FGV.

## Próximo passo
Decompor os cadernos oficiais do EBSERH 2026 por grupo/tipo e construir a primeira amostra pareada com gabarito definitivo antes de calcular qualquer estatística.
