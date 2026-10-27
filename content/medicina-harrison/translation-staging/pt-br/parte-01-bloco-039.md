<!-- STAGING DE TRADUÇÃO — Harrison 22e
Fonte: Parte_01.md, linhas 3327–3389.
Tabela 4-2 reunida com imagem original, legenda traduzida e versão textual acessível.
-->

- **MODELOS DE PREDIÇÃO DE RISCO**

A regra de Bayes, quando utilizada da forma apresentada acima, é útil para estudar conceitos de testes diagnósticos; contudo, previsões baseadas em modelos estatísticos multivariáveis podem abordar esses problemas complexos com maior precisão, pois consideram simultaneamente outras características relevantes do paciente. Esses modelos levam explicitamente em conta múltiplas informações específicas do paciente — que podem até se sobrepor — e atribuem a cada uma um peso relativo, com base em sua contribuição independente para a previsão em questão. Por exemplo, um modelo de regressão logística para prever a probabilidade de DAC idealmente considera todos os fatores independentes relevantes do exame clínico e dos testes diagnósticos, assim como sua importância relativa, em vez de se limitar à quantidade de informações que os clínicos conseguem processar mentalmente ou utilizando a regra de Bayes. Apesar dessa vantagem, os modelos de predição geralmente são complexos demais para serem utilizados sem calculadora ou computador.

Recomendações terapêuticas orientadas por diretrizes e baseadas em modelos estatísticos de predição disponíveis on-line — por exemplo, a calculadora de risco do *American College of Cardiology/American Heart Association* para prevenção primária com estatinas e a calculadora CHA₂DS₂-VASc para anticoagulação na fibrilação atrial — ampliaram o uso desses recursos. Alguns modelos preditivos já estão incorporados aos sistemas de prontuário eletrônico (*electronic health record*, EHR), sobretudo para questões relacionadas à trombose/anticoagulação e à sepse. As evidências sobre o impacto desses modelos integrados ao EHR nos desfechos dos pacientes são, em sua maioria, observacionais e sugerem que é necessário avançar para que a informação de risco chegue ao clínico certo, no momento certo e de forma compatível com o fluxo de trabalho clínico.

Uma razão para o uso clínico limitado é que, até hoje, apenas alguns modelos de predição foram suficientemente validados (por exemplo, os critérios de Wells para embolia pulmonar; **Tabela 4-2**). Não se pode exagerar a importância da validação independente em uma população diferente daquela utilizada para desenvolver o modelo. Um modelo de predição de risco não validado deve ser encarado com o mesmo ceticismo apropriado a qualquer novo medicamento ou dispositivo médico que ainda não tenha sido submetido a testes rigorosos em ensaios clínicos.

Quando modelos estatísticos de sobrevida em câncer e doença cardíaca foram comparados diretamente com previsões feitas por clínicos, verificou-se que os modelos de sobrevida são mais consistentes, como seria esperado, mas nem sempre mais precisos. Por outro lado, em comparações entre médicos e sites/aplicativos que geram listas de diagnósticos possíveis para ajudar pacientes no autodiagnóstico, os médicos tiveram desempenho superior ao dos programas atualmente disponíveis. Para estudantes e clínicos menos experientes, o maior benefício do apoio diagnóstico pode estar em ampliar as possibilidades diagnósticas e acionar uma “substituição racional” (*rational override*); porém, o impacto desse recurso sobre o conhecimento, a busca de informações e a resolução de problemas ainda requer mais pesquisa.

![TABELA 4-2](imagens/parte_01/table-006-4-2-p0069.png)

**TABELA 4-2 Regra clínica de predição de Wells para embolia pulmonar (PE)**

|CARACTERÍSTICA CLÍNICA|PONTOS|
|---|---:|
|Sinais clínicos de trombose venosa profunda|3|
|Diagnóstico alternativo menos provável que embolia pulmonar (PE)|3|
|Frequência cardíaca >100 batimentos/min|1,5|
|Imobilização por ≥3 dias ou cirurgia nas 4 semanas anteriores|1,5|
|Histórico de trombose venosa profunda ou embolia pulmonar (PE)|1,5|
|Hemoptise|1|
|Neoplasia maligna (com tratamento nos últimos 6 meses) ou cuidado paliativo|1|
|**INTERPRETAÇÃO**||
|Pontuação >6,0|Alta|
|Pontuação 2,0–6,0|Intermediária|
|Pontuação <2,0|Baixa|
