export type PtBrQuickCheck = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type PtBrLesson = {
  id: string;
  title: string;
  durationMinutes: number;
  objectives: string[];
  contentMarkdown: string;
  quickCheck: PtBrQuickCheck;
};

export type PtBrModule = {
  id: string;
  title: string;
  description: string;
  lessons: PtBrLesson[];
};

export type PtBrCourse = {
  id: string;
  title: string;
  description: string;
  sourceLabel: string;
  modules: PtBrModule[];
};

export const ptBrCourse: PtBrCourse = {
  id: "aula-ptbr",
  title: "Aula de Português — PT-BR",
  description:
    "Trilha geral de Língua Portuguesa do APROVA, organizada para estudo progressivo, revisão rápida e aplicação em provas.",
  sourceLabel: "Conteúdo-base: material BECHARA_37.md enviado pelo proprietário da plataforma.",
  modules: [
    {
      id: "fundamentos",
      title: "1. Língua, linguagem e história",
      description: "Fundamentos históricos e linguísticos para compreender como a língua funciona.",
      lessons: [
        {
          id: "historia-lingua-portuguesa",
          title: "Breve história da língua portuguesa",
          durationMinutes: 16,
          objectives: [
            "Reconhecer a origem latina do português.",
            "Relacionar romanização, invasões e Reconquista à formação da língua.",
            "Identificar os principais períodos históricos do português.",
          ],
          contentMarkdown: `## Da romanização à língua portuguesa
O português resulta da continuidade histórica do **latim levado à Península Ibérica** e das transformações ocorridas ao longo de séculos. A romanização formou a base decisiva da língua; contatos posteriores com povos germânicos e árabes deixaram marcas especialmente no léxico e na onomástica.

## Reconquista e galego-português
A Reconquista favoreceu a consolidação de variedades no norte e noroeste peninsular. O falar galego-português expandiu-se para o sul com o avanço político do território português. Os primeiros documentos datados em português aparecem no século XIII, e o idioma substituiu progressivamente o latim nos documentos administrativos.

## Expansão e períodos históricos
Com as navegações dos séculos XV e XVI, a língua portuguesa expandiu-se para África, Ásia e América. Para fins de estudo, o material-base organiza a história documentada em fases: português arcaico, arcaico médio, moderno e contemporâneo.

### Para prova
- **Latim** é a base histórica central.
- Contatos germânicos e árabes influenciaram sobretudo o vocabulário.
- A expansão marítima difundiu o português por diferentes continentes.
- A divisão em períodos é uma ferramenta de estudo, não uma fronteira absoluta entre mudanças linguísticas.`,
          quickCheck: {
            prompt: "Qual fator é apresentado como base histórica central da formação da língua portuguesa?",
            options: ["A romanização e o latim", "Apenas a influência árabe", "Apenas o galego moderno"],
            correctIndex: 0,
            explanation: "O material apresenta o português como continuação histórica do latim levado à Península Ibérica.",
          },
        },
        {
          id: "linguagem-dimensoes",
          title: "Linguagem e suas dimensões universais",
          durationMinutes: 18,
          objectives: [
            "Definir linguagem, sistema, signo e intercomunicação social.",
            "Distinguir as cinco dimensões universais da linguagem.",
            "Relacionar semanticidade e alteridade à comunicação humana.",
          ],
          contentMarkdown: `## O que é linguagem
Linguagem é um sistema de signos simbólicos empregado na intercomunicação social para expressar e comunicar conteúdos da consciência. A língua é a realização histórica desse fenômeno em uma comunidade de falantes.

## Cinco dimensões universais
O material-base apresenta cinco dimensões: **criatividade, materialidade, semanticidade, alteridade e historicidade**.

- **Criatividade:** o falante não apenas repete; também cria novas realizações.
- **Materialidade:** a linguagem depende de meios físicos e psíquicos de produção e percepção.
- **Semanticidade:** toda forma linguística participa da produção de significado.
- **Alteridade:** falar é sempre um falar com outros.
- **Historicidade:** toda língua existe em uma tradição histórica concreta.

## Expressão extralinguística
Gestos, entonação, ritmo, pausas, silêncios e recursos gráficos podem acompanhar ou modificar a interpretação do que é dito. Em concursos, isso ajuda a entender por que sentido não depende apenas das palavras isoladas.`,
          quickCheck: {
            prompt: "Qual dimensão destaca que toda língua se insere em uma tradição de uma comunidade?",
            options: ["Materialidade", "Historicidade", "Criatividade"],
            correctIndex: 1,
            explanation: "Historicidade é a dimensão que relaciona a linguagem às tradições linguísticas de comunidades históricas.",
          },
        },
        {
          id: "atos-planos-conteudos",
          title: "Atos linguísticos, planos e conteúdos",
          durationMinutes: 22,
          objectives: [
            "Compreender o ato linguístico como unidade concreta de comunicação.",
            "Distinguir os planos universal, histórico e individual.",
            "Diferenciar designação, significado e sentido.",
          ],
          contentMarkdown: `## Atos linguísticos
A realidade concreta da linguagem aparece nos atos linguísticos: unidades de comunicação que podem ir de uma palavra a uma frase. Esses atos variam entre falantes e situações, mas conservam semelhanças suficientes para permitir a comunicação.

## Três planos
- **Universal:** o falar em geral, isto é, a capacidade humana de falar.
- **Histórico:** o falar por meio de uma língua concreta, como português.
- **Individual:** o discurso produzido por um indivíduo em uma situação determinada.

## Três tipos de conteúdo
A esses planos correspondem três conteúdos importantes:
- **designação:** referência à realidade extralinguística;
- **significado:** conteúdo configurado em uma língua particular;
- **sentido:** aquilo que o texto efetivamente quer comunicar em uma situação.

### Exemplo útil
Uma frase pode ter significado literal e, no contexto, comunicar uma intenção diferente. Esse contraste aparece com frequência em questões de interpretação textual.`,
          quickCheck: {
            prompt: "No plano do discurso, qual termo designa a intenção ou conteúdo final comunicado pelo texto?",
            options: ["Sentido", "Designação", "Fonema"],
            correctIndex: 0,
            explanation: "O sentido pertence ao plano do discurso e pode ultrapassar a designação e o significado literal.",
          },
        },
        {
          id: "variacao-lingua-funcional",
          title: "Língua histórica, variação e língua funcional",
          durationMinutes: 20,
          objectives: [
            "Distinguir língua histórica e língua funcional.",
            "Reconhecer variações diatópica, diastrática e diafásica.",
            "Relacionar estrutura e arquitetura da língua.",
          ],
          contentMarkdown: `## Língua histórica
Uma língua histórica reúne diversas tradições relacionadas. Por isso, não é um sistema único e perfeitamente homogêneo.

## Três eixos de variação
- **Diatópica:** diferenças geográficas.
- **Diastrática:** diferenças ligadas a níveis ou grupos socioculturais.
- **Diafásica:** diferenças de estilo e situação de uso.

## Língua funcional
A língua funcional é uma modalidade relativamente homogênea quanto ao espaço, ao nível sociocultural e ao estilo. É ela que funciona de modo imediato em um discurso concreto e pode ser descrita de forma estrutural.

## Estrutura x arquitetura
**Estrutura** descreve oposições funcionais dentro de uma mesma técnica idiomática. **Arquitetura** registra a diversidade interna de uma língua histórica.`,
          quickCheck: {
            prompt: "A diferença entre linguagem formal e familiar, em uma mesma comunidade, é principalmente de que tipo?",
            options: ["Diatópica", "Diafásica", "Fonológica"],
            correctIndex: 1,
            explanation: "A variação diafásica está ligada aos estilos e às situações em que a língua é utilizada.",
          },
        },
        {
          id: "norma-sistema-fala",
          title: "Norma, sistema, fala e tipo linguístico",
          durationMinutes: 20,
          objectives: [
            "Diferenciar norma e sistema.",
            "Entender como o sistema oferece possibilidades de criação.",
            "Situar fala e tipo linguístico na estruturação da língua.",
          ],
          contentMarkdown: `## Norma
A norma reúne realizações tradicionais, comuns e constantes: aquilo que se diz de determinada maneira dentro de uma comunidade e de uma língua funcional.

## Sistema
O sistema contém oposições funcionais e possibilidades que permitem distinguir unidades e formar novas realizações. Uma forma pode ser possível pelo sistema e ainda não estar estabilizada na norma.

## Fala e tipo linguístico
A fala é a realização concreta da técnica idiomática. O tipo linguístico representa um nível mais abstrato: um conjunto de categorias e princípios que configuram sistemas.

### Ponto-chave
Em prova, evite tratar **norma** e **sistema** como sinônimos. A norma corresponde ao uso tradicional estabilizado; o sistema contém relações funcionais e possibilidades.`,
          quickCheck: {
            prompt: "Uma forma criada de acordo com mecanismos produtivos da língua, mas ainda não consagrada pelo uso, evidencia principalmente a força de qual plano?",
            options: ["Sistema", "Pontuação", "Versificação"],
            correctIndex: 0,
            explanation: "O sistema oferece possibilidades de criação que podem ainda não ter sido incorporadas à norma tradicional.",
          },
        },
        {
          id: "gramatica-descritiva-normativa",
          title: "Gramática descritiva e gramática normativa",
          durationMinutes: 16,
          objectives: [
            "Diferenciar descrição linguística de prescrição normativa.",
            "Reconhecer os principais âmbitos da gramática.",
            "Relacionar correção, adequação e contexto.",
          ],
          contentMarkdown: `## Duas perspectivas
A **gramática descritiva** registra e descreve como funciona uma língua ou uma língua funcional. A **gramática normativa** tem finalidade pedagógica e recomenda formas consideradas modelares em situações de uso que exigem padrão culto ou exemplar.

## Âmbitos de estudo
O material organiza os estudos gramaticais em fonética e fonologia, sistema gráfico/ortografia, morfossintaxe, semântica e estilística, além de disciplinas relacionadas.

## Correção e adequação
Correção idiomática não resolve, sozinha, toda situação comunicativa. Um texto também precisa ser adequado ao destinatário, ao tema e à situação. Esse ponto é importante em questões de reescrita e interpretação.`,
          quickCheck: {
            prompt: "Qual gramática tem como foco recomendar formas modelares para determinados contextos sociais?",
            options: ["Gramática normativa", "Gramática histórica", "Fonética acústica"],
            correctIndex: 0,
            explanation: "A gramática normativa possui finalidade pedagógica e recomenda usos considerados exemplares.",
          },
        },
      ],
    },
    {
      id: "fonetica-ortografia",
      title: "2. Fonética, fonologia e ortografia",
      description: "Som, escrita, pronúncia, prosódia, acentuação e convenções ortográficas.",
      lessons: [
        {
          id: "fonetica-fonologia",
          title: "Fonética e fonologia",
          durationMinutes: 24,
          objectives: [
            "Distinguir fonema de letra.",
            "Compreender a diferença entre análise fonética e fonológica.",
            "Revisar vogais, consoantes, semivogais e encontros fônicos.",
          ],
          contentMarkdown: `## Fonema não é letra
**Fonema** é uma unidade sonora distintiva. **Letra** é um sinal gráfico utilizado para representar sons na escrita. A relação entre os dois não é perfeita: uma letra pode não representar som, e um mesmo som pode ter representações gráficas diferentes.

## Fonética x fonologia
A fonética observa a produção e a realização concreta dos sons. A fonologia considera os sons enquanto unidades capazes de distinguir significados no sistema da língua.

## Estudo orientado
Para concursos, concentre a revisão em:
- vogais, semivogais e consoantes;
- encontros vocálicos e consonantais;
- dígrafos;
- divisão e estrutura silábica;
- relação entre som e grafia.

### Estratégia
Quando a questão pedir quantidade de **fonemas**, não conte automaticamente as letras: examine dígrafos, letras sem realização sonora e encontros vocálicos.`,
          quickCheck: {
            prompt: "Na palavra escrita, letra e fonema são sempre equivalentes em quantidade?",
            options: ["Sim, sem exceção", "Não", "Somente em palavras oxítonas"],
            correctIndex: 1,
            explanation: "A escrita não mantém correspondência perfeita de um para um entre letras e fonemas.",
          },
        },
        {
          id: "ortoepia-prosodia",
          title: "Ortoépia e prosódia",
          durationMinutes: 18,
          objectives: [
            "Distinguir correção dos sons e posição do acento tônico.",
            "Reconhecer sílabas tônicas e átonas.",
            "Relacionar prosódia e acentuação gráfica.",
          ],
          contentMarkdown: `## Ortoépia
A ortoépia trata da pronúncia considerada adequada dos sons e grupos fônicos de uma língua. Em questões objetivas, costuma aparecer associada à pronúncia de palavras e variantes aceitas.

## Prosódia
A prosódia observa a posição do acento tônico e aspectos rítmicos da palavra. A classificação em **oxítona, paroxítona e proparoxítona** depende da sílaba que recebe maior intensidade.

## Atenção
A sílaba tônica existe na fala independentemente de haver acento gráfico. O acento escrito é uma convenção ortográfica aplicada segundo regras específicas.`,
          quickCheck: {
            prompt: "A classificação de uma palavra como oxítona, paroxítona ou proparoxítona depende de quê?",
            options: ["Da posição da sílaba tônica", "Do número de letras", "Da presença obrigatória de acento gráfico"],
            correctIndex: 0,
            explanation: "A classificação depende da posição da sílaba tônica, não da existência de acento gráfico.",
          },
        },
        {
          id: "ortografia-acentuacao",
          title: "Ortografia e acentuação gráfica",
          durationMinutes: 28,
          objectives: [
            "Revisar princípios do sistema ortográfico.",
            "Aplicar regras de acentuação e hífen.",
            "Reconhecer casos de grafia, maiúsculas e divisão silábica.",
          ],
          contentMarkdown: `## Sistema gráfico
A ortografia representa convencionalmente a oralidade, mas não reproduz todos os sons de modo perfeitamente biunívoco. Por isso, grafia correta precisa ser aprendida como convenção histórica e normativa.

## Núcleo de revisão
- alfabeto e emprego de letras;
- h, consoantes mudas e dígrafos;
- vogais nasais, ditongos e hiatos;
- parônimos e grafias variantes;
- acentuação gráfica;
- apóstrofo, hífen e acento grave;
- divisão silábica;
- uso de iniciais maiúsculas.

### Método de prova
Classifique primeiro a palavra pela tonicidade e pela estrutura final; depois aplique a regra. Em hiatos, ditongos e encontros vocálicos, separe a análise fonológica da regra gráfica.`,
          quickCheck: {
            prompt: "O acento gráfico e a tonicidade são exatamente a mesma coisa?",
            options: ["Sim", "Não", "Somente em monossílabos"],
            correctIndex: 1,
            explanation: "Tonicidade é característica da fala; o acento gráfico é um sinal empregado segundo convenções ortográficas.",
          },
        },
      ],
    },
    {
      id: "morfologia",
      title: "3. Classes de palavras e morfologia",
      description: "Formas, funções, flexões e processos de formação das palavras.",
      lessons: [
        {
          id: "classes-nominais",
          title: "Substantivo, adjetivo e artigo",
          durationMinutes: 30,
          objectives: [
            "Revisar propriedades do substantivo.",
            "Distinguir funções e flexões do adjetivo.",
            "Compreender o papel determinante do artigo.",
          ],
          contentMarkdown: `## Substantivo
O substantivo nomeia ou apresenta entidades, seres, noções e conceitos. Pode variar em gênero e número e participar de processos de formação e derivação.

## Adjetivo
O adjetivo caracteriza ou delimita o substantivo. Sua posição pode influenciar a interpretação: em certos contextos, a anteposição tende a destacar valor explicativo ou expressivo; a posposição pode ter função especificativa.

## Artigo
O artigo atua na determinação do substantivo. Seu emprego pode particularizar, generalizar ou alterar a leitura referencial de um nome.

### Em concurso
Observe sempre a **função exercida no contexto**. A mesma forma lexical pode assumir valores diferentes conforme a relação sintática e semântica do enunciado.`,
          quickCheck: {
            prompt: "Em análise gramatical de prova, qual critério deve prevalecer ao classificar uma palavra?",
            options: ["A função no contexto", "Somente a terminação", "Somente a posição gráfica"],
            correctIndex: 0,
            explanation: "A classificação deve considerar forma, função e contexto, não apenas aparência isolada da palavra.",
          },
        },
        {
          id: "pronomes-numerais",
          title: "Pronomes e numerais",
          durationMinutes: 28,
          objectives: [
            "Reconhecer classes e funções pronominais.",
            "Revisar referência, retomada e substituição.",
            "Distinguir valores dos numerais.",
          ],
          contentMarkdown: `## Pronomes
Pronomes podem acompanhar ou representar nomes e outras unidades do discurso. São especialmente importantes nos mecanismos de referência, retomada e antecipação, contribuindo para a coesão textual.

## Pontos recorrentes
- pronomes pessoais e formas oblíquas;
- demonstrativos e localização discursiva;
- relativos e ligação de orações;
- indefinidos e interrogativos;
- possessivos e relações de pessoa.

## Numerais
Numerais expressam quantidade, ordem, multiplicação ou fração, conforme a classe e o contexto.

### Estratégia
Em pronomes relativos, identifique primeiro o antecedente e a função que o pronome desempenha dentro da oração em que aparece.`,
          quickCheck: {
            prompt: "Ao analisar um pronome relativo, qual passo ajuda a resolver regência e função sintática?",
            options: ["Localizar o antecedente e a função na oração", "Contar sílabas", "Ignorar o verbo da oração"],
            correctIndex: 0,
            explanation: "Antecedente e função sintática orientam o emprego e a regência do pronome relativo.",
          },
        },
        {
          id: "verbos",
          title: "Verbos: formas, tempos, modos e vozes",
          durationMinutes: 36,
          objectives: [
            "Revisar flexões verbais.",
            "Distinguir tempos, modos e formas nominais.",
            "Analisar valores semânticos e sintáticos do verbo.",
          ],
          contentMarkdown: `## O verbo no enunciado
O verbo organiza grande parte das relações de tempo, modo, pessoa e número. Também participa da estrutura predicativa e da construção de vozes e locuções.

## Roteiro de revisão
- pessoa e número;
- modo indicativo, subjuntivo e imperativo;
- tempos simples e compostos;
- infinitivo, gerúndio e particípio;
- verbos regulares, irregulares e auxiliares;
- voz ativa, passiva e construções reflexivas.

## Valor no contexto
O nome do tempo verbal não basta. Em prova, examine o **valor temporal, aspectual ou modal** produzido no enunciado e as relações entre os verbos do período.`,
          quickCheck: {
            prompt: "Para interpretar corretamente um tempo verbal em um texto, basta identificar seu nome morfológico?",
            options: ["Sim", "Não; é preciso considerar o valor no contexto", "Somente se o verbo for regular"],
            correctIndex: 1,
            explanation: "O contexto pode atribuir ao tempo verbal valores específicos de tempo, aspecto e modalidade.",
          },
        },
        {
          id: "invariaveis",
          title: "Advérbio, preposição, conjunção e interjeição",
          durationMinutes: 30,
          objectives: [
            "Distinguir classes invariáveis e seus valores.",
            "Analisar relações estabelecidas por preposições e conjunções.",
            "Reconhecer efeitos semânticos de advérbios e interjeições.",
          ],
          contentMarkdown: `## Advérbio
O advérbio modifica diferentes unidades e pode indicar circunstâncias ou atuar sobre o enunciado inteiro. Seu alcance deve ser determinado pelo contexto.

## Preposição
Preposições introduzem relações entre termos. Em regência, a escolha da preposição pode ser determinada pelo verbo, pelo nome ou pela construção.

## Conjunção
Conjunções articulam unidades e exprimem relações como adição, oposição, alternativa, causa, condição, concessão, consequência e outras.

## Interjeição
Interjeições e locuções interjetivas expressam reações, apelos, sentimentos e atitudes, frequentemente associadas à entonação.

### Pegadinha comum
Não classifique uma conjunção apenas pela palavra isolada; o **valor semântico da relação** precisa ser verificado no período.`,
          quickCheck: {
            prompt: "A mesma conjunção pode assumir valor semântico diferente conforme o contexto?",
            options: ["Sim", "Não", "Apenas em poemas"],
            correctIndex: 0,
            explanation: "A relação efetivamente estabelecida no enunciado é decisiva para a classificação semântica.",
          },
        },
        {
          id: "estrutura-formacao-palavras",
          title: "Estrutura e formação de palavras",
          durationMinutes: 26,
          objectives: [
            "Reconhecer unidades mórficas.",
            "Revisar derivação e composição.",
            "Relacionar formação lexical e mudanças de significado.",
          ],
          contentMarkdown: `## Palavra e morfema
A análise mórfica observa unidades significativas e a estrutura das palavras. Radical, afixos e marcas flexionais participam da constituição de diferentes formas.

## Formação de palavras
Os processos produtivos incluem derivação e composição, além de outros mecanismos de criação lexical. Prefixos e sufixos podem modificar classe, sentido ou valor expressivo.

## Semântica lexical
O significado das palavras pode sofrer ampliação, restrição, especialização, enfraquecimento e mudanças de valor. Relações de sentido devem ser analisadas no uso real do enunciado.

### Para prova
Separe **estrutura da palavra**, **processo de formação** e **efeito semântico**. São perguntas diferentes e exigem critérios diferentes.`,
          quickCheck: {
            prompt: "Prefixos e sufixos pertencem principalmente a qual campo de análise?",
            options: ["Formação e estrutura de palavras", "Pontuação", "Versificação"],
            correctIndex: 0,
            explanation: "Afixos são elementos centrais da análise mórfica e dos processos de derivação.",
          },
        },
      ],
    },
    {
      id: "sintaxe",
      title: "4. Sintaxe e organização do período",
      description: "Oração, período, relações sintáticas, concordância, regência e colocação.",
      lessons: [
        {
          id: "oracao-periodo",
          title: "Oração, período e funções sintáticas",
          durationMinutes: 34,
          objectives: [
            "Identificar estrutura predicativa e funções oracionais.",
            "Distinguir frase, oração e período.",
            "Analisar termos em função das relações que estabelecem.",
          ],
          contentMarkdown: `## Oração e predicação
A oração se organiza em torno de uma relação predicativa. Sujeito e predicado são funções relacionadas, mas também existem construções sem sujeito lexicalmente expresso ou com predicação não referida.

## Termos e funções
A análise sintática deve observar relações, e não apenas a ordem linear das palavras. Termos podem exercer funções de sujeito, complementos, predicativos, adjuntos e outras funções de acordo com a construção.

## Frase, oração e período
Uma frase pode constituir enunciado sem núcleo verbal. Uma oração envolve estrutura verbal/predicativa. O período pode conter uma ou mais orações articuladas.

### Método
1. Localize os núcleos verbais.
2. Identifique as relações exigidas por cada verbo.
3. Verifique termos referentes e modificadores.
4. Só então nomeie as funções.`,
          quickCheck: {
            prompt: "Qual procedimento é mais seguro para iniciar a análise sintática de um período?",
            options: ["Localizar os núcleos verbais", "Contar as vírgulas", "Classificar todas as palavras alfabeticamente"],
            correctIndex: 0,
            explanation: "Os núcleos verbais ajudam a delimitar orações e a identificar relações sintáticas fundamentais.",
          },
        },
        {
          id: "coordenacao-subordinacao",
          title: "Coordenação, subordinação e orações reduzidas",
          durationMinutes: 32,
          objectives: [
            "Diferenciar coordenação e subordinação.",
            "Reconhecer relações semânticas entre orações.",
            "Identificar estruturas reduzidas e suas funções.",
          ],
          contentMarkdown: `## Coordenação
Na coordenação, unidades gramaticalmente equivalentes se combinam sem que uma determine sintaticamente a outra no mesmo nível estrutural. As relações podem ser aditivas, adversativas, alternativas e outras tradicionalmente descritas.

## Subordinação
Na subordinação, uma unidade passa a funcionar como membro de outra estrutura. Orações subordinadas podem assumir funções equivalentes às de substantivos, adjetivos ou elementos adverbiais.

## Orações reduzidas
Construções com infinitivo, gerúndio ou particípio podem funcionar de modo equivalente a estruturas desenvolvidas. A classificação depende da função e da relação de sentido.

### Em questões
Não decida apenas pela conjunção: observe a **relação sintática** e o **sentido** estabelecido entre as partes.`,
          quickCheck: {
            prompt: "Uma oração reduzida deve ser classificada principalmente por quê?",
            options: ["Pela função e relação que exerce", "Pelo tamanho", "Pela primeira letra"],
            correctIndex: 0,
            explanation: "A forma nominal do verbo ajuda a identificá-la, mas a função no período determina sua análise.",
          },
        },
        {
          id: "concordancia-regencia-colocacao",
          title: "Concordância, regência e colocação",
          durationMinutes: 36,
          objectives: [
            "Aplicar princípios de concordância nominal e verbal.",
            "Reconhecer relações de regência verbal e nominal.",
            "Revisar colocação pronominal no português padrão.",
          ],
          contentMarkdown: `## Concordância
A concordância relaciona formas gramaticais. Na **concordância nominal**, determinantes e modificadores se ajustam ao núcleo nominal quando a estrutura exige. Na **concordância verbal**, a forma do verbo se relaciona ao sujeito e a construções específicas previstas pela norma.

## Regência
Regência observa relações entre termos regentes e regidos, inclusive o emprego ou não de preposição. Mudanças de regência podem alterar o sentido de um verbo.

## Colocação
A posição de pronomes átonos envolve próclise, ênclise e mesóclise, conforme estrutura, norma e contexto.

### Estratégia de concurso
- encontre o núcleo antes de concordar;
- identifique o sentido do verbo antes de aplicar a regência;
- observe palavras atrativas e estrutura do período antes de decidir a colocação pronominal.`,
          quickCheck: {
            prompt: "Antes de escolher a regência de um verbo polissêmico, qual passo é essencial?",
            options: ["Identificar o sentido usado no contexto", "Contar as letras", "Verificar a rima"],
            correctIndex: 0,
            explanation: "A regência pode variar conforme a acepção do verbo, por isso o sentido contextual vem primeiro.",
          },
        },
      ],
    },
    {
      id: "pontuacao",
      title: "5. Pontuação",
      description: "Sinais gráficos como organizadores sintáticos, semânticos e comunicativos.",
      lessons: [
        {
          id: "pontuacao-sentido",
          title: "Pontuação e construção de sentido",
          durationMinutes: 34,
          objectives: [
            "Compreender a pontuação como sistema de organização textual.",
            "Aplicar sinais conforme estrutura sintática e intenção comunicativa.",
            "Evitar vírgulas baseadas apenas em pausa respiratória.",
          ],
          contentMarkdown: `## Pontuação é estrutura
Os sinais de pontuação organizam relações entre partes do discurso e participam de funções sintáticas, entonacionais e semânticas. Por isso, pontuar não é apenas marcar pausas da fala.

## Grandes grupos
O material distingue sinais separadores e sinais de comunicação, além de considerar pontuação de palavras, pontuação sintática/comunicativa e pontuação do texto.

## Vírgula: regra prática
A vírgula deve refletir a estrutura do enunciado. Evite separar, sem motivo estrutural, elementos fortemente ligados como sujeito e verbo, verbo e complemento ou nome e complemento.

## Sentido pode mudar
Uma vírgula pode alterar completamente a interpretação de uma frase. Em prova, compare versões pela estrutura e pelo efeito de sentido, não apenas pela presença do sinal.

### Checklist
- há termo deslocado ou intercalado?
- há enumeração ou coordenação?
- há oração explicativa, adverbial deslocada ou elemento de comentário?
- o sinal muda a relação sintática ou o alcance semântico?`,
          quickCheck: {
            prompt: "Qual justificativa é mais adequada para o emprego da vírgula?",
            options: ["A estrutura sintática e comunicativa", "A necessidade de respirar", "O tamanho da frase"],
            correctIndex: 0,
            explanation: "A pontuação organiza relações sintáticas, semânticas e comunicativas; não é mero registro de respiração.",
          },
        },
      ],
    },
    {
      id: "estilistica",
      title: "6. Estilística",
      description: "Expressividade, escolhas linguísticas e efeitos de sentido.",
      lessons: [
        {
          id: "estilo-expressividade",
          title: "Estilo, expressividade e figuras",
          durationMinutes: 24,
          objectives: [
            "Compreender o objeto da estilística.",
            "Distinguir traço estilístico de erro gramatical.",
            "Analisar recursos expressivos em contexto.",
          ],
          contentMarkdown: `## O que estuda a estilística
A estilística examina recursos de expressão e seus efeitos. O estilo não se reduz a enfeitar o texto: envolve escolhas que fazem a língua cumprir funções afetivas, expressivas e de apelo.

## Traço estilístico x erro
Um desvio pode ter valor estilístico quando é intencional e produz efeito expressivo no contexto. Um erro gramatical, por outro lado, não se justifica automaticamente como recurso de estilo.

## Figuras e efeitos
Pleonasmo, hipérbole, metáfora, anacoluto e outros recursos só devem ser interpretados como estilísticos quando contribuem efetivamente para o sentido e para a expressão.

### Para interpretação
Pergunte sempre: **que efeito esta escolha produz neste texto?** Nomear a figura é apenas parte da resposta.`,
          quickCheck: {
            prompt: "O que transforma uma particularidade linguística em traço estilístico?",
            options: ["Seu efeito expressivo no contexto", "Ser sempre um erro", "Aparecer obrigatoriamente em poesia"],
            correctIndex: 0,
            explanation: "O valor estilístico depende da intenção e do efeito expressivo produzido no contexto.",
          },
        },
      ],
    },
    {
      id: "versificacao",
      title: "7. Versificação",
      description: "Ritmo, metro, rima, estrofe e organização sonora do verso.",
      lessons: [
        {
          id: "ritmo-metro-rima",
          title: "Ritmo, metro, rima e estrofação",
          durationMinutes: 24,
          objectives: [
            "Distinguir poesia, prosa, verso, ritmo e metro.",
            "Reconhecer recursos sonoros e métricos.",
            "Identificar rima, aliteração, paralelismo e encadeamento.",
          ],
          contentMarkdown: `## Poesia, prosa e verso
Em sentido formal, poesia organiza a expressão segundo unidades rítmicas. Prosa apresenta expressão continuada. **Verso** é uma unidade fônica sujeita a ritmo.

## Ritmo e metro
Ritmo resulta da organização de apoios de intensidade. **Metro** acrescenta uma regularidade de medida silábica. É possível alterar o ritmo sem necessariamente alterar a medida do verso.

## Recursos de organização sonora
- rima;
- aliteração;
- paralelismo;
- anáfora;
- estrofação;
- encadeamento ou cavalgamento entre versos.

## Leitura
A recitação precisa respeitar a estrutura rítmica e as pausas do verso. Pontuação sintática e pausa métrica podem se relacionar, mas não são idênticas.`,
          quickCheck: {
            prompt: "Qual conceito combina ritmo com uma norma regular de medida silábica?",
            options: ["Metro", "Prosa", "Interjeição"],
            correctIndex: 0,
            explanation: "No material-base, metro é o verso que, além do ritmo, atende a uma regularidade de medida silábica.",
          },
        },
      ],
    },
  ],
};

export const ptBrLessons = ptBrCourse.modules.flatMap((module) =>
  module.lessons.map((lesson) => ({ ...lesson, moduleId: module.id, moduleTitle: module.title })),
);
