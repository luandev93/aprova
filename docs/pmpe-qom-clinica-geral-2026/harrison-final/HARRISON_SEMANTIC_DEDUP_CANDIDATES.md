# Harrison 20e — auditoria integral de candidatos a quase-duplicata

Branch: content/pmpe-harrison-section-i-complete  
Data da execução: 24/10/2026  
Estado: FULL_CORPUS_SCAN_PASS / EDITORIAL_ADJUDICATION_PENDING / PRODUCTION_EXPORT_PENDING

## 1. Resultado da execução oficial do CI

O script versionado scripts/harrison_semantic_audit.py foi executado pelo workflow de segurança do importador contra os lotes ativos do branch. A execução completa está registrada em https://github.com/luandev93/aprova/actions/runs/40134395710 e o JSON reprodutível está no artefato harrison-semantic-audit do workflow.

| Métrica | Resultado |
|---|---:|
| Arquivos de lote ativos | 57 |
| Questões analisadas | 1.281 |
| Grupos com enunciado normalizado exatamente igual | 0 |
| Grupos com enunciado + alternativas exatamente iguais | 0 |
| Grupos com texto completo exatamente igual | 0 |
| Grupos de tópicos normalizados repetidos | 20 |
| Questões dentro dos grupos de tópico repetido | 40 |
| Pares possíveis dentro desses grupos | 20 |
| Pares gerados pela triagem lexical | 1.575 |

Esses 1.575 pares são uma fila ampla de candidatos, não duplicatas confirmadas nem 1.575 decisões de exclusão. O método aceita um par quando há cosseno TF-IDF do enunciado ≥ 0,20, Jaccard do enunciado ≥ 0,18, Jaccard do texto composto ≥ 0,18 ou tópico normalizado igual. O score combina essas métricas e dá um pequeno bônus ao tópico igual; não é probabilidade de duplicação.

## 2. Adjudicação editorial inicial dos candidatos mais relevantes

Esta leitura comparou diretamente enunciado, gabarito, distratores, explicação e competência clínica nos lotes atuais. Trata-se de triagem editorial inicial; não substitui a revisão médica final.

### Prioridade alta anterior — resolvida após diferenciação dos objetivos

| Par | Evidência no conteúdo atual | Decisão provisória |
|---|---|---|
| III-24 × III-150 | Depois da reescrita, III-24 pergunta por que metronidazol isolado não cobre a flora mista; III-150 recupera o cenário clínico original e solicita a escolha empírica. Os objetivos permanecem no mesmo domínio terapêutico, mas agora são distintos. Score atual 0,174 (cosseno 0,208; Jaccard do enunciado 0,100; texto composto 0,158), ante score anterior 0,346. | **Resolvido provisoriamente por diferenciação dos objetivos.** Não é mais classificado como quase-duplicata provável nem exige bloqueio conjunto; ambos seguem PREPARED_QA e sem publicação. |

### Prioridade média — sobreposição relevante, sem veredito de duplicidade

| Par | Evidência no conteúdo atual | Encaminhamento |
|---|---|---|
| I-134 × VII-28 | I-134 foi corrigida para restaurar colite ulcerativa, TVP recente e uso de varfarina, além de um distrator de necrose cutânea associada à varfarina. A similaridade atual caiu (score 0,260; cosseno 0,327; Jaccard do enunciado 0,176; texto composto 0,133). | Manter provisoriamente distintos; revisar se o diferencial adicional é suficiente para justificar dois itens com morfologia semelhante. |
| IV-148 × IX-28 | Ambos abordam síndromes hereditárias associadas a feocromocitoma. IV-148 pergunta a associação que NÃO é clássica (síndrome de Liddle); IX-28 pergunta a combinação de associações clássicas (MEN2 e von Hippel–Lindau). | Conteúdo parcialmente complementar; confirmar que a repetição do mesmo núcleo é desejada para revisão cruzada. Não excluir automaticamente. |

### Pares diferenciados após restauração da fidelidade de origem

| Par | Evidência no conteúdo atual | Decisão |
|---|---|---|
| III-8 × III-136 | III-8 agora apresenta infecção rapidamente progressiva de ferida após exposição costeira e cobra esquema empírico; III-136 conserva a vinheta de ostras cruas e cobra o agente etiológico. | Objetivos complementares com cenários diferentes; manter ambos, sem bloqueio conjunto. |
| VI-24 × IX-83 | VI-24 cobra a associação entre nefropatia do diabetes tipo 1 e retinopatia; IX-83 cobra confirmação de albuminúria persistente antes de orientar IECA/BRA. | Objetivos distintos após a restauração dos dois IDs. |
| VIII-40 × VIII-45 | VIII-40 aborda tratamento em artrite psoriásica; VIII-45 foi restaurada para identificar o agente entérico associado à artrite reativa pós-diarreia. | Falso positivo anterior por desvio de source_id; objetivos distintos. |
| I-85 × I-86 | I-85 cobra o achado no teste de Weber em perda auditiva por ruído; I-86 cobra a audiometria subsequente para caracterizar a perda. | Etapas diagnósticas sequenciais; manter ambas. |

**Correções individuais adicionadas no checkpoint atual:** VIII-77 voltou a testar a prevalência aproximada de osteoartrite sintomática do joelho em pessoas com 60 anos ou mais nos Estados Unidos (12%); IX-92 voltou a testar o aumento de risco cardiovascular associado à síndrome metabólica em pessoas com diabetes. Ambas foram comparadas com os objetivos originais no PDF e estão em `PREPARED_QA`; não alteram a contagem de IDs nem removem questões.

## 3. Pares examinados que devem permanecer distintos após a correção de fidelidade

A auditoria piloto de fidelidade ao PDF original (59 IDs verificados; 50 itens realinhados) corrigiu objetivos que antes haviam produzido falsos positivos. Os pares abaixo não devem continuar rotulados como prioridades de duplicidade apenas por terem aparecido no relatório antigo:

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
| I-105 × IV-11 | A auditoria da similaridade identificou duas questões que antes perguntavam qual manobra aumenta o sopro da HCM obstrutiva. I-105 continua cobrando Valsalva como auxílio para diferenciar HCM de estenose aórtica; IV-11 foi reformulada para cobrar a manobra que reduz o sopro ao aumentar a pré-carga (elevação passiva das pernas). O score lexical caiu de 0,445 para 0,342. | Objetivos complementares após diferenciação; manter ambas em `PREPARED_QA` e sem publicação. |

## 4. Tópicos repetidos no corpus inteiro

O CI identificou 10 grupos de tópico normalizado repetido, envolvendo 20 questões e 10 pares possíveis. São uma fila simples de conferência, não uma lista de duplicatas confirmadas.

| Tópico | IDs |
|---|---|
| Câncer de cabeça e pescoço | II-22, II-23 |
| Demência frontotemporal | I-72, X-32 |
| Estenose lombar | I-36, I-37 |
| Fasciíte necrosante | III-85, III-9 |
| Listeriose na gestação | III-93, III-95 |
| ME/CFS | I-57, X-73 |
| Neutropenia febril | II-12, V-78 |
| Pneumonia associada à ventilação | III-127, III-20 |
| Quimioprofilaxia da malária | III-15, III-258 |
| Síndrome de lise tumoral | II-17, II-18 |

## 5. Como interpretar os candidatos lexicais

A ordenação também promove falsos positivos com enunciados-modelo parecidos mas conteúdos distintos, por exemplo:
- IX-94 × X-61 e VIII-90 × X-61 compartilham a fórmula “qual condição ... não é uma causa típica”, mas tratam de hipomagnesemia, radiculopatia e bursite.
- III-64/65/66/67 usam a pergunta “qual é o mecanismo principal” para antibióticos diferentes; essa simetria pode ser pedagogicamente desejada.
- IV-99/IV-104 comparam hemodinâmica de valvopatias diferentes. A similaridade lexical por si só não sinaliza duplicação.

Portanto, score alto não basta. A revisão precisa confirmar se o mesmo raciocínio clínico, a mesma decisão e a mesma justificativa são avaliados, e se eventual sobreposição é necessária ao plano de ensino.

## 6. Bloqueios e próximos passos

1. Continuar a adjudicação das sobreposições restantes: I-134/VII-28 e IV-148/IX-28. III-8/III-136 foi diferenciado por vinhetas e objetivos distintos. VIII-40/VIII-45 e I-85/I-86 eram falsos positivos decorrentes de desvio de source_id e foram restaurados; VI-24/IX-83 saiu da fila após recuperar os objetivos originais. A revisão adicional corrigiu VIII-77 (prevalência sintomática de OA do joelho em maiores de 60 anos: 12%) e IX-92 (risco cardiovascular adicional da síndrome metabólica em pessoas com diabetes). III-24/III-150 foi diferenciado, e I-105/IV-11 foi ajustado para cobrar respostas complementares às manobras de pré-carga.
2. Expandir a auditoria de fidelidade dos source_id além do piloto consolidado de 59 IDs (50 realinhados). O piloto encontrou desvios e não prova fidelidade integral de todos os 1.281 itens.
3. Obter uma exportação somente-leitura autorizada do banco publicado e executar a comparação com o conteúdo ativo. Os 344 itens de staging versionados anteriormente não substituem essa exportação.
4. Não excluir, fundir, aprovar ou publicar automaticamente nenhum item com base em tópico, hash ou score.
5. A importação continua bloqueada até adjudicação, fidelidade de fonte, comparação com a produção e QA médico-editorial em staging.

Estado: FULL_CORPUS_SCAN_PASS; 1.281/1.281 analisadas; 1.575 candidatos lexicais; 10 grupos de tópico repetido; nenhum par permanece como quase-duplicata provável de alta prioridade e 2 pares seguem em revisão média; EDITORIAL_ADJUDICATION_PENDING; FULL_SOURCE_FIDELITY_AUDIT_PENDING; PRODUCTION_DB_DEDUP_PENDING; IMPORT_BLOCKED.