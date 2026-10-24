# Harrison 20e — auditoria-piloto de fidelidade entre source_id e conteúdo adaptado

Branch: `content/pmpe-harrison-section-i-complete`  
Data: 2026-10-24  
Estado: `PILOT_60_SOURCE_IDS_REVIEWED / 51_REALIGNED / FULL_CORPUS_SOURCE_FIDELITY_AUDIT_PENDING`

## 1. Resultado

Após o piloto inicial de 43 IDs, foram revisados diretamente no material de origem mais 17 IDs distintos que haviam sido deslocados em adaptações posteriores: III-5, III-35, VI-19, VIII-85, VIII-86, III-91, I-10, X-95, I-143, II-62, III-72, III-73, III-114, III-115, IX-69, X-94 e V-78. Isso eleva o registro consolidado a **60 IDs de origem revisados**. Os itens VI-24 e IX-83 também foram rechecados e restaurados porque as versões ativas haviam regredido, mas eles já constavam do piloto anterior e não entram novamente na contagem.

O resultado revelou um problema mais crítico do que a semelhança textual: vários itens do lote cobriam um objetivo clínico diferente do identificado pelo próprio `source_id`. Isso criou candidatos a duplicata que eram, em parte, artefatos de desvio de conteúdo na adaptação.

- IDs de origem conferidos diretamente no PDF: **60**.
- Itens re-alinhados à competência clínica de origem na branch: **51**.
- Itens mantidos por estarem alinhados ou por constituírem modernização defensável: **9**.
- Questões removidas/apagadas: **0**.
- Estado editorial dos itens modificados: continua `PREPARED_QA`.
- Importação/publicação: não realizada.

As correções iniciais foram commitadas em `4356c73da1e81793e71a58865232439dd7c340e2`; correções adicionais prosseguiram em commits posteriores da mesma branch, incluindo `e272a5582265edd7f59052f64dc6bc783e13fda1`, `d130c3b711e21a4937b8345fbfba0aaba22cd6df` e `5c8c94fd1bf0df861b984d86dcc34bb031c5316b`. A nova validação estrutural, o gerador integral de candidatos e o teste de importação em banco efêmero devem ser confirmados pelo CI do commit mais recente antes de fechar este checkpoint.

### Cobertura integral dos identificadores de origem

A extração do texto pesquisável do PDF original identificou **1.281 IDs únicos**, cobrindo sequencialmente todas as numerações de pergunta nas dez seções. O índice de lotes ativos tem exatamente os mesmos intervalos, sem lacunas ou IDs duplicados:

| Seção | Intervalo no PDF e no índice | IDs cobertos |
|---|---:|---:|
| I | I-1 a I-156 | 156/156 |
| II | II-1 a II-95 | 95/95 |
| III | III-1 a III-286 | 286/286 |
| IV | IV-1 a IV-171 | 171/171 |
| V | V-1 a V-95 | 95/95 |
| VI | VI-1 a VI-46 | 46/46 |
| VII | VII-1 a VII-118 | 118/118 |
| VIII | VIII-1 a VIII-95 | 95/95 |
| IX | IX-1 a IX-123 | 123/123 |
| X | X-1 a X-96 | 96/96 |
| **Total** | **I-1–X-96, por seção** | **1.281/1.281** |

**Limite importante:** a cobertura dos identificadores está completa, mas isso não comprova que cada enunciado adaptado mantém a competência clínica original. A comparação de conteúdo continua sendo piloto: **60/1.281 IDs revisados, 51 realinhados e nove mantidos**; a auditoria de fidelidade de conteúdo de todos os itens ainda está pendente.

## 2. Divergências corrigidas

| ID | Objetivo original, em resumo | Desvio encontrado na versão anterior | Correção aplicada |
|---|---|---|---|
| `I-31` | Próxima etapa após TC sem contraste normal em paciente com cefaleia abrupta e forte suspeita de HSA | Perguntava qual era o exame inicial e selecionava TC, tornando-se semelhante a `V-95` | Refeito para investigar HSA persistente após TC normal, com punção lombar quando a suspeita residual justificar estudo adicional |
| `V-95` | Interpretar quadro sugestivo de HSA e reconhecer o papel da xantocromia no LCR | Também perguntava exame inicial de cefaleia em trovoada | Refeito para testar o achado de LCR que apoia HSA quando a punção está indicada |
| `III-239` | Tratamento antifúngico no contexto da questão precedente sobre candidíase disseminada em paciente neutropênico | Reescrito como tratamento de aspergilose invasiva, duplicando conceitualmente `III-244` | Refeito para testar que flucitosina não deve ser usada isoladamente como terapia rotineira de candidíase invasiva |
| `III-124` | Avaliar a escolha de esquemas de erradicação de H. pylori frente à resistência antimicrobiana | Perguntava qual regime de primeira linha escolher, sobrepondo-se a `VII-18` | Refeito para o princípio de reservar esquemas com levofloxacino para suscetibilidade demonstrada |
| `VII-17` | Testes diagnósticos não invasivos para H. pylori | Perguntava qual esquema de tratamento utilizar | Refeito para teste respiratório da ureia/antígeno fecal e limitações de falsos negativos |
| `VII-18` | Terapia inicial de úlcera duodenal associada a H. pylori | Perguntava sobre teste de cura, sobrepondo-se a `III-125` | Refeito para escolha do tratamento inicial empírico, com terapia quádrupla otimizada com bismuto por 14 dias quando apropriado |
| `I-89` | Papel da vacinação contra Hib na redução da epiglotite pediátrica | Perguntava prioridade de proteção de via aérea, sobrepondo-se a `III-107` | Refeito para o objetivo de prevenção: vacina contra `Haemophilus influenzae` tipo b |
| `I-73` | Epidemiologia e apresentação clínica da doença de Alzheimer | Perguntava sobre terapia antiamiloide, sobrepondo-se a `X-29` | Refeito para a epidemiologia/padrão de apresentação da doença de Alzheimer |
| `I-35` | Identificar tratamento que não deve ser usado no caso de lombalgia com radiculopatia | Perguntava qual conduta geral recomendar, sobrepondo-se a `I-38` | Refeito para evitar repouso prolongado no leito |
| `III-8` | Escolha do antibiótico para sepse por V. vulnificus após exposição a frutos do mar em paciente com cirrose | Perguntava para identificar o patógeno, sobrepondo-se a `III-136` | Refeito para o tratamento antimicrobiano empírico (cefalosporina de terceira geração associada a doxiciclina) |
| `II-16` | Primeira intervenção na compressão medular metastática com déficit neurológico grave | Perguntava manejo amplo, sobrepondo-se a `X-52` | Refeito para intervenção farmacológica imediata com corticosteroide sistêmico quando indicado, em paralelo à avaliação emergencial |
| `X-52` | Próxima conduta após RM demonstrar compressão medular metastática | Perguntava abordagem inicial genérica, sobrepondo-se a `II-16` | Refeito para encaminhamento urgente à equipe de cirurgia/coluna e oncologia radioterápica para decisão sobre tratamento definitivo |
| `I-84` | Identificar o nervo craniano ligado à paralisia facial periférica e alteração do paladar | Perguntava terapia de paralisia de Bell, sobrepondo-se a `X-51` | Refeito para o nervo facial (VII) |
| `VI-6` | Reconhecer afirmação incorreta sobre mecanismo, evolução laboratorial e sedimento na AKI associada a contraste | Perguntava apenas a terminologia contemporânea de AKI pós-contraste, sobrepondo-se a `X-4` | Refeito para sedimento urinário e evolução/mecanismo da lesão |
| `X-4` | Identificar qual opção não é fator de risco para nefropatia associada a contraste | Perguntava nomenclatura da lesão renal associada a contraste | Refeito para distinguir fator de risco verdadeiro de menor volume de contraste |
| `III-125` | Próximo passo para verificar persistência de H. pylori em paciente com sintomas persistentes após tratamento | Perguntava apenas o intervalo do teste de cura | Refeito para escolha do teste respiratório como próximo passo, incluindo o preparo adequado antes do teste |

## 3. IDs mantidos após a verificação

| ID | Justificativa |
|---|---|
| `III-244` | A questão original e a adaptação mantêm o foco no tratamento inicial de aspergilose invasiva |
| `III-107` | Mantém o foco no manejo emergencial da epiglotite no adulto |
| `X-29` | Modernização clinicamente defensável do tema de MCI devido à doença de Alzheimer. A redação limita a consideração de terapia antiamiloide a pacientes selecionados, com doença inicial e confirmação de patologia amiloide; não deve implicar prevenção garantida da conversão de qualquer MCI |
| `I-38` | Mantém o foco em manejo de lombalgia aguda sem sinais de alarme, incluindo manutenção gradual de atividade |
| `III-136` | Mantém o reconhecimento do agente etiológico `Vibrio vulnificus` no cenário clínico original |
| `X-51` | Mantém o foco no tratamento precoce da paralisia de Bell, diferentemente da identificação do nervo em `I-84` |

## 4. Verificações adicionais de fidelidade fora dos 11 pares iniciais

Na inspeção de outros candidatos e grupos temáticos, foram conferidos mais oito IDs. Cinco estavam desalinhados com a competência original e foram reescritos; três foram mantidos com objetivos distintos.

| ID | Objetivo original em resumo | Problema na versão anterior | Correção aplicada |
|---|---|---|---|
| `VI-35` | Identificar em qual causa de nefrite intersticial corticosteroides têm maior chance de melhorar recuperação renal a longo prazo | Perguntava uma regra geral sobre nefrite intersticial induzida por fármacos | Refeito para favorecer a indicação em nefrite intersticial associada à sarcoidose, distinguindo fibrose estabelecida e AIN alérgica |
| `VI-36` | Reconhecer que nenhum dos achados listados confirma confiavelmente nefrite intersticial alérgica | Perguntava quando considerar corticoide | Refeito para explicar os limites de eosinofilia/eosinofilúria e de sedimento urinário como testes confirmatórios |
| `III-31` | Caso de sepse com inflamação necrosante da parede torácica, sem infecção do parênquima pulmonar; identificar o agente | Retinha apenas a pergunta genérica sobre GAS na fasciíte necrosante, perdendo o cenário clínico e o contexto da CT | Refeito com textualização da CT original e escolha de *Streptococcus pyogenes* |
| `III-23` | Identificar a afirmação falsa entre características de abscessos pulmonares primários | Perguntava apenas um princípio verdadeiro de tratamento, sobrepondo-se a `III-24` | Refeito para recuperar o formato “EXCETO” e a distinção sobre indicação cirúrgica |
| `I-50` | Escolher qual paciente satisfaz os critérios clássicos de febre de origem indeterminada | Perguntava genericamente a definição de FOI | Refeito como questão clínica de aplicação dos critérios (febre documentada, duração prolongada e investigação inconclusiva) |

IDs mantidos após esta verificação adicional:
- `III-85`: cenário de fasciíte necrosante tipo II e agente GAS.
- `III-24`: tratamento antimicrobiano de abscesso pulmonar por aspiração.
- `I-51`: epidemiologia/prognóstico da febre de origem indeterminada.

**Nota de controle:** o piloto consolidado registra 60 IDs revisados, 51 realinhados e nove mantidos; a auditoria de fonte ainda não cobre todos os 1.281 itens. Há revisões adicionais em lotes que já estavam representados no piloto e que, por isso, não foram contadas novamente. Outros IDs ainda podem apresentar deslocamento de competência.

## 5. Verificação adicional — hemocromatose (IX-113 a IX-115)

O texto original do Harrison 20e confirma três objetivos sequenciais diferentes, que estavam deslocados nos lotes ativos e foram corrigidos em `BATCH_022_MODERNIZE_SECTION_IX_PART3.json`:

| ID | Objetivo original | Desvio antes da correção | Versão corrigida |
|---|---|---|---|
| `IX-113` | Qual medida NÃO deve ser parte do tratamento de hemocromatose | Perguntava os exames bioquímicos iniciais | Questão “EXCETO” sobre o tratamento, com suplementação de vitamina C em altas doses como resposta incorreta na sobrecarga de ferro |
| `IX-114` | Primeiro passo de rastreamento em pessoa assintomática com história familiar compatível | Perguntava diretamente sobre o gene HFE | Saturação de transferrina + ferritina como avaliação bioquímica inicial; genotipagem é considerada conforme o contexto |
| `IX-115` | Identificar a causa provável num quadro clínico típico de sobrecarga sistêmica de ferro | Perguntava orientação de estilo de vida e tratamento | Mantém o quadro de hemocromatose e pergunta sobre a avaliação genética HFE após confirmação bioquímica da sobrecarga |

A correção do item IX-113 foi conferida contra as diretrizes EASL para hemocromatose, que recomendam evitar suplementos de vitamina C, especialmente antes da depleção de ferro. Referências: [EASL Clinical Practice Guidelines on haemochromatosis, Journal of Hepatology (2022)](https://www.journal-of-hepatology.eu/article/S0168-8278%2822%2900211-2/abstract) e [registro PubMed](https://pubmed.ncbi.nlm.nih.gov/35662478/).

## 6. Verificação de fidelidade — pares de alta similaridade

A triagem semântica indicou pares com potencial sobreposição. A comparação com o PDF original revelou alguns desvios de mapeamento entre source_id e competência, que foram corrigidos antes de adjudicar duplicidade.

| ID | Objetivo do Harrison original | Desvio observado antes da correção | Correção aplicada |
|---|---|---|---|
| `III-24` | Seleção da terapia do abscesso pulmonar por aspiração e compreensão da cobertura da flora mista | A versão ativa já abordava cobertura anaeróbia, mas era redundante com III-150 ao usar praticamente o mesmo cenário/objetivo | Focado na inadequação de metronidazol isolado: embora tenha atividade contra anaeróbios, não cobre de forma adequada os estreptococos facultativos/microaerófilos que podem coexistir na flora mista. A questão permanece dentro do objetivo terapêutico da fonte e testa a razão farmacológica. |
| `III-150` | Intervenção inicial no quadro de provável abscesso pulmonar em homem em situação de rua, com etilismo crônico, perda ponderal, sintomas respiratórios, halitose e cavidade com nível hidroaéreo | O cenário específico e o diferencial clínico da fonte tinham sido reduzidos a uma pergunta genérica sobre escolha empírica | Cenário clínico restaurado em redação própria; escolha empírica de ampicilina-sulbactam preservada. A explicação explicita que IGRA negativo isoladamente não exclui tuberculose ativa; investigação respiratória e precauções dependem da suspeita clínica. |
| `VI-24` | Achado característico da nefropatia associada ao diabetes tipo 1 | Tinha sido transformado numa pergunta geral sobre estratégia moderna renoprotetora e SGLT2i | Refeito para avaliar a associação frequente com retinopatia diabética na nefropatia estabelecida do diabetes tipo 1; mantém retinopatia como gabarito e explica por que sua ausência deve levantar etiologias alternativas. |
| `I-85` | Diante de perda auditiva relacionada a exposição crônica a ruído, reconhecer o achado esperado no teste de Weber | Tinha sido deslocada para investigação por RM de perda auditiva assimétrica, objetivo que não corresponde ao item original | Refeito com a vinheta ocupacional e o teste de Weber; na perda sensorioneural assimétrica, o som lateraliza para o ouvido com melhor audição. |
| `I-86` | No paciente de I-85, escolher o próximo exame para caracterizar a perda auditiva | Tinha sido transformada em avaliação inicial de tinnitus unilateral com RM posterior | Refeito para audiometria tonal e vocal completas, que estabelecem gravidade, tipo e lateralidade antes de decidir por imagem conforme os achados. |
| `VIII-45` | Identificar o agente entérico relacionado a artrite reativa após episódio de diarreia, com sintomas articulares e geniturinários subsequentes | Tinha sido transformada em uma questão de seleção de terapia-alvo para artrite psoriásica, duplicando tematicamente o objetivo de `VIII-40` e desviando-se da fonte | Refeito para a vinheta de artrite reativa pós-diarreia e escolha de `Shigella flexneri` como agente provável, mantendo cinco alternativas, um único gabarito e estado `PREPARED_QA`. A sobreposição lexical VIII-40/VIII-45 era, portanto, um falso positivo causado pelo desvio de origem. |
| `IX-83` | Identificar em que paciente a albuminúria está confirmada a ponto de apoiar IECA/BRA | Tinha sido deslocado para proteção renal com SGLT2i, sem avaliar a confirmação do marcador | Refeito para exigir albuminúria persistente e contexto de diabetes com hipertensão. O critério editorial segue duas de três medidas de relação albumina/creatinina alteradas ao longo de 3–6 meses; hiperglicemia importante, febre/infecção e exercício podem elevar temporariamente o resultado. |

| `VIII-77` | Estimar a prevalência de osteoartrite sintomática do joelho nos Estados Unidos em pessoas com 60 anos ou mais | Tinha sido convertida em orientação genérica sobre como apresentar números epidemiológicos, sem testar o fato solicitado na fonte | Refeito para perguntar a prevalência aproximada de osteoartrite sintomática do joelho em maiores de 60 anos; gabarito **12%**, conforme o Harrison 20e. |
| `IX-92` | Reconhecer uma afirmação verdadeira sobre a epidemiologia da síndrome metabólica | Tinha sido convertida em uma pergunta genérica sobre como apresentar prevalência, removendo o objetivo epidemiológico original | Refeito para testar que a coexistência de síndrome metabólica em pessoas com diabetes está associada a maior prevalência de doença cardiovascular; distratores recuperam erros sobre sexo após 60 anos, IMC versus circunferência abdominal e comparações populacionais. |

As questões permanecem em `PREPARED_QA`. Nenhuma delas foi importada, publicada ou ativada.

**Verificação clínica atual:** os critérios de confirmação da albuminúria e a indicação de IECA/BRA foram conferidos nas *Standards of Care in Diabetes—2026* da ADA, seção de doença renal ([publicação oficial](https://doi.org/10.2337/dc26-S011)) e seção cardiovascular/hipertensão ([publicação oficial](https://doi.org/10.2337/dc26-s010)). A escolha empírica com beta-lactâmico/inibidor de beta-lactamase e a inadequação de metronidazol isolado foram verificadas no [MSD Manual Professional — Lung Abscess](https://www.merckmanuals.com/professional/pulmonary-disorders/lung-abscess/lung-abscess) e no material de referência clínica [AccessMedicine 2025 — Anaerobic Infections, Chest](https://accessmedicine.mhmedical.com/content.aspx?TopLevelContentDisplayName=Quick+Reference&bookid=3516&sectionid=289624597).

## 7. Verificações adicionais após o piloto anterior

Após a conciliação do piloto anterior, foram corrigidos mais 16 IDs distintos, mantendo todos em `PREPARED_QA` e sem publicação:

| ID | Objetivo restabelecido a partir do Harrison 20e | Correção aplicada |
|---|---|---|
| `III-5` | Antibioticoterapia empírica imediata para sepse fulminante pós-esplenectomia | Restaurada ceftriaxona associada a vancomicina no cenário de choque |
| `III-35` | Apresentação/diagnóstico de peritonite bacteriana espontânea | Recuperado o achado de febre e esclarecido o cálculo de PMN absoluto no líquido ascítico |
| `VI-19` | Agente mais provável na peritonite associada à diálise peritoneal | Restaurada a flora cutânea, especialmente `Staphylococcus epidermidis` |
| `VIII-85` | Características clínicas da fibromialgia — afirmação EXCETO | Restabelecida a dor difusa como característica, não dor restrita a articulações específicas |
| `VIII-86` | Tratamento da fibromialgia — terapia que não deve ser usada rotineiramente | Restabelecida a rejeição de opioides fortes crônicos, como oxicodona, como terapia rotineira |
| `III-91` | Epidemiologia/fatores de risco para difteria adulta | Restaurado o alcoolismo como fator de risco e corrigidos os distratores sobre reservatório e imunidade |
| `I-10` | Comunicação de benefícios e riscos do rastreamento de câncer de pulmão | Restaurado o balanço da TC de baixa dose: benefício em alto risco, falsos positivos, radiação e exames invasivos |
| `X-95` | Escolha de suporte para cessação do tabagismo após tentativas anteriores | Restaurada a recomendação de aconselhamento/seguimento combinado a farmacoterapia apropriada |
| `I-143` | Tratamento específico após confirmação de deficiência de B12 | Separado o objetivo de reposição da vitamina do diagnóstico etiológico de anemia perniciosa |
| `II-62` | Diagnóstico provável de anemia perniciosa em macrocitose com esfregaço megaloblástico | Restaurada a vinheta clínica original e o diagnóstico provável |
| `III-72` | Mecanismo e transmissão de resistência por ESBL | Restaurada a transmissão horizontal mediada por plasmídeo no contexto de surto em UTI |
| `III-73` | Antibiótico empírico com maior probabilidade de atividade contra ESBL | Restaurado meropenem como opção empírica no cenário grave descrito |
| `III-114` | Epidemiologia da coqueluche | Restaurada a taxa de ataque de pelo menos 80% entre contatos domiciliares não imunizados |
| `III-115` | Diagnóstico da coqueluche em paciente com tosse paroxística | Restaurada a utilidade de teste molecular em amostra nasofaríngea |
| `IX-69` | Epidemiologia mundial do diabetes mellitus | Restaurada a afirmação de que a prevalência dos tipos 1 e 2 está aumentando mundialmente |
| `X-94` | Riscos epidemiológicos do tabagismo | Restaurada a estimativa aproximada de 90% da doença vascular periférica em não diabéticos atribuível ao tabagismo |
| `V-78` | Regime antimicrobiano empírico em febre neutropênica com cateter PICC, sem choque | Restaurada a vinheta de pós-transplante com PICC e a cobertura inicial antipseudomonas associada à vancomicina, com reavaliação e descalonamento conforme culturas |

**Revalidação de itens já contabilizados:** `VI-24` voltou a cobrar o achado característico da nefropatia do diabetes tipo 1 (associação frequente com retinopatia), e `IX-83` voltou a cobrar confirmação de albuminúria persistente antes de orientar bloqueio do SRAA. Ambos já constavam do piloto anterior; foram corrigidos novamente porque o conteúdo ativo havia regredido, sem duplicar a contagem consolidada.

## 8. O que essa auditoria ainda não prova

Esta é uma auditoria-piloto expandida de fidelidade de fonte para **43 IDs** selecionados a partir de pares candidatos e tópicos repetidos. **Não é uma auditoria de fidelidade para todas as 1.281 questões.** A frequência de desvios encontrados é suficiente para manter o bloqueio de importação até expandir a verificação a outras áreas do corpus, priorizando pares lexicalmente similares e IDs cujos tópicos parecem não corresponder ao conteúdo da fonte.

Não se deve excluir uma questão somente por ela parecer duplicada. A política é preservar o ID e o objetivo original; quando necessário, reescrever o item para que as duas questões testem competências distintas. A modernização clínica pode alterar recomendações ou terminologia, mas deve manter a finalidade educacional do item original.

## 9. Próximos passos

1. CI concluído com sucesso em [40134978910](https://github.com/luandev93/aprova/actions/runs/40134978910) após restaurar V-78 e reconciliar seu índice; os 57 dry-runs, a auditoria integral e os testes de idempotência do importador em PostgreSQL efêmero passaram.
2. Inspecionar os pares restantes de prioridade média, documentando quando a sobreposição é complementar e quando requer nova diferenciação. I-134/VII-28 segue em revisão média após a correção de contexto.
3. Expandir a auditoria de fidelidade de `source_id` às outras comparações de maior similaridade antes de aprovar qualquer lote.
4. Executar a comparação com o banco publicado apenas depois de gerar a exportação somente-leitura por procedimento autorizado.
