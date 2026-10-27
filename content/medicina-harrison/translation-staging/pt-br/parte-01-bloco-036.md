<!-- STAGING DE TRADUÇÃO — Harrison 22e
Fonte: Parte_01.md, linhas 2896–2994.
Bloco parcial; figura, legenda e equações são mantidas juntas.
-->

- **MEDIDAS DE PROBABILIDADE DE DOENÇA E REGRA DE BAYES**

Na ausência de testes perfeitos, o estado verdadeiro da doença do paciente permanece incerto após cada teste. A regra de Bayes oferece uma maneira de quantificar essa incerteza revisada por meio de matemática simples da probabilidade (e, assim, evitar o viés de ancoragem). Ela calcula a probabilidade pós-teste — ou a probabilidade de doença após o resultado de um teste — a partir de três parâmetros: a probabilidade pré-teste de doença, a sensibilidade do teste e sua especificidade. A probabilidade pré-teste é uma estimativa quantitativa da probabilidade do diagnóstico antes da realização do teste; geralmente é estimada a partir da prevalência da doença na população de referência, quando conhecida, ou do contexto clínico (por exemplo, idade, sexo e tipo de dor torácica). Para algumas condições comuns, como doença arterial coronariana (DAC/CAD), nomogramas e modelos estatísticos existentes produzem estimativas de probabilidade pré-teste que levam em conta a história clínica, o exame físico e os achados de testes.

![FIGURA 4-1](imagens/parte_01/figure-004-4-1-p0067.png)

**FIGURA 4-1** Cada curva *receiver operating characteristic* (ROC) ilustra a relação de compensação entre o aumento da sensibilidade do teste (detecção correta de pacientes com doença) e o aumento da especificidade (identificação correta de pacientes sem doença), à medida que varia o valor do teste usado para definir a transição de “negativo” para “positivo”. Uma linha de 45° representaria um teste sem valor preditivo (sensibilidade igual à especificidade em todos os valores do teste). A área sob cada curva ROC mede a quantidade de informação fornecida pelo teste. Assim, uma área maior sob a curva ROC indica maior acurácia diagnóstica.

A probabilidade pós-teste (também chamada valor preditivo do teste; ver adiante) é uma estimativa recalibrada da probabilidade do diagnóstico que leva em conta tanto a probabilidade pré-teste quanto o resultado do teste. Para calcular a probabilidade de doença após um resultado positivo (isto é, o valor preditivo positivo), a regra de Bayes é expressa da seguinte forma:

\[
P(\text{doença}\mid +) =
\frac{P(\text{pré-teste})\times\text{sensibilidade}}
{P(\text{pré-teste})\times\text{sensibilidade}
+[1-P(\text{pré-teste})]\times\text{taxa de falsos positivos}}
\]

Por exemplo, considere uma mulher de 64 anos com dor torácica atípica e probabilidade pré-teste de 0,50, cujo teste diagnóstico apresenta resultado “positivo” (assumindo sensibilidade de 0,90 e especificidade de 0,90):

\[
P(\text{pós-teste}) =
\frac{(0{,}50)(0{,}90)}
{(0{,}50)(0{,}90)+(0{,}50)(0{,}10)}
=0{,}90
\]

O termo “valor preditivo” tem sido frequentemente utilizado como sinônimo de probabilidade pós-teste. Infelizmente, os clínicos costumam interpretar incorretamente os valores preditivos publicados como medidas intrínsecas da acurácia do teste, em vez de probabilidades calculadas. Estudos de desempenho diagnóstico aumentam a confusão ao calcular valores preditivos usando a mesma amostra que foi utilizada para medir sensibilidade e especificidade. Esses cálculos são enganosos, a menos que o teste seja posteriormente aplicado a populações com exatamente a mesma prevalência da doença. Por essas razões, prefere-se o termo mais descritivo “probabilidade pós-teste após um resultado positivo ou negativo” em vez de “valor preditivo”.

A versão em nomograma da regra de Bayes **(Fig. 4-2)** ajuda a compreender, em nível conceitual, como se estima a probabilidade pós-teste da doença. Nesse nomograma, o impacto do resultado do teste diagnóstico é resumido pela **razão de verossimilhança** (*likelihood ratio*), definida como a razão entre a probabilidade de um determinado resultado de teste (por exemplo, “positivo” ou “negativo”) em pacientes com doença e a probabilidade do mesmo resultado em pacientes sem doença.
