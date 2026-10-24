# Harrison 20e — auditoria-piloto de fidelidade entre source_id e conteúdo adaptado

Branch: `content/pmpe-harrison-section-i-complete`  
Data: 2026-10-24  
Estado: `PILOT_22_SOURCE_IDS_REVIEWED / 16_REALIGNED / FULL_CORPUS_SOURCE_FIDELITY_AUDIT_PENDING`

## 1. Resultado

Após a varredura inicial de quase-duplicatas, comparei **22 IDs de origem** (os 11 pares prioritários) diretamente com os enunciados correspondentes no PDF original do Harrison 20e e com os lotes JSON ativos.

O resultado revelou um problema mais crítico do que a semelhança textual: vários itens do lote cobriam um objetivo clínico diferente do identificado pelo próprio `source_id`. Isso criou candidatos a duplicata que eram, em parte, artefatos de desvio de conteúdo na adaptação.

- IDs de origem conferidos diretamente no PDF: **22**.
- Itens re-alinhados à competência clínica de origem na branch: **16**.
- Itens mantidos por estarem alinhados ou por constituírem modernização defensável: **6**.
- Questões removidas/apagadas: **0**.
- Estado editorial dos itens modificados: continua `PREPARED_QA`.
- Importação/publicação: não realizada.

As correções foram commitadas no branch na revisão `4356c73da1e81793e71a58865232439dd7c340e2`. A nova validação estrutural, o gerador integral de candidatos e o teste de importação em banco efêmero devem ser confirmados pelo CI antes de fechar este checkpoint.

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

## 4. O que essa auditoria ainda não prova

Esta é uma auditoria-piloto de fidelidade de fonte para 22 IDs selecionados a partir de 11 pares candidatos. **Não é uma auditoria de fidelidade para todas as 1.281 questões.** A frequência de desvios encontrados é suficiente para manter o bloqueio de importação até expandir a verificação a outras áreas do corpus, priorizando pares lexicalmente similares e IDs cujos tópicos parecem não corresponder ao conteúdo da fonte.

Não se deve excluir uma questão somente por ela parecer duplicada. A política é preservar o ID e o objetivo original; quando necessário, reescrever o item para que as duas questões testem competências distintas. A modernização clínica pode alterar recomendações ou terminologia, mas deve manter a finalidade educacional do item original.

## 5. Próximos passos

1. Aguardar/inspecionar o CI do commit de correção `4356c73`: validação estrutural, dry-run dos 57 lotes, análise de candidatos e importação idempotente em PostgreSQL efêmero.
2. Regenerar e inspecionar o relatório de quase-duplicatas, pois as métricas anteriores pertencem à versão anterior do conteúdo e não devem ser tratadas como atuais.
3. Expandir a auditoria de fidelidade de `source_id` às outras comparações de maior similaridade antes de aprovar qualquer lote.
4. Executar a comparação com o banco publicado apenas depois de gerar a exportação somente-leitura por procedimento autorizado.
