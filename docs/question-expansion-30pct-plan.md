# Plano de execução — expansão de questões difíceis em pelo menos 30%

## Objetivo

Aumentar em pelo menos 30% o número total de questões de cada módulo ativo do APROVA, sem remover ou substituir questões existentes. Todas as novas questões deverão ser classificadas como `DIFICIL`, permanecer estritamente dentro do edital do respectivo cargo e priorizar conteúdos de maior incidência e padrões de cobrança compatíveis com a IGEDUC.

## Branch de trabalho

`feat/expand-hard-questions-30pct`

A branch parte do estado validado mais recente do módulo Professor I dos Anos Iniciais e preserva o conteúdo existente dos demais módulos.

## Escopo

O processo não deve hardcodar apenas os módulos atuais. O inventário inicial deve detectar todos os manifests de curso no schema v3 em `content/*-v3.json` e calcular uma linha de base individual para cada curso.

No estado atual, o diretório de conteúdo contém ao menos:

- ACS — Trindade/PE 2026
- Enfermeiro — Trindade/PE 2026
- Professor I dos Anos Iniciais (1º ao 5º Ano) — Trindade/PE 2026

## Meta quantitativa obrigatória

Para cada módulo:

- `baseline = quantidade de questões antes da expansão`
- `novas_minimas = ceil(baseline * 0.30)`
- `meta_final = baseline + novas_minimas`
- nenhuma questão existente pode ser removida, substituída ou rebaixada
- todas as questões adicionadas nesta branch devem ter `difficulty: DIFICIL`

A validação final deve falhar se qualquer módulo terminar abaixo de 130% da linha de base registrada.

## Política editorial das novas questões

Cada nova questão deverá cumprir simultaneamente:

1. Estar dentro do conteúdo programático oficial do edital do respectivo cargo.
2. Ser vinculada ao tópico/aula correta, com `topic_keys` válidos.
3. Ter exatamente cinco alternativas A–E.
4. Ter exatamente uma alternativa correta.
5. Ter explicação completa do gabarito e, quando necessário, indicar por que os principais distratores estão errados.
6. Ser `DIFICIL` por construção, exigindo aplicação, discriminação fina entre conceitos, interpretação normativa, integração de conteúdos ou análise de cenário; não basta trocar a etiqueta de dificuldade.
7. Priorizar pontos com maior peso no edital e/ou maior recorrência no padrão IGEDUC.
8. Não incluir assunto fora do edital para aumentar volume.
9. Não reutilizar enunciado, estrutura ou conjunto de alternativas de outra questão do mesmo banco.
10. Manter identificação de fonte coerente.

## Fontes e classificação

### Questões inéditas

A regra padrão para esta expansão será `INEDITA_APROVA_VALIDADA`.

As questões devem ser autorais, mas calibradas por padrões de cobrança observados na IGEDUC: nível de leitura, tipo de pegadinha, proximidade entre distratores, cobrança literal versus aplicada, interpretação de dispositivos legais, situações-problema e associação entre conceitos.

### Questões oficiais

Só poderão entrar como `OFICIAL_IGEDUC` ou `OFICIAL_OUTRA_BANCA` se houver prova/caderno verificável, gabarito oficial definitivo e metadados completos. Questões anuladas não entram. A inclusão continua aditiva.

Referências editoriais usadas para calibrar padrão de banca não devem aparecer no material público do aluno quando isso não for necessário. A interface pode manter apenas a indicação genérica de que uma questão oficial "já caiu em prova".

## Priorização por incidência

A distribuição das novas questões não será uniforme entre os tópicos. Ela seguirá uma matriz de prioridade.

### Nível A — prioridade máxima

Tópicos que combinam pelo menos dois dos fatores abaixo:

- alto peso da disciplina no edital;
- evidência direta de cobrança recorrente pela IGEDUC;
- assunto central/estruturante da função;
- histórico de aparecer em diferentes formulações e cenários;
- alto potencial de discriminação em questões difíceis.

Esses tópicos recebem a maior parcela das novas questões.

### Nível B — prioridade alta

Tópicos relevantes e frequentes dentro do edital, mas com menor evidência direta de incidência do que o Nível A.

### Nível C — cobertura necessária

Tópicos do edital com menor incidência. Recebem novas questões apenas quando necessário para preservar cobertura e evitar concentração excessiva.

## Critério de dificuldade real

Uma questão nova só será aceita como difícil se apresentar pelo menos um dos seguintes mecanismos:

- situação-problema com aplicação de regra ou conceito;
- integração de dois ou mais subtemas da mesma aula;
- distinção entre conceitos muito próximos;
- análise de assertivas I–IV ou combinações equivalentes;
- interpretação de exceção, condição, limite ou consequência normativa;
- caso prático com decisão profissional/pedagógica/clínica conforme o cargo;
- texto-base que exija inferência e não mera localização literal;
- distratores plausíveis que representem erros conceituais recorrentes.

Evitar séries mecânicas de "assinale a correta/incorreta" com simples troca de frases.

## Execução por fases

### Fase 1 — inventário e baseline

Criar um auditor que percorra todos os manifests `content/*-v3.json` e gere um relatório versionado contendo, por módulo:

- total atual de disciplinas;
- total de aulas;
- total de questões;
- distribuição por dificuldade;
- distribuição por disciplina;
- distribuição por tópico;
- quantidade de questões oficiais/inéditas;
- meta mínima de +30%.

Esse relatório será congelado antes da geração das novas questões e servirá como baseline de CI.

### Fase 2 — matriz de prioridade editorial

Para cada módulo, cruzar:

- pesos do edital;
- currículo oficial já mapeado;
- evidências IGEDUC já registradas no repositório;
- tópicos com maior relevância funcional;
- densidade atual de questões por tópico.

Gerar um arquivo de planejamento com a quantidade de novas questões por disciplina e tópico. A soma deve atingir pelo menos 30% do módulo, mas com maior concentração nos conteúdos de maior incidência.

### Fase 3 — geração/curadoria das questões difíceis

Adicionar as questões em lotes pequenos e revisáveis. Cada lote deve conter apenas questões `DIFICIL`, com IDs exclusivos, cinco alternativas, gabarito único, explicação e tópico correto.

A geração deve variar formatos e cenários para não criar um banco previsível.

### Fase 4 — validação automática

Adicionar validador específico para esta expansão com as seguintes travas:

- contagem final de cada módulo >= `ceil(baseline * 1.30)`;
- todas as questões novas têm `difficulty === "DIFICIL"`;
- nenhuma questão antiga foi removida;
- nenhuma questão antiga foi alterada silenciosamente;
- cinco alternativas por questão;
- um único gabarito;
- IDs e enunciados sem duplicidade;
- `topic_keys` existentes;
- fontes válidas;
- nenhuma referência editorial proibida aparece no conteúdo público;
- schema v3 válido.

### Fase 5 — auditoria de qualidade

Executar uma auditoria semântica por módulo para detectar:

- questão fora do edital;
- dificuldade artificial;
- distratores obviamente absurdos;
- repetição de padrão de enunciado;
- gabarito denunciado por comprimento/linguagem;
- ambiguidade entre alternativas;
- explicação incompatível com o gabarito;
- concentração excessiva em um único tópico.

Questões que falharem devem ser corrigidas ou descartadas, sem reduzir a meta mínima.

### Fase 6 — testes de importação

Para cada manifest final:

- rodar testes do `contentimport`;
- rodar `content-import -dry-run`;
- validar totals e schema;
- não publicar curso;
- não executar deploy.

## Estratégia por módulo

### ACS

Priorizar conteúdos profissionais e Saúde Pública, respeitando o peso do edital. Questões difíceis devem explorar situações de território, vigilância, atribuições do ACS, promoção/prevenção, processo de trabalho, SUS, atenção básica e integração dos temas previstos no edital, sempre conforme a matriz curricular já registrada.

### Enfermeiro

Priorizar os eixos de maior peso e maior discriminação técnica do edital, com casos clínico-assistenciais, SUS/legislação, segurança do paciente, processo de enfermagem, saúde coletiva e demais tópicos oficiais já mapeados. Não introduzir protocolo ou norma que não esteja sustentado pelo conteúdo programático adotado.

### Professor I dos Anos Iniciais

Priorizar Conhecimentos Profissionais e Conhecimentos Pedagógicos, que concentram a maior parte da prova, sem abandonar Português e Legislação. Questões difíceis devem privilegiar aplicação pedagógica, análise de casos, avaliação, alfabetização/letramento, planejamento, inclusão, teorias da aprendizagem, legislação educacional e distinções conceituais típicas de prova.

## Commits sugeridos

1. `chore: registra baseline de questões por módulo`
2. `content: define matriz de prioridade da expansão difícil`
3. `content: amplia banco difícil ACS`
4. `content: amplia banco difícil Enfermeiro`
5. `content: amplia banco difícil Professor I`
6. `test: valida expansão mínima de 30 por cento`
7. `content: materializa manifests expandidos`
8. `docs: registra auditoria final da expansão`

## Critérios de aceite

A tarefa só será considerada concluída quando:

- todos os módulos detectados tiverem aumento >= 30%;
- 100% das questões adicionadas na branch forem `DIFICIL`;
- 100% estiverem dentro do edital do módulo correspondente;
- os tópicos de maior incidência tiverem recebido prioridade quantitativa;
- nenhuma questão anterior tiver sido removida ou substituída;
- não houver duplicidade de enunciado ou ID;
- todas as questões tiverem A–E, gabarito único e explicação;
- todos os manifests passarem no schema v3 e no dry-run do importador;
- nenhuma publicação ou deploy tiver sido executado.

## Regra de segurança editorial

A expansão deve ser estritamente aditiva. Se houver dúvida sobre pertinência ao edital, a questão não entra. Se uma questão for difícil apenas por redação confusa, ela não entra. O objetivo é aumentar o banco com dificuldade real e relevância de prova, não apenas volume.
