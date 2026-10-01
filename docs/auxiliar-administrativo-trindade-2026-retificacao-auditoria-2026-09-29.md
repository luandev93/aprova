# Retificação editorial e técnica — 29/09/2026

Branch: `content/auxiliar-administrativo-trindade-2026`. Escopo: leitura dos 59 arquivos tópicos (1.200 questões) e dos oito manifestos v3 mais seis arquivos de desafio-simulado (8.869 questões versionadas). Nenhuma consulta ao PostgreSQL de produção; as 50 questões de calibração não entram nas estatísticas abaixo.

## Correção do comparador

O bloqueio de alternativas/enunciados repetidos agora preserva NFC, maiúsculas, acentos e pontuação, condensando somente espaços. Acentuação, crase, pontuação e caixa podem constituir a própria resposta. A normalização ampla permanece somente na triagem lexical do acervo versionado. Inspeção dos 1.200 tópicos com a igualdade estrita: zero pares de alternativas literalmente repetidas. Um par de enunciados idênticos (CN-015/CR-004) foi diferenciado com contexto. A caixa diferente em ORT-025 constitui distinção válida, não duplicata.

## Acervo versionado

A comparação de enunciados normalizados encontrou inicialmente quatro itens com colisão exata no texto do comando: INF-KEY-006, POR-CN-025, POR-CR-013 e POR-ORT-004. Os quatro comandos eram genéricos e foram especificados, sem trocar gabaritos. Em POR-CR-013, a instrução original pedia uma crase correta enquanto a opção defensável era `frente a frente`, sem crase; a pergunta foi corrigida para avaliar a grafia da expressão. Isso exige revisão humana da unicidade da resposta.

O comparador lexical (Jaccard de tokens >= 0,55) sinalizou **147 pares envolvendo 43 itens** antes dessas retificações. Cada par precisa de decisão editorial sobre operação cognitiva, alternativas e fundamento. Muitos comandos genéricos elevam a similaridade sem que o objeto da pergunta coincida, mas a triagem não pode ser aprovada automaticamente. Reexecutar o script após estas edições e conservar o relatório integral.

## Viés de comprimento da alternativa correta

Métrica exploratória por questão: comprimento em caracteres da correta dividido pela média do comprimento das quatro erradas. Não é, por si só, prova de que o gabarito pode ser inferido em cada item; mostra o padrão agregado. Uma correta mais de 25% maior que a média dos distratores ocorre em:

| Disciplina | Itens | Razão média | >1,25 | >1,50 |
|---|---:|---:|---:|---:|
| Conhecimentos Profissionais | 480 | 2,655 | 452 | 434 |
| Direito Administrativo | 300 | 2,627 | 264 | 252 |
| Informática | 180 | 1,493 | 107 | 70 |
| Língua Portuguesa | 240 | 1,169 | 52 | 36 |

Na amostra lida de 18 questões (três primeiras de cada um dos três primeiros tópicos de CP e DA), o padrão é visível: a correta costuma reunir regra e ressalva, enquanto os erros são absolutos ou caricaturais. Exemplos: ATD-001, ATD-006, PROT-001, AG-001, ATO-003. A revisão deverá reescrever distratores como alternativas plausíveis e comparáveis em informação, preservando uma única correta. Não aplicar alongamento automático, pois isso criaria outro sinal e poderia introduzir ambiguidades.

## Gate e continuidade

- Questões produzidas: 1.200 tópicas + 50 de calibração, todas `PENDENTE`.
- Questões aprovadas globalmente: **0/1.000**.
- Bloqueios: revisão dos 43 itens lexicais, viés sistemático sobretudo nos 780 itens CP/DA, auditoria semântica e normativa, baseline real de produção sem PII, teste isolado e relatório de execução do script após as correções.
- Migration: copiar a 000026 de Médico Plantonista aplicada na linha de produção e reservar 000027 para Auxiliar; conferir `schema_migrations` em leitura antes de qualquer aplicação. **Nenhuma migration executada.**
- Sem manifesto final, importação, publicação ou deploy.

## Continuação da revisão editorial — 29/09/2026

- Reuso cognitivo confirmado em ORT-028 (combinação de grafias quase igual à de Técnico de Enfermagem), RED-002 (mesma decisão sobre campo Assunto de Enfermeiro), CV-005 e CV-006 (mesma aplicação simples de haver/fazer de outros cursos). Os quatro itens foram reautorados com operação diferente; a grafia de `coautor` e `reedição` foi confrontada com o Manual de Comunicação do Senado. Posições do gabarito preservadas.
- Distratores de ATD-027, PROT-013, TRAM-021, BEM-004, PRES-004 e PRES-006 foram reescritos com alternativas comparáveis e erros plausíveis. Os prazos de PRES-004/006 foram conferidos contra o art. 1º e § 1º da Lei 9.873/1999. Todos seguem PENDENTE de revisão editorial independente.
- Nova inspeção estrutural dos 59 arquivos / 1.200 itens: IDs únicos, cinco alternativas distintas, uma correta, nenhum enunciado estritamente repetido. Na comparação com 8.869 questões versionadas: **zero colisões normalizadas e 136 pares lexicais >=0,55 em 38 itens**. A triagem ainda exige leitura semântica; não equivale a aprovação.
- Métrica de comprimento atualizada: CP 448/480 >1,25 (razão média 2,633); DA 261/300 >1,25 (2,562); Informática 107/180 (1,493); Português 52/240 (1,169). O trabalho pontual comprovou o método de revisão, mas o volume remanescente é grande. Nenhum item foi promovido a VALIDADA.

## Segundo lote de continuidade

- CR-003 passou de identificação isolada de `às 8 horas` para comparação entre `de 8h a 12h` e `das 8h às 12h`; CR-009 agora exige distinguir `à norma` e `a esta norma`. Ambos conservam a posição original do gabarito.
- ORT-022 deixou de repetir o trio `sessão/seção/cessão` presente em outro curso; agora aplica `censo/senso` em contexto administrativo, mantendo a posição do gabarito. Os distratores foram revisados para remover erro ortográfico caricatural.
- Última triagem lexical dos 1.200 tópicos contra 8.869 itens versionados: **0 colisões normalizadas; 127 pares >=0,55 em 35 itens**. Alertas por comando genérico ainda necessitam decisão editorial registrada. Nenhum item promovido a VALIDADA.

## Revisão completa de alternativas — AUX-CP-01 (Atendimento ao público)

As 30 questões do tópico foram lidas. Vinte e oito conjuntos de alternativas foram reescritos ao longo dos lotes de retificação (os itens 027 e 030 já tinham proporção aceitável ou foram tratados antes); o objetivo foi retirar erros caricaturais e aproximar a informação contida nos distratores daquela contida na correta, preservando a posição do gabarito e os fundamentos. A Lei 13.460/2017, especialmente atendimento, prioridades, linguagem e Carta de Serviços, foi reconferida em fonte primária. Correções de posição em 008/009 foram feitas imediatamente antes de fechar o lote.

| Métrica CP-01 | Antes da revisão | Depois |
|---|---:|---:|
| Questões | 30 | 30 |
| Razão média de comprimento correta / média das erradas | 1,968 | 1,039 |
| Razão >1,25 | 28 | 0 |
| Razão >1,50 | 26 | 0 |
| Estrutura (cinco opções distintas / uma correta) | 30/30 | 30/30 |

Essas métricas não substituem revisão independente de plausibilidade, dificuldade e unicidade da resposta. `review_status` continua PENDENTE para as 30 questões; gate global permanece 0/1.000. Nenhuma escrita em produção.

## Revisão completa de alternativas — AUX-CP-02 (Recebimento de documentos)

Foram revisados os 28 itens do tópico e reescritas as alternativas de 001–027, com gabaritos e posições preservados. Os erros passaram a refletir confusões plausíveis de fluxo, versões, metadados, anexos, autenticidade, temporalidade e controle de acesso. O item 028, de assertivas, já apresentava alternativas comparáveis. A revisão não afirma validação de todas as premissas legais ou ausência de ambiguidade sem leitura independente.

| Métrica CP-02 | Antes | Depois |
|---|---:|---:|
| Questões | 28 | 28 |
| Razão média de comprimento | 2,228 | 1,007 |
| Razão >1,25 | 27 | 0 |
| Razão >1,50 | 26 | 0 |
| Cinco opções distintas e uma correta | 28/28 | 28/28 |

CP-01 e CP-02 somam 58 itens revisados por tópico, todos ainda PENDENTE. A meta global permanece 0/1.000 até auditoria semântica contra produção e revisão final.

## Revisão completa de alternativas — AUX-CP-03 (Protocolo e tramitação)

Os 30 itens foram lidos e as alternativas de 001–012 e 014–027, 029–030 foram reescritas (013 havia sido retificado em lote anterior; 028 é de assertivas). O foco foi aproximar os distratores de erros reais em registro de entrada, remessa, status, histórico e prazos. O item 005 teve a posição da correta reconferida e corrigida durante o lote. Conferência posterior mostrou as 30 corretas nos campos `is_correct` previstos.

| Métrica CP-03 | Antes | Depois |
|---|---:|---:|
| Questões | 30 | 30 |
| Razão média de comprimento | 2,321 | 1,037 |
| Razão >1,25 | 28 | 0 |
| Razão >1,50 | 26 | 0 |
| Cinco opções distintas e uma correta | 30/30 | 30/30 |

Os três tópicos CP-01–03 somam **88 itens revisados**; todos continuam PENDENTE. O equilíbrio de comprimento é apenas um indicador, sem certificação de dificuldade ou de unicidade semântica.

## Revisão completa de alternativas — AUX-CP-04 (Formulários e requerimentos)

Os 22 itens foram lidos, com alternativas 001–021 reescritas. O item 022 de assertivas manteve suas opções. Em 018, o texto correto e a explicação foram ajustados para explicitar pedido, processo e anexos, e substituir distratores caricaturais por pedidos insuficientemente definidos. A Lei 13.460/2017 (art. 10, § 6º, formulários simplificados e uso facultativo) e o eMAG para acessibilidade de formulários foram consultados em fontes institucionais.

| Métrica CP-04 | Antes | Depois |
|---|---:|---:|
| Questões | 22 | 22 |
| Razão média de comprimento | 2,490 | 1,011 |
| Razão >1,25 | 21 | 0 |
| Razão >1,50 | 20 | 0 |
| Cinco opções distintas e uma correta | 22/22 | 22/22 |

CP-01–04 somam **110 itens revisados por tópico**. Todos permanecem PENDENTE; faltam revisão independente, auditoria semântica contra produção e ensaio isolado.

## Revisão completa de alternativas — AUX-CP-05 (Arquivamento físico e digital)

As 30 questões foram lidas e tiveram alternativas reescritas, com posição do gabarito preservada. A revisão trabalhou classificação, metadados, versões, empréstimo, preservação, acesso e destinação. A distinção entre digitalização e eliminação do original foi conferida com orientações institucionais de arquivo; os itens 008 e 024 exigem procedimento de avaliação e destinação aplicável.

| Métrica CP-05 | Antes | Depois |
|---|---:|---:|
| Questões | 30 | 30 |
| Razão média de comprimento | 2,235 | 1,033 |
| Razão >1,25 | 28 | 0 |
| Razão >1,50 | 26 | 0 |
| Cinco opções distintas e uma correta | 30/30 | 30/30 |

CP-01–05 somam **140 itens revisados por tópico**. Todos permanecem PENDENTE: equilíbrio de comprimento e integridade estrutural não certificam plausibilidade, unicidade semântica ou aderência normativa. Gate global 0/1.000; baseline real e ensaio isolado pendentes.

## Revisão completa de alternativas — AUX-CP-06 (Controle de tramitação)

Os 26 itens foram lidos. Alternativas de 001–020, 022–024 e 026 foram reescritas; 021 já tinha opções comparáveis e 025 é de assertivas. A revisão tratou remessa, recebimento, unidade responsável, prioridade, pendência, reabertura e correção de registros. Posições dos gabaritos preservadas. Cinco casos com razão ainda elevada na primeira passagem (009, 018, 020, 023 e 026) receberam segunda revisão.

| Métrica CP-06 | Antes | Depois |
|---|---:|---:|
| Questões | 26 | 26 |
| Razão média de comprimento | 2,470 | 0,981 |
| Razão >1,25 | 22 | 0 |
| Razão >1,50 | 22 | 0 |
| Cinco opções distintas e uma correta | 26/26 | 26/26 |

CP-01–06 somam **166 itens revisados por tópico**, ainda PENDENTE. O gate global permanece 0/1.000; a revisão independente de unicidade e dificuldade, a triagem contra produção e o ensaio isolado não foram concluídos.

## Revisão completa de alternativas — AUX-CP-07 (Comunicação e canais institucionais)

As 24 questões foram lidas. Alternativas de 001–022 e 024 foram reescritas; 023 é de assertivas e manteve as opções. A segunda passagem reduziu respostas corretas excessivamente longas nos itens 002, 005, 010, 011, 013, 015–017, 019–021 e 024. Foram preservadas as posições do gabarito; o conteúdo trata identificação no telefone, recados, destinatários, anexos, proteção de dados, duplicidade entre canais e formalização.

| Métrica CP-07 | Antes | Depois |
|---|---:|---:|
| Questões | 24 | 24 |
| Razão média de comprimento | 2,693 | 1,018 |
| Razão >1,25 | 22 | 0 |
| Razão >1,50 | 21 | 0 |
| Cinco opções distintas e uma correta | 24/24 | 24/24 |

CP-01–07 somam **190 itens revisados por tópico**, ainda PENDENTE. A métrica não comprova dificuldade, aderência normativa ou unicidade de interpretação. Gate global 0/1.000; sem ações em produção.

## Revisão completa de alternativas — AUX-CP-08 (Digitação e formatação)

Os 20 itens foram lidos. Alternativas de 001–019 foram reescritas; 020 de assertivas foi preservado. A revisão concentrou escolhas de formatação, estilos, versões, conferência de dados, comentários, controle de alterações e exportação, mantendo as posições dos gabaritos. Uma segunda passagem ajustou 014, 015 e 017–019.

| Métrica CP-08 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,102 | 0,811 |
| Razão >1,25 | 17 | 0 |
| Razão >1,50 | 14 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP-01–08 somam **210 itens revisados por tópico**, todos PENDENTE. A razão abaixo de 1,25 não comprova a qualidade do item; verificar também se a correta passa a ser sistematicamente curta, além de revisar unicidade, dificuldade e fundamentos na auditoria independente. Gate global 0/1.000.

## Revisão completa de alternativas — AUX-CP-09 (Redação administrativa)

Os 26 itens foram lidos. CP-09-001 repetia a operação de CP-08-015 (reconhecer a mesma enumeração de atributos); foi reautorado como revisão de frase subjetiva com prazo definido. As alternativas de 003–025 foram reescritas, mantendo o gabarito; 002 já havia sido tratado e 026 é de assertivas. Uma segunda passagem ajustou respostas longas sem mudar a decisão principal.

| Métrica CP-09 | Antes | Depois |
|---|---:|---:|
| Questões | 26 | 26 |
| Razão média de comprimento | 2,206 | 1,049 |
| Razão >1,25 | 24 | 0 |
| Razão >1,50 | 22 | 0 |
| Cinco opções distintas e uma correta | 26/26 | 26/26 |

CP-01–09 somam **236 itens revisados por tópico**, todos PENDENTE. O item reautorado e as demais alternativas precisam de revisão editorial independente e comparação semântica com o acervo; gate global 0/1.000.

## Revisão completa de alternativas — AUX-CP-10 (Atualização de cadastros)

Os 20 itens foram lidos. Alternativas de 001–018 e 020 foram reescritas; 019 de assertivas foi preservado. O item 017 foi confrontado com o art. 6º, V, da LGPD quanto a exatidão, clareza, relevância e atualização de dados segundo a finalidade. Posições de gabarito preservadas; 014, 015 e 017 receberam segunda revisão de comprimento.

| Métrica CP-10 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,653 | 1,079 |
| Razão >1,25 | 19 | 0 |
| Razão >1,50 | 18 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP-01–10 somam **256 itens revisados por tópico**, todos PENDENTE. A revisão independente de dificuldade, plausibilidade e unicidade, a triagem global de reuso, o baseline de produção e o ensaio isolado continuam pendentes. Gate global 0/1.000.

## Revisão completa de alternativas — AUX-CP-11 (Consulta e lançamento em sistemas)

Os 20 itens foram lidos. Os itens 003, 006, 009, 012 e 017 foram reautorados para reduzir reuso cognitivo próximo a CP-10, agora focando erro de formato, acesso com prazo, anexos divergentes, consolidação antes da importação e busca com comprovante. Alternativas de 001–018 e 020 foram revisadas; 019 de assertivas preservado. Posições dos gabaritos mantidas.

| Métrica CP-11 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 3,056 | 1,086 |
| Razão >1,25 | 19 | 0 |
| Razão >1,50 | 19 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP-01–11 somam **276 itens revisados por tópico**, todos PENDENTE. Reexecutar comparação lexical global após os itens reautorados e submeter a revisão independente de unicidade, dificuldade e fundamento. Gate global 0/1.000; nenhuma ação de produção.

## Revisão completa de alternativas — AUX-CP-12 (Agendas e reuniões)

Os 20 itens foram lidos. Alternativas 001–018 foram reescritas; 019 foi reautorado para resolver divergência entre ata e planilha, evitando repetir a operação de registrar decisões, responsáveis e prazos já cobrada em 011; 020 de assertivas foi preservado. Posições dos gabaritos mantidas.

| Métrica CP-12 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,757 | 1,119 |
| Razão >1,25 | 19 | 0 |
| Razão >1,50 | 19 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP-01–12 somam **296 itens revisados por tópico**, ainda PENDENTE. A revisão independente e a comparação semântica global continuam necessárias; gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-13 (Materiais e documentos)

Os 18 itens foram lidos; alternativas 001–016 e 018 foram reescritas, com 017 de assertivas preservado. Os casos 002, 012 e 015 passaram por segunda revisão. O tópico cobre saldo, identificação, versão de formulário, validade, reposição e registro por lote. Posições dos gabaritos mantidas.

| Métrica CP-13 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 3,065 | 1,057 |
| Razão >1,25 | 16 | 0 |
| Razão >1,50 | 16 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

CP-01–13 somam **314 itens revisados por tópico**, todos PENDENTE. A revisão editorial independente e a triagem global de reuso continuam pendentes. Gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-14 (Planilhas e controles)

Os 24 itens foram lidos. Os itens 015 e 024 foram reautorados para distinguir o efeito de filtro sobre total e a documentação/controle de fórmulas, em lugar de repetir, respectivamente, a reconciliação genérica de relatórios de CP-11-013 e a síntese de CP-14-023. Alternativas 001–021 e 023 foram reescritas; 022 de assertivas preservado. Posições dos gabaritos mantidas.

| Métrica CP-14 | Antes | Depois |
|---|---:|---:|
| Questões | 24 | 24 |
| Razão média de comprimento | 2,620 | 1,005 |
| Razão >1,25 | 22 | 0 |
| Razão >1,50 | 21 | 0 |
| Cinco opções distintas e uma correta | 24/24 | 24/24 |

CP-01–14 somam **338 itens revisados por tópico**, ainda PENDENTE; triagem lexical global e revisão independente seguem abertas. Gate 0/1.000.

## Varredura transversal após CP-01–14

A releitura dos 59 JSON tópicos (1.200 questões) confirmou IDs/alternativas estruturalmente íntegros: cinco opções distintas e exatamente uma correta em todos os itens. Métrica de comprimento agregada nesta versão, sem incluir as 50 questões de calibração:

| Disciplina | Itens | Razão média | >1,25 | >1,50 |
|---|---:|---:|---:|---:|
| Conhecimentos Profissionais | 480 | 1,628 | 136 | 135 |
| Direito Administrativo | 300 | 2,562 | 261 | 249 |
| Informática | 180 | 1,493 | 107 | 70 |
| Língua Portuguesa | 240 | 1,170 | 52 | 36 |

A varredura identificou **17 corretas com razão <0,80 em CP**, sinal inverso concentrado nos itens CP-06/07/08/09/13/14. Todos os 17 foram revisados; nova conferência nesses seis arquivos apontou zero abaixo de 0,80 e zero acima de 1,25, com cinco alternativas distintas e uma correta. O indicador de comprimento continua exploratório, sem certificar a plausibilidade de distratores ou unicidade semântica. Próximos lotes CP-15–20 e DA, além de auditoria global do acervo e revisão independente. Nenhuma questão foi promovida a VALIDADA.

## Revisão completa de alternativas — AUX-CP-15 (Solicitações internas e externas)

Os 22 itens foram lidos. Alternativas 001–020 e 022 foram reescritas; 021 de assertivas foi preservado. Os itens 006, 009, 011–013 e 020 foram reautorados para diferenciar operações próximas às de outros tópicos: tempo real de recebimento versus lançamento, anexo complementar entre canais, saída sem confirmação de recebimento, ausência de prazo verificável, critério de prioridade e limitação do indicador. Posições dos gabaritos mantidas.

| Métrica CP-15 | Antes | Depois |
|---|---:|---:|
| Questões | 22 | 22 |
| Razão média de comprimento | 2,955 | 1,068 |
| Razão >1,25 | 21 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 22/22 | 22/22 |

CP-01–15 somam **360 itens revisados por tópico**, todos PENDENTE. A originalidade cognitiva e a unicidade de resposta exigem nova triagem global e revisão independente. Gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-16 (Conferência de dados)

Os 24 itens foram lidos. Alternativas 001–020 e 022–024 foram revistas; 021 de assertivas foi preservado. Os itens 009, 017 e 023 foram reautorados para diferenciar operações já cobradas em outros tópicos: conferência por caixa, delimitação dos destinatários afetados por referência errada e preservação de zeros em identificadores importados. Posições dos gabaritos mantidas.

| Métrica CP-16 | Antes | Depois |
|---|---:|---:|
| Questões | 24 | 24 |
| Razão média de comprimento | 2,948 | 1,068 |
| Razão >1,25 | 23 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 24/24 | 24/24 |

CP-01–16 somam **384 itens revisados por tópico**, todos PENDENTE. Falta revisão independente de fundamento e unicidade, além da triagem semântica global. Gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-17 (Relatórios e levantamentos)

Os 24 itens foram lidos. Alternativas 001–021, 023 e 024 foram reescritas; 022 de assertivas foi preservado. Os itens 014, 020, 021 e 023 foram reautorados para avaliar, respectivamente, datas negativas por erro de importação, comunicação da versão retificada, escala gráfica truncada e reprodutibilidade de total filtrado. Posições dos gabaritos mantidas.

| Métrica CP-17 | Antes | Depois |
|---|---:|---:|
| Questões | 24 | 24 |
| Razão média de comprimento | 2,685 | 1,059 |
| Razão >1,25 | 23 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 24/24 | 24/24 |

CP-01–17 somam **408 itens revisados por tópico**, todos PENDENTE. É preciso revisar a semântica dos itens reautorados e a eventual sobreposição no acervo versionado. Gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-18 (Localização e disponibilização)

Os 20 itens foram lidos. Alternativas 001–018 e 020 foram revistas; 019 de assertivas preservado. O item 015 foi reautorado para testar contenção imediata de envio restrito à unidade errada, distinguindo-o do caso geral de incidente em CP-15-019. Posições dos gabaritos mantidas.

| Métrica CP-18 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 3,392 | 1,070 |
| Razão >1,25 | 19 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP-01–18 somam **428 itens revisados por tópico**, todos PENDENTE. O equilíbrio de comprimento e a estrutura não certificam validade semântica ou autorização de acesso em situações reais. Gate 0/1.000.

## Revisão completa de alternativas — AUX-CP-19 (Prazos e demandas)

Os 26 itens foram lidos. Alternativas 001–023 e 025–026 foram revistas; 024 de assertivas preservado. Os itens 003, 008, 014, 018 e 026 foram reautorados para cobrar etapa pendente após resposta técnica, transição de dependência externa para validação interna, conciliação de prioridade legal com vencimento, numerador de taxa de conclusão e sequência A–B com capacidade concorrente. Posições dos gabaritos mantidas.

| Métrica CP-19 | Antes | Depois |
|---|---:|---:|
| Questões | 26 | 26 |
| Razão média de comprimento | 3,307 | 1,084 |
| Razão >1,25 | 25 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 26/26 | 26/26 |

CP-01–19 somam **454 itens revisados por tópico**, todos PENDENTE. Gate 0/1.000; revisão semântica independente e triagem global de reuso ainda abertas.

## Revisão completa de alternativas — AUX-CP-20 (Rotinas de apoio)

Os 26 itens foram lidos. Alternativas 001–024 e 026 foram revistas; 025 de assertivas preservado. Os itens 006, 007, 009 e 013 foram reautorados para distinguir versão vigente em dois suportes, evidência de conclusão, trabalho independente de uma etapa bloqueada e uso da capacidade disponível. O caso integrado 026 teve distratores revistos em segunda passagem. Posições dos gabaritos mantidas.

| Métrica CP-20 | Antes | Depois |
|---|---:|---:|
| Questões | 26 | 26 |
| Razão média de comprimento | 3,134 | 1,097 |
| Razão >1,25 | 25 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 26/26 | 26/26 |

**Primeira passagem pelos 20 tópicos de Conhecimentos Profissionais concluída: 480/480 itens.** Nova leitura dos 20 arquivos confirmou razão média 1,054, zero corretas >1,25 e zero <0,80, cinco alternativas distintas e uma correta em cada item; todos os itens continuam PENDENTE. Isso resolve o sinal agregado de comprimento nessa disciplina, mas **não valida** originalidade semântica, unicidade de resposta, dificuldade nem fundamentos. É necessária revisão editorial independente, triagem do acervo versionado e baseline de produção. Gate global 0/1.000.

## Revisão completa de alternativas — AUX-DA-01 (Agentes públicos)

Os 18 itens foram lidos e as alternativas reescritas para distinguir cargo, emprego, função de confiança, comissão, contratação temporária, estabilidade, acumulação e regresso. A questão 008 foi atualizada para a **EC 138/2025**, que modificou o art. 37, XVI, b, da Constituição: um cargo de professor com outro de qualquer natureza, com horários compatíveis e teto observado. Posição do gabarito preservada; redação conferida no texto constitucional compilado do Planalto e na emenda.

| Métrica DA-01 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 2,248 | 1,062 |
| Razão >1,25 | 16 | 0 |
| Razão <0,80 | 2 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

O tópico continua PENDENTE de revisão jurídica independente, sobretudo quanto à unicidade e ao alcance das formulações doutrinárias. CP 480 e DA-01 18 somam **498 itens revisados por tópico**; gate global 0/1.000.

## Revisão completa de alternativas — AUX-DA-02 (Atos administrativos)

Os 25 itens foram lidos; alternativas 001–024 foram reescritas, 025 de assertivas preservado. O texto legal dos arts. 53–55 da Lei 9.784/1999 e art. 2º da Lei 4.717/1965 foi reconferido em fontes oficiais para anulação, revogação, decadência, convalidação e vícios. Em 013, a resposta manteve expressamente defeito sanável e ausência de lesão ao interesse público ou prejuízo a terceiros. Posições dos gabaritos mantidas.

| Métrica DA-02 | Antes | Depois |
|---|---:|---:|
| Questões | 25 | 25 |
| Razão média de comprimento | 2,110 | 1,088 |
| Razão >1,25 | 21 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 25/25 | 25/25 |

CP 480 + DA-01/02 43 somam **523 itens revisados por tópico**, todos PENDENTE. Revisão jurídica independente e triagem de reuso seguem pendentes. Gate 0/1.000.

## Revisão completa de alternativas — AUX-DA-03 (Bens públicos)

Os 12 itens foram lidos; alternativas 001–011 revistas, 012 de assertivas preservado. A questão 005 passou a aplicar os arts. 100 e 101 do Código Civil a praça em uso e terreno dominical, em lugar de apenas reproduzir a regra geral. Os arts. 98–103 foram conferidos na versão compilada do Código Civil. Posições dos gabaritos mantidas.

| Métrica DA-03 | Antes | Depois |
|---|---:|---:|
| Questões | 12 | 12 |
| Razão média de comprimento | 1,796 | 1,079 |
| Razão >1,25 | 8 | 0 |
| Razão <0,80 | 2 | 0 |
| Cinco opções distintas e uma correta | 12/12 | 12/12 |

CP 480 + DA-01–03 55 somam **535 itens revisados por tópico**, todos PENDENTE; gate global 0/1.000. A revisão jurídica independente e a verificação de reuso continuam pendentes.

## Revisão completa de alternativas — AUX-DA-04 (Controle da Administração)

Os 20 itens foram lidos; alternativas 001–019 reescritas, 020 de assertivas preservado. O item 015 foi reautorado para aplicar o quórum de dois terços da Câmara Municipal para afastar o parecer prévio sobre contas anuais do prefeito (CF, art. 31, § 2º). Conferidos arts. 31 e 70–75 da Constituição, inclusive o texto atualizado pela EC 139/2026 quanto aos Tribunais de Contas. Posições dos gabaritos mantidas.

| Métrica DA-04 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,459 | 1,091 |
| Razão >1,25 | 18 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP 480 + DA-01–04 75 somam **555 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Revisão jurídica independente e triagem semântica global ainda necessárias.

## Revisão completa de alternativas — AUX-DA-05 (Fiscalização e gestão de contratos)

Os 20 itens foram lidos; alternativas 001–019 revistas, 020 de assertivas preservado. Os arts. 117–121 e 140 da Lei 14.133/2021 foram conferidos em texto oficial para fiscalização, preposto, reparação, responsabilidade e recebimento. Posições dos gabaritos mantidas.

| Métrica DA-05 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,785 | 1,125 |
| Razão >1,25 | 19 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP 480 + DA-01–05 95 somam **575 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Revisão jurídica independente, unicidade e triagem semântica global ainda necessárias.

## Revisão completa de alternativas — AUX-DA-06 (Improbidade administrativa)

Os 20 itens foram lidos; alternativas 001–019 revistas, 020 de assertivas preservado. Os arts. 1º–3º, 8º–12 da Lei 8.429/1992 atualizada foram confrontados com o texto oficial, em especial dolo, tipificação, dano efetivo e responsabilidade de terceiros. Posições dos gabaritos mantidas.

| Métrica DA-06 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 2,780 | 1,143 |
| Razão >1,25 | 19 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

CP 480 + DA-01–06 115 somam **595 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Ainda faltam revisão jurídica independente, unicidade, triagem semântica global e baseline real.

## Revisão completa de alternativas — AUX-DA-07 (Licitações e contratos)

Os 35 itens foram lidos; alternativas 001–034 revistas, 035 de assertivas preservado. A Lei 14.133/2021 foi reconferida em texto oficial para princípios, fases, modalidades, critérios, contratação direta, procedimentos auxiliares e PNCP. Posições dos gabaritos mantidas.

| Métrica DA-07 | Antes | Depois |
|---|---:|---:|
| Questões | 35 | 35 |
| Razão média de comprimento | 2,440 | 1,091 |
| Razão >1,25 | 27 | 0 |
| Razão <0,80 | 4 | 0 |
| Cinco opções distintas e uma correta | 35/35 | 35/35 |

CP 480 + DA-01–07 150 somam **630 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. As verificações quantitativas não substituem revisão jurídica independente e verificação de unicidade, reuso e dificuldade.

## Revisão completa de alternativas — AUX-DA-08 (Poder de polícia)

Os 18 itens foram lidos; alternativas 001–017 revistas, 018 de assertivas preservado. A definição e os requisitos de exercício regular do poder de polícia nos arts. 77–78 do CTN foram conferidos em texto oficial. Posições dos gabaritos mantidas.

| Métrica DA-08 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 3,055 | 1,089 |
| Razão >1,25 | 17 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

CP 480 + DA-01–08 168 somam **648 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. A primeira passagem de DA-01–08 está concluída; DA-09 e demais tópicos da disciplina, além de revisão jurídica independente, unicidade, reuso e dificuldade, permanecem pendentes.

## Revisão completa de alternativas — AUX-DA-09 (Poderes administrativos)

Os 22 itens foram lidos; alternativas 001–019 e 021–022 revistas, 020 de assertivas preservado. Os itens 004, 011, 013, 014, 018 e 019 receberam cenários ou foco operacional para reduzir repetição cognitiva com DA-08. CTN, art. 78, e regras de competência e processo foram confrontados com a fonte oficial; posições dos gabaritos mantidas.

| Métrica DA-09 | Antes | Depois |
|---|---:|---:|
| Questões | 22 | 22 |
| Razão média de comprimento | 2,727 | 1,111 |
| Razão >1,25 | 21 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 22/22 | 22/22 |

CP 480 + DA-01–09 190 somam **670 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. A triagem semântica global e revisão jurídica independente ainda podem identificar reuso e ambiguidade.

## Revisão completa de alternativas — AUX-DA-10 (Princípios da Administração)

Os 24 itens foram lidos; alternativas 001–022 e 024 revistas, 023 de assertivas preservado. Art. 37 da Constituição e art. 2º da Lei 9.784/1999 foram conferidos em fontes oficiais. Posições dos gabaritos mantidas. Itens sobre promoção pessoal e publicidade (003, 007 e 020) devem receber atenção na triagem semântica posterior.

| Métrica DA-10 | Antes | Depois |
|---|---:|---:|
| Questões | 24 | 24 |
| Razão média de comprimento | 2,554 | 1,074 |
| Razão >1,25 | 21 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 24/24 | 24/24 |

CP 480 + DA-01–10 214 somam **694 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Ainda faltam DA-11–15, Informática, Português, revisão independente e verificações globais.

## Revisão completa de alternativas — AUX-DA-11 (Prescrição e decadência)

Os 17 itens foram lidos; alternativas 001–015 e 017 revistas, 016 de assertivas preservado. Art. 54 da Lei 9.784/1999 e arts. 1º–2º da Lei 9.873/1999 foram conferidos em texto oficial, preservando a distinção entre decadência de anulação, ação punitiva federal e prescrição intercorrente. Posições dos gabaritos mantidas. Itens 006 e 017 têm sobreposição cognitiva a resolver na triagem semântica.

| Métrica DA-11 | Antes | Depois |
|---|---:|---:|
| Questões | 17 | 17 |
| Razão média de comprimento | 2,243 | 1,060 |
| Razão >1,25 | 13 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 17/17 | 17/17 |

CP 480 + DA-01–11 231 somam **711 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Revisão independente e triagem global permanecem necessárias.

## Revisão completa de alternativas — AUX-DA-12 (Responsabilidade civil do Estado)

Os 18 itens foram lidos; alternativas 001–015 e 017–018 revistas, 016 de assertivas preservado. O item 012 passou a tratar de ciclista não usuário atingido por ônibus de concessionária, conforme art. 37, § 6º, da Constituição e Tema 130 do STF; explicação atualizada. Posições dos gabaritos mantidas. Itens 003, 010, 015 e 017 ainda exigem triagem de sobreposição sobre regresso.

| Métrica DA-12 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 2,167 | 1,056 |
| Razão >1,25 | 15 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

CP 480 + DA-01–12 249 somam **729 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Revisão jurídica independente e triagem global ainda necessárias.

## Revisão completa de alternativas — AUX-DA-13 (Sanções e processo sancionador)

Os 17 itens foram lidos; alternativas 001–015 e 017 revistas, 016 de assertivas preservado. Os arts. 156–158 da Lei 14.133/2021 foram conferidos em fonte oficial para catálogo de sanções, defesa, provas, reparação e prescrição. Posições dos gabaritos mantidas.

| Métrica DA-13 | Antes | Depois |
|---|---:|---:|
| Questões | 17 | 17 |
| Razão média de comprimento | 2,804 | 1,105 |
| Razão >1,25 | 16 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 17/17 | 17/17 |

CP 480 + DA-01–13 266 somam **746 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Revisão jurídica independente e triagem global ainda necessárias.

## Revisão completa de alternativas — AUX-DA-14 (Tribunais de Contas)

Os 14 itens foram lidos; alternativas 001–012 e 014 revistas, 013 de assertivas preservado. Arts. 31 e 70–75 da Constituição compilada, inclusive a EC 139/2026, foram conferidos. Posições dos gabaritos mantidas. A sobreposição com DA-04 em controle externo e contas municipais deve ser examinada na triagem semântica.

| Métrica DA-14 | Antes | Depois |
|---|---:|---:|
| Questões | 14 | 14 |
| Razão média de comprimento | 3,196 | 1,139 |
| Razão >1,25 | 13 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 14/14 | 14/14 |

CP 480 + DA-01–14 280 somam **760 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Revisão completa de alternativas — AUX-DA-15 (Processo administrativo)

Os 20 itens foram lidos; alternativas 001–019 revistas, 020 de assertivas preservado. A Lei 9.784/1999 foi conferida em fonte oficial quanto a início, requerimento, competência, instrução, motivação, decisão, anulação, revogação e recurso. A alternativa correta de 003 manteve a exigência de domicílio para comunicações; posições dos gabaritos preservadas.

| Métrica DA-15 | Antes | Depois |
|---|---:|---:|
| Questões | 20 | 20 |
| Razão média de comprimento | 3,109 | 1,102 |
| Razão >1,25 | 17 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 20/20 | 20/20 |

**Primeira passagem por DA-01–15 concluída: 300/300 questões.** CP 480 + DA 300 = **780 itens revisados por tópico**, todos PENDENTE, gate 0/1.000. Faltam Informática (180) e Português (240), revisão semântica e jurídica independente, baseline real e ensaio isolado. A contagem de alternativas e razão de comprimento não certificam qualidade substantiva.

Nova leitura dos 15 JSON de Direito Administrativo confirmou **300 itens PENDENTE**, razão média agregada **1,094**, zero corretas >1,25, zero <0,80, cinco opções distintas e uma correta em todos. Essa verificação é estrutural e de comprimento; não resolve os sinais de reuso anotados nem valida os fundamentos.

## Primeira revisão de Informática — AUX-INF-01 (Edição de texto)

Os 16 itens foram lidos; alternativas 002, 003, 014–016 revistas, demais preservadas. Funções de comentários, controle de alterações, conversão de texto em tabela, Área de Transferência e abertura de PDF foram confrontadas com suporte oficial da Microsoft. Posições dos gabaritos mantidas.

| Métrica INF-01 | Antes | Depois |
|---|---:|---:|
| Questões | 16 | 16 |
| Razão média de comprimento | 1,139 | 1,040 |
| Razão >1,25 | 4 | 0 |
| Razão <0,80 | 1 | 0 |
| Cinco opções distintas e uma correta | 16/16 | 16/16 |

CP 480 + DA 300 + INF-01 16 = **796 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-02 (Armazenamento em nuvem)

Os oito itens foram lidos; alternativas 001, 002, 004, 006 e 008 revistas; demais preservadas. Sincronização, Arquivos Sob Demanda, disponibilidade offline, compartilhamento específico e histórico de versões conferidos no suporte oficial da Microsoft. Posições dos gabaritos mantidas.

| Métrica INF-02 | Antes | Depois |
|---|---:|---:|
| Questões | 8 | 8 |
| Razão média de comprimento | 1,424 | 1,067 |
| Razão >1,25 | 5 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 8/8 | 8/8 |

CP 480 + DA 300 + INF-01/02 24 = **804 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-03 (Backup)

Os dez itens foram lidos; alternativas 001, 002, 005, 006, 009 e 010 revistas; demais preservadas. Cadeias de restauração full/incremental/diferencial conferidas na documentação Microsoft, e cópia isolada e teste de restauração em orientação CISA. Posições dos gabaritos mantidas.

| Métrica INF-03 | Antes | Depois |
|---|---:|---:|
| Questões | 10 | 10 |
| Razão média de comprimento | 1,406 | 1,124 |
| Razão >1,25 | 6 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 10/10 | 10/10 |

CP 480 + DA 300 + INF-01–03 34 = **814 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-04 (Hardware e software)

Os dez itens foram lidos; alternativas 002, 004–007, 009 e 010 revistas; demais preservadas. Diferença entre CPU, RAM, armazenamento, sistema operacional e driver confrontada com materiais técnicos da IBM e Microsoft; corrigido erro tipográfico em alternativa de 006.

| Métrica INF-04 | Antes | Depois |
|---|---:|---:|
| Questões | 10 | 10 |
| Razão média de comprimento | 1,725 | 1,132 |
| Razão >1,25 | 7 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 10/10 | 10/10 |

CP 480 + DA 300 + INF-01–04 44 = **824 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-05 (Correio eletrônico)

Os dez itens foram lidos; alternativas 001–003, 005, 006 e 008–010 revistas, 004 e 007 preservadas. Campos Para/Cc/Cco, Responder a Todos e protocolos SMTP/IMAP/POP3 conferidos no suporte e documentação Microsoft. Posições dos gabaritos mantidas. Após esta anotação, o item 009 foi reautorado para o risco de um destinatário oculto revelar sua participação ao responder a todos, com explicação revista; 003 permanece sobre a escolha do campo Cco. Ainda requerem triagem semântica global.

| Métrica INF-05 | Antes | Depois |
|---|---:|---:|
| Questões | 10 | 10 |
| Razão média de comprimento | 1,653 | 1,048 |
| Razão >1,25 | 8 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 10/10 | 10/10 |

CP 480 + DA 300 + INF-01–05 54 = **834 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-06 (Planilhas eletrônicas)

Os 18 itens foram lidos; alternativas 004–007, 009, 011, 014 e 017 revistas; demais preservadas. Referências absolutas e mistas, SE, SOMASE, CONT.SES, filtro e classificação conferidos no suporte Microsoft. Em 007, os distratores agora são fórmulas SE sintaticamente comparáveis que erram a comparação ou a ordem das saídas.

| Métrica INF-06 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 1,323 | 1,049 |
| Razão >1,25 | 8 | 1 |
| Razão <0,80 | 1 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

O único sinal de comprimento restante é **003** (razão 1,333): a referência absoluta literal `$A$1` tem quatro caracteres, contra alternativas de dois ou três caracteres. Preservar as formas de referência corretas tem prioridade sobre alongar artificialmente os tokens. CP 480 + DA 300 + INF-01–06 72 = **852 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-07 (Formatação de documentos)

Os 12 itens foram lidos; alternativas 001, 002, 004–006, 009–010 e 012 revistas. O item 012 foi reautorado para atualização de sumário automático após mudança de títulos e paginação, distinguindo-o do 006 sobre manutenção de Estilos. Funções de estilos, espaçamento, primeira página diferente e sumário conferidas no suporte Microsoft; posições dos gabaritos mantidas.

| Métrica INF-07 | Antes | Depois |
|---|---:|---:|
| Questões | 12 | 12 |
| Razão média de comprimento | 1,215 | 1,005 |
| Razão >1,25 | 7 | 0 |
| Razão <0,80 | 1 | 0 |
| Cinco opções distintas e uma correta | 12/12 | 12/12 |

CP 480 + DA 300 + INF-01–07 84 = **864 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-08 (Internet e navegadores)

Os dez itens foram lidos; alternativas 001, 002 e 004–010 revistas, 003 preservado. Cache, cookies, histórico de downloads, InPrivate e sincronização de Favoritos conferidos no suporte oficial do Microsoft Edge. Posições dos gabaritos mantidas.

| Métrica INF-08 | Antes | Depois |
|---|---:|---:|
| Questões | 10 | 10 |
| Razão média de comprimento | 1,834 | 1,101 |
| Razão >1,25 | 8 | 0 |
| Razão <0,80 | 1 | 0 |
| Cinco opções distintas e uma correta | 10/10 | 10/10 |

CP 480 + DA 300 + INF-01–08 94 = **874 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-09 (Segurança da informação)

Os 14 itens foram lidos; alternativas 001, 003–008 e 012–014 revistas; demais preservadas. Confidencialidade, integridade, menor privilégio, senha única, MFA, phishing e atualização de software conferidos em referências técnicas NIST/CISA. Posições dos gabaritos mantidas.

| Métrica INF-09 | Antes | Depois |
|---|---:|---:|
| Questões | 14 | 14 |
| Razão média de comprimento | 1,445 | 1,053 |
| Razão >1,25 | 10 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 14/14 | 14/14 |

CP 480 + DA 300 + INF-01–09 108 = **888 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-10 (Windows)

Os 18 itens foram lidos; alternativas 001, 002, 006, 008, 010–013 e 016–017 revistas. O item 017 foi reautorado para alternância de usuário com sessões distintas, reduzindo repetição com 008 sobre bloqueio da própria sessão. Atalhos, associação padrão de aplicativo e contas conferidos no suporte Microsoft; posições dos gabaritos mantidas.

| Métrica INF-10 | Antes | Depois |
|---|---:|---:|
| Questões | 18 | 18 |
| Razão média de comprimento | 1,487 | 1,044 |
| Razão >1,25 | 10 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 18/18 | 18/18 |

CP 480 + DA 300 + INF-01–10 126 = **906 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-11 (Software de apresentação)

Os oito itens foram lidos; alternativas 001, 004–006 revistas, demais preservadas. Layout, tema, transições, animações e Modo de Exibição do Apresentador conferidos no suporte Microsoft. Em 006, distratores foram aproximados a recursos reais de apresentação.

| Métrica INF-11 | Antes | Depois |
|---|---:|---:|
| Questões | 8 | 8 |
| Razão média de comprimento | 1,061 | 1,061 |
| Razão >1,25 | 2 | 0 |
| Razão <0,80 | 2 | 0 |
| Cinco opções distintas e uma correta | 8/8 | 8/8 |

CP 480 + DA 300 + INF-01–11 134 = **914 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-12 (Teclas de atalho)

Os 12 itens foram lidos; 006–008 e 010–012 reautorados para captura de região (Windows+Shift+S), Gerenciador de Tarefas (Ctrl+Shift+Esc), histórico de cópias (Windows+V) e sequência captura/colar/desfazer. Isso reduz repetição literal e cognitiva com INF-10; 001–005 e 009 preservados. Atalhos conferidos no suporte Microsoft, inclusive a necessidade de ativar histórico da área de transferência.

| Métrica INF-12 | Antes | Depois |
|---|---:|---:|
| Questões | 12 | 12 |
| Razão média de comprimento | 1,081 | 1,043 |
| Razão >1,25 | 3 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 12/12 | 12/12 |

CP 480 + DA 300 + INF-01–12 146 = **926 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.

## Primeira revisão de Informática — AUX-INF-13 (Periféricos)

Os oito itens foram lidos; alternativas 002–007 revistas. Scanner/OCR e fila de impressão conferidos em documentação Microsoft/HP. A redação distingue captura de reconhecimento de texto e evita afirmação absoluta sobre custo dos tipos de impressora. Gabaritos mantidos.

| Métrica INF-13 | Antes | Depois |
|---|---:|---:|
| Questões | 8 | 8 |
| Razão média de comprimento | 1,906 | 1,109 |
| Razão >1,25 | 6 | 0 |
| Razão <0,80 | 0 | 0 |
| Cinco opções distintas e uma correta | 8/8 | 8/8 |

CP 480 + DA 300 + INF-01–13 154 = **934 itens revisados por tópico**, todos PENDENTE, gate 0/1.000.


## Retomada — fechamento de Informática (01/10/2026)

Primeira passagem dos 26 itens restantes de Informática concluída. Em INF-14, o item 003 foi preservado; os demais ganharam distratores próximos de recursos reais. 011–014 passaram a exigir distinção entre propriedades, hierarquia, proteção e sequência sob restrições. Em INF-15, as alternativas genéricas/caricaturais foram substituídas por confusões entre categorias e procedimentos; 011 ganhou análise de efeitos e recuperação; 012 foi reautorado para restauração em ambiente saneado, evitando repetir a lista genérica de defesa em camadas.

| Tópico | Itens | Razão antes | Razão depois | >1,25 antes/depois | <0,80 depois |
|---|---:|---:|---:|---:|---:|
| INF-14 | 14 | 1,908 | 0,989 | 12 / 0 | 0 |
| INF-15 | 12 | 2,016 | 1,074 | 11 / 1 | 0 |

Em MAL-004, o sinal restante decorre dos nomes técnicos de diferentes comprimentos (ransomware/worm/adware/spyware/rootkit); não se adicionou texto decorativo para igualar palavras. A distinção factual é a criptografia acompanhada de cobrança. Todas as 26 questões mantêm IDs, posições de gabarito, dificuldade e PENDENTE; estrutura 5 opções distintas / uma correta em 26/26.

Fontes consultadas em 01/10/2026:
- https://support.microsoft.com/en-gb/windows/experience/fileexplorer/file-explorer-in-windows
- https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows
- https://support.microsoft.com/en-gb/windows/experience/storage-filemanagement/zip-and-unzip-files
- https://csrc.nist.gov/glossary/term/malware
- https://csrc.nist.gov/glossary/term/virus
- https://csrc.nist.gov/glossary/term/spyware
- https://csrc.nist.gov/glossary/term/worm
- https://csrc.nist.gov/glossary/term/trojan_horse
- https://www.cisa.gov/stopransomware/ransomware-guide (conferido via recuperação de busca oficial; abertura direta retornou 403)

**960/1.200 tópicas na primeira passagem; 240 ainda não passaram por ela.** Nenhuma promoção global.

### Execução local da auditoria global

Node 24.19.0; os 59 module-source e quatro lotes de calibração foram recuperados integralmente do commit 2375b9217c7b001a550419472f3081b76f057d47. Para o baseline, o conteúdo dos 14 blobs foi recuperado e projetado localmente em IDs/enunciados, preservando todos os 8.869 registros usados pelo comparador. Essa projeção não inspeciona alternativas/fontes de cursos antigos; não é um snapshot de produção. Ferramenta sem alteração.

Resultado: **REVIEW**, 59 tópicos, 1.200 tópicas, 50 calibração, 0 colisões exatas contra o acervo versionado, 127 pares lexicais >=0,55. Métricas de comprimento: CP 1,054 e 0 sinais >1,25; DA 1,094 e 0; INF 1,057 e 2; POR 1,170 e 52. A saída completa será preservada com o checkpoint da revisão global; os 127 pares ainda exigem decisão semântica. O status REVIEW não autoriza o manifesto VALIDADA ou a produção.

Próximo: AUX-POR-01 em diante, depois triagem global, calibração/fundamentos, baseline real e ensaio isolado. Nenhuma migration/importação/publicação/deploy executada.


### Revisão AUX-POR-01 — 01/10/2026

Acentuação gráfica (18/18) lida. Retificados 001–003, 006–007, 010–012, 014–015 e 017–018; preservados 004–005, 008–009, 013 e 016. 001 explicita o tempo verbal para evitar ambiguidade temporal; 007 elimina grafia caricatural e referência incorreta/fixa de gabarito no comentário; 012 deixa de fornecer no enunciado a alternativa a ser copiada. 006 combina hífen/hifens, Piauí e feiura; 010 distingue hiato após ditongo em oxítona/paroxítona; 015 foi reautorado para juiz/juízes; 017 combina duas justificativas e 018 trata derivação em -mente/-zinho. Acordo Ortográfico conferido na norma atualizada da Câmara (Decreto 6.583/2008, bases VIII–XIII): https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html . Razão média 1,027 → 1,067; >1,25: 1 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura íntegra, todos PENDENTE. **978/1.200 itens na primeira passagem; restam 222.** Próximo AUX-POR-02. Verificar sobreposição cognitiva de regras de hiato em 010/011 na triagem final; zero promoção global. Nenhuma ação em produção.

Auditoria global reexecutada após POR-01: REVIEW; 0 colisões exatas e 127 pares lexicais >=0,55; saída completa em docs/auxiliar-administrativo-trindade-2026-retificacao-global-2026-10-01.json. A aprovação semântica e contra produção permanece pendente.


### Revisão AUX-POR-02 — 01/10/2026

Análise e interpretação de textos (42/42) lida. Preservados 003, 021, 040 e 042; demais 38 itens retificados em alternativas, comentários e/ou enunciados. Itens difíceis 010, 013, 017, 025, 028, 031, 034, 038 e 041 reforçados com combinação de restrições, universos, finalidade/resultado, condição/exceção e limites de inferência. 013 foi reautorado para recomendação condicionada e decisão pendente, afastando repetição de causalidade; 034 distingue queda absoluta de dúvidas (100→60), aumento da razão dúvidas/atendimentos (50%→60%) e ausência de causa exclusiva comprovada; 007 elimina repartição 20/20 não informada; 012 não presume que o canal indicado no portal seja o próprio portal; 030 distingue percentual, pontos percentuais e volume absoluto. Distratores próximos do conteúdo substituem fatos aleatórios ou contradições caricaturais. Razão média 1,519 → 1,018; >1,25: 25 → 0; <0,80: 0 → 0. IDs, dificuldades e posições dos gabaritos preservados; 42/42 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.020/1.200 questões na primeira passagem; restam 180.** Próximo AUX-POR-03. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Revisão semântica global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado permanecem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-03 — 01/10/2026

Coerência textual (22/22) lida e retificada. Corrigido erro factual em 006: a versão anterior classificava como contraditórias as afirmações “nenhum recebido”/“todos os recebidos protocolados”, que podem coexistir com conjunto vazio; o distrator agora explicita três recebimentos no mesmo dia. 001 delimita disponibilidade dos anexos; 004 explicita partição exclusiva/exaustiva; 005 distingue queda em cada passagem de queda somente no saldo; 009 combina fluxo com regularização de pedido incompleto; 011 preserva a incerteza sobre qual registro divergiu; 012 trata avaliação e continuidade sem encerramento previamente definido; 013 distingue recebimento e análise em datas diferentes; 016 aproxima distratores por erros de implicação/quantificação; 018 usa assuntos administrativos próximos para unidade temática; 020 distingue condição necessária de suficiente. 002/008 especificam a relação discursiva pedida, evitando rejeitar continuações que seriam possíveis sob outra relação. Razão média 1,492 → 1,001; >1,25: 11 → 0; <0,80: 4 → 0. IDs, dificuldades e posições de gabarito preservados; todos PENDENTE, estrutura 22/22 íntegra. **1.042/1.200 na primeira passagem; restam 158.** Próximo AUX-POR-04 (coesão). Triagem transversal ainda deve decidir sobre COER-022/INTERP-034 e outras operações próximas; a leitura por tópico não certifica unicidade cognitiva. Auditoria global: REVIEW; zero colisões exatas e 127 pares lexicais >=0,55. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-04 — 01/10/2026

Coesão textual (24/24) lida; 18 itens retificados, preservados 001–003, 011, 017 e 019. Eliminados distratores sem sentido em 004, 007, 014, 018 e 021; 024 corrige explicação com letra de gabarito errada e fixa. 005 exige acompanhar duas retomadas; 006 combina concordância do possessivo, ambiguidade e explicitação do possuidor; 009 preserva emissor/destinatário ao esclarecer o titular do acesso; 012 distingue correlação aditiva de causalidade/oposição; 015 combina referente e elipse verbal; 018 compara condição e ordem temporal, com ajuste de flexão explícito; 020 distingue contraste, conclusão e sequência sem declarar um conectivo universalmente impossível; 022 explicita retomada do conjunto de ações; 023 exige preservar causa e concessão. Razão média 1,248 → 0,992; >1,25: 9 → 0; <0,80: 3 → 1 (019: nomes próprios curtos, mantidos sem alongamento artificial). IDs, dificuldades e posições de gabarito preservados, estrutura 24/24 íntegra, todos PENDENTE. **1.066/1.200 na primeira passagem; restam 134.** Próximo AUX-POR-05. Auditoria global reexecutada: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55 contra 8.869 enunciados versionados. Revisão transversal de reuso cognitivo, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-05 — 01/10/2026

Concordância nominal (26/26) lida; retificados 006, 009–013 e 018–024, com aula revista. 013 deixa de rejeitar indiscriminadamente a concordância do adjetivo adnominal com o nome mais próximo; exige explicitamente plural para qualificar ambos. 023 foi reautorado porque “Segue anexo ao processo o ofício e a certidão”, antes marcado errado, admite concordância por proximidade com verbo/predicativo antepostos. A aula distingue essas construções e corrige a ordem pouco natural de “servidores próprios”. 006 remove flexões inventadas; 010 separa núcleo do complemento; 011 distingue número de gênero em “quite”; 018 usa referentes de números diferentes em “tal... qual”; 019 combina horário, advérbio e numeral; 020 combina valor e flexão de “só”; 021 avalia duas intervenções do revisor; 022 combina intensidade e agradecimento coletivo; 024 relaciona determinantes e predicativos. Fontes primárias conferidas: Manual de Redação da Câmara, seção 6.2.1.3, p. 139 (https://bd.camara.leg.br/bd/bitstream/handle/bdcamara/5684/manual_redacao.pdf), texto recuperado na busca apesar da indisponibilidade do download; Manual de Redação da Agência Senado/Jornal do Senado, verbete Concordância nominal (https://www2.senado.leg.br/bdsf/bitstream/handle/id/101978/manual_redacao_agencia.pdf), e FUNAG, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal). Razão média 1,003 → 1,005; zero itens fora de 0,80–1,25 antes/depois. IDs, dificuldades e posições de resposta preservados, 26/26 com cinco alternativas distintas e uma correta marcada, todos PENDENTE. **1.092/1.200 na primeira passagem; restam 108.** Próximo AUX-POR-06. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. A revisão por tópico não substitui a validação semântica global nem o baseline PostgreSQL. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-06 — 01/10/2026

Concordância verbal (28/28) lida; retificados 002, 008, 010–011, 015–017 e 019–028, com aula revista. 002/008 removem explicações com letras trocadas; alternativas corretas preservam a análise do núcleo sem pista inversa de comprimento. 011 contrapõe locuções com haver/existir; 015 contrapõe indeterminação e passiva; 016 inclui as duas concordâncias admitidas em expressão partitiva; 019 distingue relógio sujeito de horas sujeito; 021 delimita leitura plural do grupo em “um dos que”, sem condenar o singular de modo absoluto; 022 inclui a concordância de “quem” com o antecedente; 024 elimina erro de gate que tratava futuro do pretérito singular como erro de concordância; 025 combina correlação aditiva e revisão de auxiliar/particípio; 026 combina 1h30, 2h e meio-dia; 027 aceita terceira e primeira pessoa do plural com “quais de nós”; 028 combina três quantidades aproximadas. Fontes primárias: FUNAG/Senado, Concordância verbal (https://funag.gov.br/manual/index.php?title=Concord%C3%A2ncia_verbal); Incaper, Manual Editorial, capítulo 11 (https://manual-editorial.incaper.es.gov.br/capitulo_onze.htm); Manual de Redação Oficial do Poder Executivo do RS, pp. 66–67 (https://apers.rs.gov.br/upload/arquivos/202401/26090139-2024-manual-de-redacao-oficial-do-poder-executivo-do-rs-176p.pdf), trechos recuperados por busca. Razão média 0,983 → 1,027; >1,25: 0 → 0; <0,80: 2 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.120/1.200 na primeira passagem; restam 80.** Próximo AUX-POR-07. Auditoria global: REVIEW, zero colisões exatas e 127 pares lexicais >=0,55. Ainda pendentes validação transversal, calibração/fundamentos, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-07 — 01/10/2026

Emprego da crase (28/28) lido; 21 itens retificados, preservados 002–003, 005, 008–009, 020 e 026. 017 corrige questão com alternativa também defensável: não se pode proibir “à distância” sem medida especificada, conforme Manual do Senado; aula complementada. 004 passa a pagamento parcelado, evitando “relatório entregue a prazo”; 010 substitui grafias caricaturais por análise do artigo no topônimo; 012 distingue proporção e causa; 013 contrasta palavras repetidas e locução “à frente de”; 014 trata expressão feminina subentendida antes de nome masculino, também incorporada à aula. 015/019/023–025 distinguem regências, objeto direto, locução e infinitivo; 021 combina três expressões; 022 delimita o emprego sem artigo de “casa” e o contrapõe à casa especificada e ao objeto de “vender”; 027 mantém três correlações de intervalos; 028 combina demonstrativo, hora e infinitivo. Fontes primárias: Senado, verbetes Crase (https://www12.senado.leg.br/manualdecomunicacao/estilos/crase), À distância/à distância de (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-distancia-a-distancia-de) e À medida que/na medida em que (https://www12.senado.leg.br/manualdecomunicacao/estilos/a-medida-que-na-medida-em-que); FUNAG, Vocabulário e dúvidas frequentes (https://www.funag.gov.br/manual/index.php?title=Vocabul%C3%A1rio_e_d%C3%BAvidas_frequentes). Razão média 0,989 → 1,012; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.148/1.200 na primeira passagem; restam 52.** Próximo AUX-POR-08. Auditoria global: REVIEW, zero colisões exatas e 58 pares lexicais >=0,55. Seguem pendentes a triagem transversal de reuso, calibração/fundamentos, validação editorial, baseline PostgreSQL e ensaio isolado. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-08 — 01/10/2026

Ortografia oficial (28/28) lida; 21 itens retificados, preservados 002, 004–005, 015–016 e 027–028. 001/003/006/008 substituem formas artificiais por confusões de grafia mais próximas; 007 delimita substantivo para distinguir “análise” de “analise”, forma verbal válida. 009–014 combinam fronteiras de prefixos, vogais iguais/diferentes, “h”, duplicação de “s” e exceção de “co-”; 017 explica a condição anterior de “ex-”; 018 combina “vice-” com prefixos tônicos. 019 elimina encadeamento ambíguo de dois “porque”; 020 delimita a pergunta pelo sentido de “por qual motivo”; 021 combina os quatro porquês e plural substantivo; 022 reúne censo/senso/cessão; 023 aproxima distratores pela confirmação/correção de dois atos; 024 exige forma e justificativa de iminente/eminente; 025 combina mês/dia/instituição em texto corrido; 026 avalia três regras de prefixação. Aula diferencia formação com “bem” de comportamento geral de prefixos, inclui prefixos tônicos e substantivo plural “porquês”. Fontes primárias: Acordo Ortográfico, bases XV, XVI e XIX, norma atualizada da Câmara (https://www2.camara.leg.br/legin/fed/decret/2008/decreto-6583-29-setembro-2008-581372-normaatualizada-pe.html) e FUNAG, Uso do por que/por quê/porque/porquê (https://funag.gov.br/manual/index.php?title=Uso_do_por_que/por_qu%C3%AA/porque/porqu%C3%AA). Razão média 0,973 → 1,002; zero itens fora de 0,80–1,25. IDs, dificuldades e posições de resposta preservados; estrutura 28/28 íntegra, todos PENDENTE. **1.176/1.200 na primeira passagem; restam 24.** Próximo AUX-POR-09. Auditoria global: REVIEW, zero colisões exatas e 44 pares lexicais >=0,55. Validação global, calibração/fundamentos, baseline PostgreSQL e ensaio isolado seguem pendentes. Nenhuma migration/importação/publicação/deploy.


### Revisão AUX-POR-09 e fechamento da primeira passagem tópica — 01/10/2026

Pontuação (24/24) lida; 17 itens retificados, preservados 001–003, 008–010 e 016. 004 corrige exemplo incompleto com “isto é”, que agora introduz reformulação. 005–007/013 substituem sinais soltos/frases truncadas por distratores próximos; 011 usa aposto nominal; 012 fixa o horário solicitado sem condenar outras posições possíveis dos parênteses; 014 exige adequação global, incluindo sujeito/verbo. 015 distingue hesitação de supressão em citação; 017 pede ponto e vírgula sem condenar toda coordenação por vírgula; 018 combina omissões nominal/verbal; 019 avalia oração explicativa e intercalação; 020 põe “porém” efetivamente intercalado e distingue oposição/consequência; 021 delimita dez documentos e recorte restritivo de quatro; 022 fixa convenção de fala citada; 023 combina oração reduzida e conector intercalado; 024 fixa alcance da informação explicativa. Aula revista. Fontes primárias: FUNAG, Vírgula (https://funag.gov.br/manual/index.php?title=V%C3%ADrgula) e Citações (https://funag.gov.br/manual/index.php?title=Cita%C3%A7%C3%B5es); Senado, Vírgula (https://www12.senado.leg.br/manualdecomunicacao/estilos/virgula). Razão média 1,131 → 1,011; >1,25: 6 → 0; <0,80: 0 → 0. IDs, dificuldades e posições de resposta preservados; estrutura 24/24 íntegra, todos PENDENTE.

**Primeira passagem por tópico concluída: 1.200/1.200 = CP 480 + DA 300 + INF 180 + POR 240. A retificação não está concluída: continuam 1.250 PENDENTE e 0/1.000 globalmente validadas.** Auditoria global reexecutada: 59 tópicos / 1.200 tópicas / 50 calibração; REVIEW, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados. Próximos passos: revisar calibração/fundamentos; decidir candidatos lexicais e reuso cognitivo transversal; revisão editorial final; baseline PostgreSQL somente-leitura e ensaio isolado conforme seção 5. Baseline local continua projeção dos blobs, não exportação do banco. Nenhuma migration/importação/publicação/deploy.


### Revisão das 50 questões de calibração — 01/10/2026

Leitura completa 50/50; 38 itens ajustados (CP 15, DA 13, INF 7, POR 3). CP-015 corrige comentário de atendimento que não correspondia ao relatório numérico; POR-005 corrige comentário com letra de resposta trocada, sem manter referência fixa à letra. Distratores de CP/DA/Word/Excel/phishing/ransomware aproximados do conteúdo. CP-010 distingue previsão de retorno externo de garantia; CP-014/015 delimitam universos de contagem. DA reconferida em CF/1988, Leis 9.784/1999, 14.133/2021 e 8.429/1992 compilada, CTN e Código Civil; fonte de poder hierárquico especificada como apostila ENAP e presunção relativa complementada por artigo da AGU. INF-006 passa a avaliar propagação da exclusão no OneDrive; INF-009 delimita mecanismo de extorsão sem declarar categorias de malware mutuamente exclusivas. POR-003 deixa de equiparar decisão administrativa inadequada a incoerência textual, explicitando a finalidade da continuação; POR-010 exige limites de inferência causal.

Razão média correta/média das erradas: CP 1,347→0,994; DA 1,183→1,056; INF 1,089→1,024; POR 1,102→1,059. Itens >1,25 caem de 16 para 1 (DA-001: termos jurídicos curtos, sem alongamento artificial); nenhum <0,80. IDs, dificuldades, posições dos gabaritos e referências históricas de inspiração preservados. Estrutura 50/50: cinco alternativas distintas e uma correta marcada; 15 fácil / 20 média / 15 difícil; dez respostas por letra. Os 50 continuam PENDENTE e não importáveis. Conferir fundamentos não comprova a atribuição estilística dos cadernos históricos nem substitui revisão independente.

Auditoria global local reexecutada com sucesso: 59 tópicos, 1.200 tópicas, 50 calibração, zero colisões exatas e 44 pares lexicais >=0,55 contra 8.869 enunciados versionados; status REVIEW. Primeira passagem editorial cobre agora 1.250/1.250 itens; aprovação global continua 0/1.000. Próximo: decidir os 44 pares lexicais e reuso cognitivo transversal, revisão final, baseline PostgreSQL somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.


### Triagem dos 44 pares e reuso transversal — 01/10/2026

Conferidos enunciados, alternativas e comentários de oito blobs integrais (hashes e evidência por par em docs/auxiliar-administrativo-trindade-2026-retificacao-triagem-2026-10-01.json; síntese no .md correspondente). Os 44 pares envolvem 15 IDs: 42 mantidos com regra/operação distinta; dois ligados a CV-012 motivaram reautoria para intervenção mínima em locução temporal e preservação da oração seguinte. A comparação deixa de ser apenas reconhecimento de frase com prazo diferente. COER-022 também reautorado na triagem interna para hierarquia textual de critérios, afastando contagem/taxa já exigida por INTERP-034. IDs, dificuldades e posições dos gabaritos preservados.

Auditoria reexecutada: zero colisões exatas e 42 pares lexicais >=0,55; estrutura 1.200 tópicas + 50 calibração íntegra. Gate continua REVIEW, sem regra de exclusão automática de candidatos mantidos. A decisão documentada dos pares não certifica a ausência de reuso fora desse conjunto. Primeira passagem editorial 1.250/1.250; aprovação global 0/1.000, todos PENDENTE. Continuam pendentes revisão transversal independente, baseline PostgreSQL real somente-leitura e ensaio isolado. Nenhuma migration, importação, publicação ou deploy.
