# Harrison 20e — auditoria integral de candidatos a quase-duplicata

Branch: content/pmpe-harrison-section-i-complete  
Data da execução: 24/10/2026  
Estado: FULL_CORPUS_SCAN_PASS / EDITORIAL_ADJUDICATION_PENDING / PRODUCTION_EXPORT_PENDING

## 1. Resultado da execução oficial do CI

O script versionado scripts/harrison_semantic_audit.py foi executado pelo workflow de segurança do importador contra os lotes ativos do branch. A execução completa está registrada em https://github.com/luandev93/aprova/actions/runs/40128408157 e o JSON reprodutível está no artefato harrison-semantic-audit do workflow.

| Métrica | Resultado |
|---|---:|
| Arquivos de lote ativos | 57 |
| Questões analisadas | 1.281 |
| Grupos com enunciado normalizado exatamente igual | 0 |
| Grupos com enunciado + alternativas exatamente iguais | 0 |
| Grupos com texto completo exatamente igual | 0 |
| Grupos de tópicos normalizados repetidos | 21 |
| Questões dentro dos grupos de tópico repetido | 42 |
| Pares possíveis dentro desses grupos | 21 |
| Pares gerados pela triagem lexical | 1.597 |

Esses 1.597 pares são uma fila ampla de candidatos, não duplicatas confirmadas nem 1.597 decisões de exclusão. O método aceita um par quando há cosseno TF-IDF do enunciado ≥ 0,20, Jaccard do enunciado ≥ 0,18, Jaccard do texto composto ≥ 0,18 ou tópico normalizado igual. O score combina essas métricas e dá um pequeno bônus ao tópico igual; não é probabilidade de duplicação.

## 2. Adjudicação editorial inicial dos candidatos mais relevantes

Esta leitura comparou diretamente enunciado, gabarito, distratores, explicação e competência clínica nos lotes atuais. Trata-se de triagem editorial inicial; não substitui a revisão médica final.

### Prioridade alta — bloquear importação conjunta até decisão

| Par | Evidência no conteúdo atual | Decisão provisória |
|---|---|---|
| III-24 × III-150 | Dois cenários muito parecidos de abscesso pulmonar por aspiração, com etilismo, má higiene/dentição, halitose/escarro fétido e cavidade com nível hidroaéreo; ambos perguntam cobertura antimicrobiana e convergem para cobertura da flora oral anaeróbia com beta-lactâmico/inibidor de beta-lactamase, como ampicilina-sulbactam. O score combinado da triagem é 0,346; cosseno 0,429; Jaccard do enunciado 0,259; texto composto 0,158. | **Quase-duplicata provável.** Bloquear a importação conjunta até diferenciar materialmente o objetivo ou registrar uma justificativa editorial para manter ambos. |

### Prioridade média — sobreposição relevante, sem veredito de duplicidade

| Par | Evidência no conteúdo atual | Encaminhamento |
|---|---|---|
| I-134 × VII-28 | Após reabrir a fonte, I-134 foi corrigida para restaurar colite ulcerativa, TVP recente e uso de varfarina, além de um distrator de necrose cutânea associada à varfarina. A similaridade atual caiu (score 0,260; cosseno 0,327; Jaccard do enunciado 0,176; texto composto 0,133). Ambos ainda reconhecem pioderma gangrenoso, mas o I-134 agora testa também o diferencial no contexto de anticoagulação. | **Rebaixado para prioridade média.** Manter provisoriamente distintos; revisar se o diferencial adicional é suficiente para justificar dois itens com morfologia semelhante. |
| VIII-40 × VIII-45 | Ambos avaliam a seleção de terapia sistêmica para artrite psoriásica considerando domínios clínicos e comorbidades. VIII-40 especifica artrite periférica, psoríase extensa e IBD; VIII-45 concentra-se na necessidade de terapia sistêmica por psoríase importante. Score 0,375; Jaccard do texto composto 0,266. | Revisar se ambos acrescentam uma decisão clínica distinta. Se ambos forem mantidos, explicitar o objetivo exclusivo de cada um. |
| III-8 × III-136 | A vinheta de cirrose, choque e lesões bolhosas após ostras cruas é praticamente reutilizada; III-8 pergunta o esquema antimicrobiano, III-136 pergunta o agente etiológico Vibrio vulnificus. Score 0,413. | Não são duplicatas diretas de resposta, mas a reutilização do mesmo cenário deve ser justificada ou uma vinheta deve ser diversificada. |
| IV-148 × IX-28 | Ambos abordam síndromes hereditárias associadas a feocromocitoma. IV-148 pergunta a associação que NÃO é clássica (síndrome de Liddle); IX-28 pergunta a combinação de associações clássicas (MEN2 e von Hippel–Lindau). | Conteúdo parcialmente complementar; confirmar que a repetição do mesmo núcleo é desejada para revisão cruzada. Não excluir automaticamente. |
| I-85 × I-86 | Ambos tratam de perda auditiva assimétrica/tinnitus unilateral e investigação retrococlear. I-85 já parte de assimetria sensorioneural confirmada; I-86 testa a sequência de audiometria seguida de RM quando indicada. | Manter provisoriamente como objetivos sequenciais distintos, documentando a diferença de etapa diagnóstica. |
| VI-24 × IX-83 | Ambos abrangem doença renal diabética com albuminúria e proteção renal, incluindo SGLT2i. VI-24 é uma estratégia integrada; IX-83 destaca o benefício renal além do controle pressórico. | Revisão editorial recomendada para assegurar que o segundo item cobra uma decisão adicional, não apenas reformula a primeira. |

## 3. Pares examinados que devem permanecer distintos após a correção de fidelidade

A auditoria piloto de fidelidade ao PDF original (33 IDs verificados; 24 itens realinhados) corrigiu objetivos que antes haviam produzido falsos positivos. Os pares abaixo não devem continuar rotulados como prioridades de duplicidade apenas por terem aparecido no relatório antigo:

| Par | Objetivos agora cobertos | Estado editorial |
|---|---|---|
| I-31 × V-95 | I-31 cobra investigação adicional quando a TC sem contraste é normal mas persiste suspeita de HSA; V-95 cobra a interpretação do LCR/xantocromia. | Objetivos sequenciais distintos. |
| I-89 × III-107 | I-89 trata da prevenção pediátrica da epiglotite pela vacina contra Hib; III-107 trata da proteção emergencial da via aérea na epiglotite do adulto. | Objetivos distintos. |
| X-29 × I-73 | X-29 aborda terapia antiamiloide em Alzheimer inicial com seleção e monitorização; I-73 cobre epidemiologia/apresentação da doença. | Objetivos distintos. |
| I-35 × I-38 | I-35 cobra o que evitar no quadro com radiculopatia, incluindo repouso prolongado; I-38 cobre tratamento conservador inicial da lombalgia mecânica aguda sem sinais de alarme. | Objetivos relacionados, mas pergunta e competência não são iguais. |
| III-23 × III-24 | III-23 recupera a afirmação EXCETO sobre abscesso pulmonar e indicação de intervenção; III-24 pergunta cobertura antimicrobiana em caso clínico. | Objetivos distintos. |
| I-50 × I-51 | I-50 aplica critérios clínicos de febre de origem indeterminada; I-51 aborda a variação das causas por população/contexto. | Objetivos distintos. |
| II-87 × II-88 | II-87 pergunta mecanismo da PTT imune; II-88, manejo urgente. | Objetivos distintos. |
| III-93 × III-95 | III-93 cobra exposição alimentar associada à listeriose na gestação; III-95, tratamento da infecção. | Objetivos distintos. |
| II-17 × II-18 | Um item cobra alteração laboratorial típica da síndrome de lise tumoral; o outro, prevenção que não deve ser usada rotineiramente. | Objetivos distintos. |

## 4. Tópicos repetidos no corpus inteiro

O script encontrou 21 grupos de tópico normalizado repetido, envolvendo 42 questões e 21 pares possíveis. São uma fila simples de conferência, não uma lista de duplicatas confirmadas.

| Tópico | IDs |
|---|---|
| Anemia megaloblástica | I-143, II-62 |
| Asplenia e sepse | III-5, III-6 |
| Câncer de cabeça e pescoço | II-22, II-23 |
| Cessação do tabagismo | I-11, X-95 |
| Coqueluche | III-114, III-115 |
| Demência frontotemporal | I-72, X-32 |
| Difteria | III-91, III-92 |
| Doença renal diabética | VI-24, IX-83 |
| ESBL | III-72, III-73 |
| Estenose lombar | I-36, I-37 |
| Fasciíte necrosante | III-9, III-85 |
| Fibromialgia | VIII-85, VIII-86 |
| Listeriose na gestação | III-93, III-95 |
| ME/CFS | I-57, X-73 |
| Neutropenia febril | II-12, V-78 |
| Peritonite bacteriana espontânea | III-35, VII-91 |
| Peritonite em diálise peritoneal | III-36, VI-19 |
| Pneumonia associada à ventilação | III-20, III-127 |
| Quimioprofilaxia da malária | III-15, III-258 |
| Rastreamento de câncer de pulmão | I-10, II-24 |
| Síndrome de lise tumoral | II-17, II-18 |

## 5. Como interpretar os candidatos lexicais

A ordenação também promove falsos positivos com enunciados-modelo parecidos mas conteúdos distintos, por exemplo:
- IX-94 × X-61 e VIII-90 × X-61 compartilham a fórmula “qual condição ... não é uma causa típica”, mas tratam de hipomagnesemia, radiculopatia e bursite.
- III-64/65/66/67 usam a pergunta “qual é o mecanismo principal” para antibióticos diferentes; essa simetria pode ser pedagogicamente desejada.
- IV-99/IV-104 comparam hemodinâmica de valvopatias diferentes. A similaridade lexical por si só não sinaliza duplicação.

Portanto, score alto não basta. A revisão precisa confirmar se o mesmo raciocínio clínico, a mesma decisão e a mesma justificativa são avaliados, e se eventual sobreposição é necessária ao plano de ensino.

## 6. Bloqueios e próximos passos

1. Resolver os dois pares de prioridade alta com decisão humana registrada; continuar a adjudicação dos pares de prioridade média e daqueles em que a vinheta é reaproveitada.
2. Expandir a auditoria de fidelidade dos source_id além do piloto atual de 33 itens. O piloto encontrou desvios e não prova fidelidade integral de todos os 1.281 itens.
3. Obter uma exportação somente-leitura autorizada do banco publicado e executar a comparação com o conteúdo ativo. Os 344 itens de staging versionados anteriormente não substituem essa exportação.
4. Não excluir, fundir, aprovar ou publicar automaticamente nenhum item com base em tópico, hash ou score.
5. A importação continua bloqueada até adjudicação, fidelidade de fonte, comparação com a produção e QA médico-editorial em staging.

Estado: FULL_CORPUS_SCAN_PASS; 1.281/1.281 analisadas; 1.597 candidatos lexicais; 21 grupos de tópico repetido; 1 quase-duplicata provável aguardando decisão e 5 grupos adicionais em revisão média; EDITORIAL_ADJUDICATION_PENDING; FULL_SOURCE_FIDELITY_AUDIT_PENDING; PRODUCTION_DB_DEDUP_PENDING; IMPORT_BLOCKED.