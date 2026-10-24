# Harrison 20e — auditoria de candidatos a quase-duplicata

Branch: `content/pmpe-harrison-section-i-complete`  
Data do relatório: 2026-10-24  
Estado: `FULL_CORPUS_PREFILTER_COMPLETE / EDITORIAL_ADJUDICATION_PENDING / PRODUCTION_EXPORT_PENDING`

## 1. Resultado integral do repositório

> **Nota de controle de versão (24/10/2026):** a lista e os scores abaixo foram gerados antes da auditoria de fidelidade de `source_id`. Na revisão `4356c73da1e81793e71a58865232439dd7c340e2`, 16 itens de 10 lotes foram re-alinhados ao objetivo de origem. Assim, **os pares e métricas do snapshot anterior estão supersedidos** até a nova execução integral do CI. Consulte `HARRISON_SOURCE_ID_FIDELITY_AUDIT.md`. Não use esta tabela para remover ou excluir itens.


A execução do script `scripts/harrison_semantic_audit.py` terminou com sucesso no CI para os lotes Harrison ativos.

| Verificação | Resultado |
|---|---:|
| Arquivos de lote ativos carregados | **57** |
| Questões analisadas | **1.281/1.281** |
| IDs únicos e sincronizados com o índice | **1.281** |
| Grupos com enunciado normalizado exatamente igual | **0** |
| Grupos com enunciado + alternativas exatamente iguais | **0** |
| Grupos com enunciado + alternativas + explicação exatamente iguais | **0** |
| Grupos com tópico normalizado repetido | **28** |
| Questões em grupos de tópico repetido | **57** |
| Pares possíveis entre itens de mesmo tópico | **30** |
| Pares candidatos por similaridade lexical | **1.631** |

**Interpretação:** a deduplicação textual exata está concluída para os 1.281 itens do repositório. A geração integral de candidatos semânticos também está concluída, mas os 1.631 pares não são duplicatas confirmadas. A adjudicação editorial é uma etapa separada. Ainda falta comparar o corpus com uma exportação somente-leitura de todo o banco publicado.

O JSON completo e reproduzível foi produzido como artefato `harrison-semantic-audit` do workflow [Harrison importer safety validation](https://github.com/luandev93/aprova/actions). O artefato temporário de CI não substitui o script versionado nem uma exportação do banco de produção.

## 2. Como interpretar os scores

A ferramenta normaliza caixa, acentos, pontuação e espaços; calcula cosseno TF-IDF sobre enunciados e Jaccard de tokens para enunciados e para o texto composto (enunciado + alternativas + explicação). Ela também gera grupos de textos normalizados exatamente iguais e identifica tópicos repetidos.

Um par entra na fila se atingir pelo menos um limiar amplo: cosseno do enunciado ≥ 0,20, Jaccard do enunciado ≥ 0,18, Jaccard do texto completo ≥ 0,18 ou tópico normalizado igual. O score combinado ordena a fila; **não é probabilidade de duplicação**. Questões com formulações-padrão, mas conceitos diferentes, aparecem na lista.

A ferramenta não exclui, mescla, aprova, altera gabaritos ou publica questões. Cada par deve ser avaliado quanto ao cenário, à decisão clínica cobrada, ao gabarito, aos distratores e à explicação.

## 3. Pares de prioridade alta para adjudicação

Após comparação do enunciado, das cinco alternativas e da explicação nos pares listados abaixo, a avaliação editorial inicial é que há sobreposição substancial. Até decisão final, evitar importar cada dupla como se fossem conteúdos independentes.

| IDs | Similaridade (cosseno / Jaccard do enunciado / Jaccard do texto completo) | Evidência e encaminhamento inicial |
|---|---|---|
| `I-31` × `V-95` | **0,7746 / 0,6154 / 0,4444** | Dois cenários de cefaleia thunderclap em paciente neurologicamente íntegro, 3 vs. 4 horas; ambos perguntam o exame inicial, têm TC sem contraste como gabarito e explicações/distratores quase equivalentes. **Suspeita muito forte de quase-duplicata.** |
| `III-244` × `III-239` | **0,6384 / 0,4000 / 0,3953** | Ambos perguntam a opção antifúngica inicial para aspergilose invasiva; voriconazol é o gabarito em ambos e as alternativas incorretas são praticamente as mesmas. A segunda acrescenta contexto de paciente de alto risco e verificação de interações. **Suspeita forte; decidir se o acréscimo clínico é material ou insuficiente.** |
| `III-125` × `VII-18` | **0,5027 / 0,5000 / 0,3692** | Ambos cobram teste de cura para *H. pylori*: pelo menos quatro semanas após antibióticos e retirada de PPI por cerca de duas semanas quando possível. **Suspeita forte de quase-duplicata.** |
| `III-124` × `VII-17` | **0,4797 / 0,3077 / 0,3469** | Ambos perguntam o regime empírico preferido para *H. pylori* quando suscetibilidade é desconhecida; terapia quádrupla otimizada com bismuto por 14 dias é a resposta correta em ambos. **Suspeita forte de quase-duplicata.** |
| `I-89` × `III-107` | **0,4427 / 0,3000 / 0,2500** | Epiglotite aguda do adulto com sialorreia/voz abafada e estridor; em ambos, a prioridade é proteger a via aérea em ambiente controlado, com equipe experiente e antimicrobiano apropriado. **Suspeita forte de quase-duplicata.** |
| `X-29` × `I-73` | **0,3182 / 0,2000 / 0,2958** | Ambos tratam de terapia antiamiloide em Alzheimer inicial/MCI com biomarcadores, seleção rigorosa e monitorização de ARIA por RM; gabaritos, distratores e explicações são muito próximos. **Suspeita forte de quase-duplicata.** |
| `I-35` × `I-38` | **0,3865 / 0,1579 / 0,2267** | Lombalgia aguda/mecânica sem sinais de alarme; ambos recomendam AINE se seguro, atividade e medidas conservadoras, e rejeitam imagem precoce/repouso absoluto. **Sobreposição clínica forte; decidir se o segundo item acrescenta avaliação de competência suficiente.** |
| `III-8` × `III-136` | **0,3949 / 0,2917 / 0,2222** | Cirrose/doença hepática, sepse e lesões cutâneas bolhosas após exposição marinha ou ostras cruas; ambos pedem o agente e têm *Vibrio vulnificus* como resposta. **Suspeita forte de quase-duplicata.** |
| `II-16` × `X-52` | **0,0000 / 0,0000 / 0,2759** | Títulos diferentes, mas ambos pedem abordagem inicial da compressão medular metastática e compartilham RM urgente, dexametasona e avaliação para cirurgia/radioterapia como elementos de resposta. A similaridade lexical é baixa, mas o objetivo clínico e o plano de resposta convergem. **Candidato semântico importante para decisão humana.** |
| `I-84` × `X-51` | **0,1315 / 0,0588 / 0,1970** | Ambos cobram corticoide oral iniciado nas primeiras 72 horas para paralisia de Bell e proteção ocular; um pergunta tratamento na apresentação de 24 horas, outro pergunta qual terapia melhora recuperação quando iniciada cedo. **Possível repetição do mesmo objetivo; confirmar se existe distinção de aprendizagem relevante.** |
| `VI-6` × `X-4` | **0,1765 / 0,1579 / 0,2063** | Ambos cobram a terminologia `contrast-associated AKI` quando a causalidade do contraste não pode ser comprovada. `VI-6` também inclui avaliação individual de risco, hidratação e indicação; `X-4` é mais diretamente terminológico. **Sobreposição substancial; decidir se o elemento preventivo justifica manter ambos.** |

Essas avaliações indicam a melhor fila de revisão, não uma ordem automática de exclusão. Nenhum par foi apagado ou bloqueado no banco porque não houve importação do corpus.

## 4. Pares que pedem distinção explícita — não tratar como duplicatas por score

| IDs | Por que a semelhança não confirma duplicação |
|---|---|
| `I-50` × `I-51` — febre de origem indeterminada | Um pergunta a definição/conceito moderno de FOI; o outro, a variação etiológica por idade, região e contexto. **Manter distintos provisoriamente**, documentando os objetivos. |
| `III-95` × `III-93` — listeriose na gestação | Um pergunta tratamento de bacteremia por *Listeria*; o outro, exposição alimentar característica. São competências diferentes. |
| `VI-35` × `VI-36` — nefrite intersticial aguda | Um cobre o quadro induzido por fármacos de modo geral; o outro, quando considerar corticosteroide. A relação temática não basta para fundi-los. |
| `V-69` × `V-70` — ventilação mecânica | Um define ventilação controlada por pressão; o outro, pressão de suporte, que tem disparo e ciclagem diferentes. O contraste pode ser didaticamente intencional. |
| `II-93` × `II-94` — apixabana/dabigatrana | Ambos perguntam alvo farmacológico, mas são agentes com alvos diferentes. Similaridade de molde não é duplicidade de conhecimento. |
| `III-64` / `III-65` / `III-66` / `III-67` — mecanismos de antimicrobianos | A frase-base é repetida, mas cada item pergunta o mecanismo de uma classe/fármaco diferente. Revisar a sequência como conjunto de aprendizagem, não removê-la como duplicata textual. |
| `IX-94` × `X-61` — hipomagnesemia/radiculopatia | O modelo “qual condição não é causa típica?” é parecido, mas os tópicos e respostas-alvo não se sobrepõem. É um falso positivo lexical claro. |
| `I-85` × `I-86` — perda auditiva assimétrica/tinnitus unilateral | O primeiro parte de assimetria já confirmada e pergunta a investigação retrococlear; o segundo inclui a sequência audiometria → confirmação de assimetria → RM. Podem ser mantidos se essa distinção permanecer explícita. |
| `I-105` × `IV-11` — manobra de Valsalva/HCM | Ambos cobram a intensificação do sopro da HCM pela redução da pré-carga; um situa a manobra no diferencial com estenose aórtica. **Sobreposição relevante**, mas requer decisão se o contexto diferencial é valor acrescentado suficiente. |
| `VI-24` × `IX-83` — doença renal diabética | Ambos citam SGLT2i para proteção renal na albuminúria; um resume manejo integrado e o outro foca proteção adicional além do controle pressórico. Manter ambos apenas se os objetivos forem diferenciados materialmente. |
| `I-10` × `II-24` — rastreamento de câncer de pulmão | Ambos aplicam critérios de elegibilidade à TC de baixa dose; um pergunta critérios gerais, o outro apresenta uma pessoa de 60 anos com 25 maços-ano. Possível repetição entre recall e aplicação clínica: precisa de decisão editorial. |

Outros candidatos permanecem no artefato completo do CI; a similaridade superficial não deve alterar conteúdo nem gabarito automaticamente.

## 5. Pré-filtro integral por tópico repetido

Os 28 grupos de tópicos normalizados repetidos continuam sendo a fila inicial independente do score lexical:

| Tópico normalizado | IDs |
|---|---|
| Síndrome de lise tumoral | `II-17`, `II-18` |
| Anemia megaloblástica | `I-143`, `II-62` |
| Neutropenia febril | `II-12`, `V-78` |
| Fibromialgia | `VIII-85`, `VIII-86` |
| ME/CFS | `I-57`, `X-73` |
| Rastreamento de câncer de pulmão | `I-10`, `II-24` |
| Cefaleia thunderclap e HSA | `I-31`, `V-95` |
| Estenose lombar | `I-36`, `I-37` |
| Febre de origem indeterminada | `I-50`, `I-51` |
| Paralisia de Bell | `I-84`, `X-51` |
| Compressão medular metastática | `II-16`, `X-52` |
| Câncer de cabeça e pescoço | `II-22`, `II-23` |
| Asplenia e sepse | `III-5`, `III-6` |
| *Vibrio vulnificus* | `III-8`, `III-136` |
| Fasciíte necrosante | `III-9`, `III-31`, `III-85` |
| Quimioprofilaxia da malária | `III-15`, `III-258` |
| Abscesso pulmonar | `III-23`, `III-24` |
| Peritonite bacteriana espontânea | `III-35`, `VII-91` |
| ESBL | `III-72`, `III-73` |
| Difteria | `III-91`, `III-92` |
| Listeriose na gestação | `III-93`, `III-95` |
| Coqueluche | `III-114`, `III-115` |
| Pneumonia associada à ventilação | `III-20`, `III-127` |
| Lesão renal aguda associada a contraste | `VI-6`, `X-4` |
| Peritonite em diálise peritoneal | `III-36`, `VI-19` |
| Doença renal diabética | `VI-24`, `IX-83` |
| Demência frontotemporal | `I-72`, `X-32` |
| Cessação do tabagismo | `I-11`, `X-95` |

## 6. Próximos bloqueios

1. Registrar adjudicação humana para os 11 pares de prioridade alta e os demais pares de sobreposição relevante.
2. Rodar novamente o workflow atualizado após a correção do teste de banco descartável; confirmar o teste de importação/idempotência e a rejeição de conteúdo divergente.
3. Obter exportação somente-leitura da produção e comparar os 1.281 itens com todo o conteúdo publicado.
4. Completar revisão médica/editorial e QA em staging antes de qualquer decisão de promoção.

Estado final desta etapa: `FULL_REPOSITORY_EXACT_DEDUP_COMPLETE`; `FULL_CORPUS_CANDIDATE_GENERATION_COMPLETE`; `EDITORIAL_ADJUDICATION_PENDING`; `PRODUCTION_DB_DEDUP_PENDING`; `IMPORTER_INTEGRATION_CI_PENDING`.
