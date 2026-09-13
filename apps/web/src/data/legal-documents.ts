export type LegalSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export type LegalDocumentContent = {
  type: "TERMS_USER" | "TERMS_PARTNER" | "PRIVACY_POLICY";
  version: string;
  title: string;
  effectiveDate: string;
  summary: string;
  sections: LegalSection[];
};

export const termsUser: LegalDocumentContent = {
  type: "TERMS_USER",
  version: "1.0",
  title: "Termos de Uso do APROVA",
  effectiveDate: "13/09/2026",
  summary: "Regras aplicáveis ao aluno e demais usuários da plataforma APROVA.",
  sections: [
    {
      title: "1. Objeto do serviço",
      paragraphs: [
        "O APROVA é uma plataforma digital de preparação para concursos públicos. O serviço organiza o estudo por módulo, curso, disciplina, tópico, aula, questões, simulados e acompanhamento de progresso, conforme os recursos disponíveis para cada produto.",
        "A proposta do produto é oferecer uma trilha de estudos 100% digital, baseada no edital do cargo, com aulas pragmáticas em texto e questões relacionadas aos temas mais recorrentes em provas. O conteúdo é acessado diretamente pela plataforma, sem videoaulas e sem necessidade de downloads para a experiência regular de estudo.",
      ],
    },
    {
      title: "2. Conteúdo, edital e atualizações",
      items: [
        "O conteúdo é organizado com base no edital e nas referências utilizadas pelo APROVA para o curso contratado.",
        "Quando houver retificação, alteração do cronograma ou divergência, prevalecem sempre o edital, as retificações, os comunicados da banca e os atos oficiais do órgão responsável pelo concurso.",
        "O APROVA pode corrigir, complementar, reorganizar ou atualizar aulas, questões e referências para melhorar a qualidade do material ou acompanhar alterações oficiais.",
        "Questões podem ser identificadas como oficiais, de referência ou inéditas conforme os metadados disponíveis no banco de questões.",
      ],
    },
    {
      title: "3. Conta e acesso",
      items: [
        "A conta é pessoal e individual. O usuário é responsável por manter suas credenciais em segurança.",
        "Não é permitido compartilhar, ceder, revender ou disponibilizar o acesso da conta a terceiros.",
        "Somente módulos e cursos efetivamente liberados para a conta ficam disponíveis ao usuário.",
        "O acesso ao preparatório permanece disponível até 31 de dezembro do ano correspondente ao concurso vinculado ao produto. Para os preparatórios do Concurso de Trindade/PE 2026, o acesso vai até 31/12/2026.",
      ],
    },
    {
      title: "4. Funcionalidades de estudo",
      items: [
        "Aulas em texto organizadas por disciplina e tópico.",
        "Questões relacionadas às aulas, correção e explicação da resposta quando disponíveis.",
        "Registro de aulas concluídas, questões respondidas, acertos, erros e progresso por matéria e módulo.",
        "Metas de estudo, contagem regressiva para a prova e indicadores de desempenho quando o curso possuir os dados necessários.",
        "Simulados configuráveis, incluindo modos completo, por matéria e revisão de erros, conforme disponibilidade no curso.",
      ],
    },
    {
      title: "5. Preço, cupom e pagamento",
      paragraphs: [
        "O preço válido é o informado na oferta apresentada ao comprador no momento da contratação. No material comercial atual do Programa de Parceiros, o valor padrão informado é de R$ 150,00, sujeito às condições vigentes do APROVA.",
        "Quando autorizado pelo APROVA, o cupom pessoal de parceiro concede 10% de desconto. O uso do cupom está sujeito às condições da oferta e não autoriza descontos adicionais não divulgados pelo APROVA.",
        "No fluxo atual, o pagamento pode ser realizado via PIX utilizando exclusivamente os dados oficiais do APROVA apresentados no momento da compra. Após o pagamento, o cliente deve enviar o comprovante pelos canais informados para atendimento e liberação do acesso.",
        "Se o pagamento por cartão for disponibilizado futuramente, ele poderá ser processado por intermediador financeiro externo em ambiente seguro. O APROVA não deve solicitar nem armazenar diretamente número completo do cartão, código de segurança ou outros dados sensíveis que devam permanecer sob responsabilidade do processador de pagamento.",
      ],
    },
    {
      title: "6. Preparatório sob encomenda",
      paragraphs: [
        "Quando o cargo ainda não estiver disponível no catálogo, o preparatório poderá ser oferecido sob encomenda. O prazo informado é de até 48 horas e começa a contar a partir do envio do comprovante de pagamento pelo cliente.",
        "O parceiro ou atendimento não deve apresentar como pronta entrega um curso que ainda esteja em produção.",
      ],
    },
    {
      title: "7. Resultados e responsabilidade de estudo",
      paragraphs: [
        "O APROVA fornece material e ferramentas de preparação. Não existe garantia de aprovação, classificação, convocação ou nomeação em concurso público.",
        "O desempenho depende, entre outros fatores, da dedicação do candidato, do conteúdo efetivamente cobrado, da concorrência, das regras da seleção e do desempenho individual na prova.",
      ],
    },
    {
      title: "8. Propriedade intelectual",
      items: [
        "A estrutura da plataforma, aulas, textos, materiais autorais, organização didática, identidade visual e demais conteúdos protegidos pertencem aos respectivos titulares.",
        "O acesso adquirido é para estudo pessoal e não transfere direitos de reprodução, redistribuição, publicação, revenda ou exploração comercial do conteúdo.",
        "Referências e questões de terceiros permanecem sujeitas aos direitos e condições de suas fontes originais.",
      ],
    },
    {
      title: "9. Disponibilidade e suporte",
      paragraphs: [
        "O APROVA busca manter a plataforma disponível, mas manutenções, falhas de conexão, indisponibilidades de fornecedores ou eventos fora do controle razoável podem interromper temporariamente o acesso.",
        "Problemas de acesso, pagamento, liberação de curso ou funcionamento devem ser encaminhados pelos canais oficiais de suporte divulgados pela plataforma.",
      ],
    },
    {
      title: "10. Cancelamento, arrependimento e reembolso",
      paragraphs: [
        "Solicitações de cancelamento, arrependimento ou reembolso serão analisadas conforme a legislação aplicável e as condições comerciais informadas na contratação. Nenhuma disposição destes Termos reduz direitos obrigatórios do consumidor previstos em lei.",
      ],
    },
    {
      title: "11. Privacidade",
      paragraphs: [
        "O tratamento de dados pessoais é descrito na Política de Privacidade do APROVA, que deve ser lida em conjunto com estes Termos.",
      ],
    },
    {
      title: "12. Alterações dos Termos",
      paragraphs: [
        "Estes Termos são versionados. Alterações relevantes podem exigir novo aceite do usuário. O sistema registra a versão aceita e a data do aceite.",
      ],
    },
  ],
};

export const termsPartner: LegalDocumentContent = {
  type: "TERMS_PARTNER",
  version: "1.0",
  title: "Termos do Programa de Parceiros APROVA",
  effectiveDate: "13/09/2026",
  summary: "Regras comerciais e de conduta aplicáveis ao Parceiro APROVA.",
  sections: [
    {
      title: "1. Natureza da parceria",
      paragraphs: [
        "O Programa de Parceiros permite que pessoas autorizadas divulguem os preparatórios do APROVA e encaminhem potenciais clientes conforme as condições exibidas no painel do parceiro.",
        "A participação no programa, por si só, não cria vínculo empregatício, sociedade, representação exclusiva, mandato ou autorização para assumir obrigações em nome do APROVA.",
      ],
    },
    {
      title: "2. Informações permitidas na divulgação",
      items: [
        "Usar o catálogo, o guia do edital, o FAQ e os materiais oficiais disponibilizados no painel.",
        "Conferir a situação do preparatório antes de informar pronta entrega.",
        "Não inventar benefícios, bônus, preços, descontos, garantias ou condições não autorizadas.",
        "Não prometer aprovação, classificação, convocação ou nomeação.",
        "Ao falar sobre o concurso, orientar o interessado a conferir também edital, retificações e comunicados oficiais.",
      ],
    },
    {
      title: "3. Preço, cupom e pagamento",
      paragraphs: [
        "O preço deve ser o valor comercial vigente exibido ou informado oficialmente pelo APROVA. No material atual, o valor padrão informado é R$ 150,00.",
        "O cupom pessoal do parceiro concede 10% de desconto quando autorizado para a oferta. O parceiro não pode modificar o percentual nem criar desconto adicional por conta própria.",
        "Enquanto o fluxo atual de pagamento estiver em vigor, o parceiro deve encaminhar exclusivamente os dados PIX oficiais do APROVA exibidos em sua área. A chave PIX opcional cadastrada no perfil do parceiro não deve ser usada para receber pagamentos de clientes do APROVA.",
        "Pagamento por cartão somente pode ser oferecido após ativação oficial do checkout pelo APROVA. O parceiro não deve improvisar links, maquininhas, contas de terceiros ou outros meios de pagamento em nome do APROVA sem autorização expressa.",
      ],
    },
    {
      title: "4. Pronta entrega, prazo de acesso e cursos sob encomenda",
      items: [
        "Curso exibido no catálogo como disponível pode ser apresentado como pronta entrega.",
        "Cargo que ainda não estiver disponível deve ser apresentado como sob encomenda.",
        "O acesso do cliente ao preparatório permanece disponível até 31 de dezembro do ano correspondente ao concurso vinculado ao produto.",
        "Para preparatórios sob encomenda, o prazo é de até 48 horas e começa a contar a partir do envio do comprovante de pagamento pelo cliente.",
        "O parceiro não deve antecipar, reduzir ou substituir esse prazo sem autorização expressa do APROVA.",
      ],
    },
    {
      title: "5. Indicações",
      paragraphs: [
        "As indicações podem aparecer como PENDENTE ou DEFERIDO no painel. Uma indicação somente deve ser considerada confirmada para fins internos do programa quando constar como DEFERIDO.",
        "A existência de uma indicação ou de um status DEFERIDO não cria, por si só, direito automático a comissão, prêmio ou pagamento. Eventual remuneração depende de condição comercial específica e expressamente informada pelo APROVA.",
      ],
    },
    {
      title: "6. Uso da marca e dos materiais",
      items: [
        "A marca APROVA e seus materiais devem ser utilizados apenas para a divulgação autorizada do programa.",
        "O parceiro não pode alterar materiais de forma que gere informação enganosa ou aparência de condição comercial não autorizada.",
        "O parceiro não adquire propriedade sobre a marca, plataforma, conteúdo didático ou banco de questões.",
      ],
    },
    {
      title: "7. Dados de potenciais clientes",
      paragraphs: [
        "Dados recebidos durante a indicação devem ser usados somente para a finalidade de atendimento e encaminhamento relacionados ao APROVA. O parceiro deve evitar coleta excessiva, divulgação indevida ou armazenamento desnecessário de informações pessoais.",
      ],
    },
    {
      title: "8. Condutas vedadas",
      items: [
        "Fazer publicidade enganosa ou omitir condição relevante da oferta.",
        "Cobrar valor diferente do autorizado em nome do APROVA.",
        "Compartilhar credenciais, dados de clientes ou informações internas do programa sem necessidade.",
        "Usar o nome do APROVA para oferecer produto ou serviço não autorizado.",
        "Apresentar conteúdo não disponível como se estivesse pronto para acesso imediato.",
      ],
    },
    {
      title: "9. Suspensão ou encerramento",
      paragraphs: [
        "O APROVA pode suspender ou encerrar o acesso ao Programa de Parceiros em caso de descumprimento destas regras, uso indevido da marca, fraude, divulgação enganosa, risco ao consumidor ou outra violação relevante.",
      ],
    },
    {
      title: "10. Versão e novo aceite",
      paragraphs: [
        "Estes Termos são versionados. Alterações relevantes podem exigir novo aceite antes da continuidade no painel de parceiro. O sistema registra a versão e a data do aceite.",
      ],
    },
  ],
};

export const privacyPolicy: LegalDocumentContent = {
  type: "PRIVACY_POLICY",
  version: "1.0",
  title: "Política de Privacidade do APROVA",
  effectiveDate: "13/09/2026",
  summary: "Como o APROVA trata dados pessoais relacionados ao uso da plataforma.",
  sections: [
    {
      title: "1. Escopo",
      paragraphs: [
        "Esta Política se aplica aos dados pessoais tratados durante cadastro, autenticação, acesso aos cursos, uso das funcionalidades de estudo, participação no Programa de Parceiros, suporte e administração da plataforma.",
      ],
    },
    {
      title: "2. Dados que podem ser tratados",
      items: [
        "Dados de conta, como nome, e-mail, identificador de autenticação e informações de perfil.",
        "Dados de acesso e segurança, como registros técnicos, endereço IP e agente do navegador quando necessários para segurança, auditoria ou registro de aceite.",
        "Dados de estudo, como aulas concluídas, respostas, acertos, erros, simulados, progresso e tempo de estudo.",
        "Dados comerciais e de parceiro, como telefone, chave PIX quando cadastrada, cupom, indicações e respectivos status.",
        "Dados enviados ao suporte ou em comprovantes necessários para atendimento e liberação de produtos sob encomenda.",
        "Quando houver checkout por terceiro, identificadores de cobrança, status, valor, método de pagamento e referências de transação podem ser tratados pelo APROVA para conciliação e liberação do produto; dados sensíveis do cartão devem permanecer sob responsabilidade do processador de pagamento.",
      ],
    },
    {
      title: "3. Finalidades",
      items: [
        "Autenticar o usuário e proteger a conta.",
        "Liberar os produtos contratados e manter o progresso individual.",
        "Corrigir questões, gerar indicadores e personalizar a experiência de estudo.",
        "Atender solicitações de suporte e questões comerciais.",
        "Administrar o Programa de Parceiros, cupons e indicações.",
        "Registrar aceites de documentos legais e manter trilha de auditoria.",
        "Conciliar pagamentos e confirmar a liberação de produtos quando houver integração financeira.",
        "Cumprir obrigações legais, prevenir fraude e proteger direitos do APROVA e dos usuários.",
      ],
    },
    {
      title: "4. Fornecedores e compartilhamento necessário",
      paragraphs: [
        "O APROVA pode utilizar fornecedores de infraestrutura, autenticação, hospedagem, banco de dados, processamento de pagamentos e outros serviços necessários ao funcionamento da plataforma. O compartilhamento deve se limitar ao necessário para a prestação do serviço, segurança, suporte ou cumprimento de obrigação legal.",
        "Dados pessoais não devem ser vendidos a terceiros como produto comercial.",
      ],
    },
    {
      title: "5. Segurança e retenção",
      paragraphs: [
        "São adotadas medidas técnicas e organizacionais compatíveis com a natureza da plataforma para reduzir riscos de acesso não autorizado, perda, alteração ou divulgação indevida.",
        "Os dados são mantidos pelo período necessário às finalidades do serviço, obrigações legais, segurança, exercício de direitos e histórico legítimo da relação com o usuário.",
      ],
    },
    {
      title: "6. Direitos do titular",
      paragraphs: [
        "O titular pode solicitar informações ou exercer os direitos previstos na legislação aplicável por meio do canal oficial de privacidade/suporte que será divulgado pela plataforma.",
      ],
    },
    {
      title: "7. Comunicações promocionais",
      paragraphs: [
        "Consentimentos opcionais para publicidade, mensagens promocionais ou contato de marketing não devem ser confundidos com o aceite obrigatório destes documentos. Quando aplicável, devem possuir mecanismo próprio de escolha e cancelamento.",
      ],
    },
    {
      title: "8. Alterações",
      paragraphs: [
        "Esta Política é versionada e pode ser atualizada. Mudanças relevantes podem exigir nova ciência ou aceite conforme a natureza da alteração.",
      ],
    },
  ],
};

export const legalDocuments = {
  TERMS_USER: termsUser,
  TERMS_PARTNER: termsPartner,
  PRIVACY_POLICY: privacyPolicy,
} as const;
