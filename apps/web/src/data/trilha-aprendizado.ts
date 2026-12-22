/**
 * Trilha de aprendizado (Método APROVADO): ordem sugerida dos assuntos de cada
 * matéria, do básico ao avançado. O aluno continua livre para abrir qualquer
 * assunto; a trilha só define a ordem em que eles aparecem.
 *
 * Para mudar a ordem, mexa só nas listas abaixo. Cada item é o começo do título
 * do assunto (sem "Aula 01 —", sem acento e sem diferença de maiúsculas).
 * Assuntos que não estão na lista aparecem depois, na ordem do edital.
 * Revisão humana: docs/trilha-aprendizado.md.
 */
export type LearningPath = {
  /** Nome da matéria, para leitura. */
  subject: string;
  /** Trechos que identificam a matéria no título (basta um). */
  match: string[];
  /** Assuntos na ordem de aprendizado. */
  topics: string[];
};

export const learningPaths: LearningPath[] = [
  {
    subject: "Língua Portuguesa",
    match: ["lingua portuguesa", "portugues"],
    topics: [
      "Ortografia oficial",
      "Acentuação gráfica",
      "Formação de palavras",
      "Classes de palavras",
      "Uso e colocação dos pronomes",
      "Verbos e vozes verbais",
      "Sintaxe",
      "Concordância nominal",
      "Concordância verbal",
      "Regência nominal",
      "Regência verbal",
      "Emprego da crase",
      "Pontuação",
      "Significação das palavras",
      "Figuras de linguagem",
      "Variação linguística",
      "Funções da linguagem",
      "Tipos e gêneros textuais",
      "Coesão textual",
      "Coerência textual",
      "Análise e interpretação de textos",
      "Interpretação e análise textual",
      "Redação oficial",
    ],
  },
  {
    subject: "Informática",
    match: ["informatica"],
    topics: [
      "Conceitos básicos de hardware e software",
      "Uso de periféricos",
      "Sistema operacional Windows",
      "Uso de pastas e gerenciamento de arquivos",
      "Aplicativos de edição de texto",
      "Formatação de documentos",
      "Ferramentas de planilhas eletrônicas",
      "Softwares de apresentação",
      "Teclas de atalho",
      "Internet e navegação em navegadores",
      "Correio eletrônico",
      "Armazenamento em nuvem",
      "Noções de segurança da informação",
      "Vírus e malware",
      "Backup de dados",
    ],
  },
  {
    subject: "Raciocínio Lógico",
    match: ["raciocinio logico"],
    topics: [
      "Proposições",
      "Conectivos",
      "Tabela-verdade",
      "Equivalências",
      "Negação",
      "Lógica de argumentação",
      "Diagramas lógicos",
      "Conjuntos",
      "Sequências",
      "Princípios de contagem",
      "Análise combinatória",
      "Probabilidade",
      "Problemas aritméticos",
    ],
  },
  {
    subject: "Conhecimentos Profissionais — Agente Comunitário de Saúde",
    match: ["agente comunitario de saude"],
    topics: [
      "Identificação e cadastramento das famílias e dos usuários",
      "Atualização dos cadastros e das informações",
      "Realização de visitas domiciliares",
      "Registro de visitas, orientações e acompanhamentos",
      "Uso de sistemas de informação para registro e atualização",
      "Acompanhamento das condições de saúde das famílias",
      "Identificação de situações de risco e vulnerabilidade",
      "Orientação sobre os serviços disponíveis",
      "Orientação sobre prevenção de doenças e promoção de hábitos saudáveis",
      "Acompanhamento de gestantes e pré-natal",
      "Acompanhamento de crianças",
      "Acompanhamento de pessoas com hipertensão, diabetes e outras condições crônicas",
      "Busca ativa de usuários com acompanhamento ou vacinação em atraso",
      "Acompanhamento após consultas, exames e encaminhamentos",
      "Identificação e comunicação de doenças e agravos na comunidade",
      "Comunicação de problemas e necessidades à equipe",
      "Divulgação e orientação sobre campanhas, programas e ações de saúde",
      "Participação em ações educativas, campanhas e atividades coletivas",
      "Participação em reuniões e planejamento com a equipe",
      "Atuação integrada com a equipe da unidade",
    ],
  },
  {
    subject: "Saúde Pública",
    match: ["saude publica"],
    topics: [
      "Sistema Único de Saúde",
      "Políticas públicas de saúde",
      "Participação e controle social na saúde",
      "Modelos de atenção à saúde",
      "Atenção primária à saúde",
      "Rede de atenção à saúde",
      "Determinantes sociais da saúde",
      "Prevenção e promoção da saúde",
      "Educação em saúde",
      "Humanização no atendimento em saúde",
      "Programas de saúde pública",
      "Epidemiologia básica",
      "Vigilância epidemiológica",
      "Vigilância sanitária",
      "Vigilância ambiental em saúde",
    ],
  },
];

/**
 * Selo "Mais cobrado": os 25% de assuntos da matéria com mais questões de provas
 * anteriores (arredondado para cima; empates no corte também ganham o selo).
 * Assunto sem nenhuma questão de prova anterior nunca ganha o selo.
 */
export const MOST_ASKED_SHARE = 0.25;
