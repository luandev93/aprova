import Link from "next/link";

import { PublicGuideShell } from "@/components/public-guide-shell";

const sections = [
  {
    id: "pagina-inicial",
    title: "Página Inicial",
    text: "É o painel principal. Mostra os módulos liberados, o progresso do curso selecionado, o Quiz de Português, estatísticas de estudo e o ritmo necessário até a prova.",
  },
  {
    id: "cursos",
    title: "Cursos",
    text: "Reúne os cursos disponíveis para a conta. Cada curso é associado a um módulo ou cargo e organiza o conteúdo conforme o concurso correspondente.",
  },
  {
    id: "materias",
    title: "Matérias",
    text: "Mostra as disciplinas do curso. Dentro delas ficam as aulas, tópicos e questões relacionados ao conteúdo que precisa ser estudado.",
  },
  {
    id: "aulas",
    title: "Aulas",
    text: "Cada aula apresenta o conteúdo do tópico e serve como ponto de estudo antes ou durante a prática com questões. A conclusão alimenta o progresso do aluno.",
  },
  {
    id: "questoes",
    title: "Questões",
    text: "A prática registra respostas, acertos e erros. O objetivo é usar o resultado para indicar quais assuntos precisam de revisão, sem misturar o desempenho de cursos diferentes.",
  },
  {
    id: "quiz",
    title: "Quiz rápido de Português",
    text: "Funciona em Certo/Errado, sem limite diário. Depois de responder, o aluno recebe o gabarito e a explicação e pode voltar às questões já respondidas para revisar.",
  },
  {
    id: "simulados",
    title: "Simulados",
    text: "Área para sessões de prova com várias questões. O resultado permite medir desempenho de forma mais ampla do que uma única aula ou tópico.",
  },
  {
    id: "progresso",
    title: "Progresso",
    text: "O sistema consolida aulas concluídas, questões respondidas, acertos, erros e percentual de aproveitamento. O progresso é calculado separadamente por módulo quando necessário.",
  },
  {
    id: "meta-diaria",
    title: "Meta diária e contagem para a prova",
    text: "O painel considera o que ainda falta concluir e os dias restantes até a prova para calcular um ritmo diário de aulas e questões.",
  },
  {
    id: "perfil",
    title: "Meu Perfil",
    text: "Área para informações do aluno, avatar e preferências pessoais. Mudanças de avatar também aparecem no menu lateral.",
  },
  {
    id: "som",
    title: "Som",
    text: "O controle de som fica disponível ao aluno e a preferência permanece salva. Recursos sonoros opcionais não são necessários para navegar ou estudar.",
  },
  {
    id: "suporte",
    title: "Suporte",
    text: "Na tela de login existe um canal rápido de suporte por mensagem. Quando o envio por e-mail estiver habilitado em produção, a resposta poderá usar o endereço informado pelo usuário como contato.",
  },
];

const guidance: Record<string, string[]> = {
  "pagina-inicial": ["Ir para o estudo abre o módulo selecionado.", "Quando há mais de um módulo, escolha qual progresso deseja consultar.", "Aulas mostra as concluídas; Aproveitamento compara os acertos com as questões respondidas.", "Tentar novamente repete a consulta quando o carregamento falha."],
  cursos: ["Selecione o card do preparatório para abrir a sala de estudo.", "O nome identifica o curso; a descrição resume sua proposta."],
  materias: ["Escolha o módulo antes de comparar matérias.", "A barra mostra a proporção de aulas concluídas.", "Acertos e erros indicam os resultados das questões respondidas."],
  aulas: ["Abra uma aula para ler a teoria e acessar suas questões.", "Concluir aula registra a conclusão; desmarcar altera esse registro.", "Filtros de questões respondidas ajudam a escolher entre avançar e revisar."],
  questoes: ["Leia o enunciado e selecione uma alternativa.", "Após responder, confira o gabarito e a explicação.", "Use a navegação para revisar; redefinir respostas exige confirmação e apaga os registros abrangidos pela ação."],
  quiz: ["Escolha Certo ou Errado para registrar a resposta.", "Leia a explicação antes de avançar.", "As setas permitem revisar itens respondidos; responda o atual para liberar outro."],
  simulados: ["Modo define o treino: completo, por matéria ou com questões erradas.", "Curso e Matéria delimitam o conteúdo; Dificuldade filtra os itens.", "Quantidade e Duração configuram o tamanho e o tempo do treino.", "Simulados anteriores permite retomar ou consultar sessões já criadas."],
  progresso: ["Progresso por matéria acompanha aulas concluídas.", "Questões respondidas, acertos e erros são medidas diferentes da conclusão das aulas.", "Ao trocar o módulo, aguarde o carregamento dos dados antes de comparar resultados."],
  "meta-diaria": ["O ritmo considera conteúdo restante e dias até a prova.", "É uma orientação de distribuição do estudo, e não um bloqueio de navegação.", "Se a data não estiver informada, não interprete a contagem como prazo oficial."],
  perfil: ["Foto de perfil permite trocar sua imagem ou escolher um avatar.", "Tema alterna a aparência da plataforma.", "Senha reúne os campos para atualizar sua senha.", "Dados de estudo contém ações de redefinição: confira o alcance antes de confirmar."],
  som: ["Use o controle de som para ativar ou desativar os efeitos.", "O navegador pode exigir uma interação antes de reproduzir áudio.", "Você pode estudar normalmente com o som desligado."],
  suporte: ["Na tela de login, abra a área de suporte.", "Informe seu contato e descreva a tela, a ação e o problema encontrado.", "Não envie senha nem dados de cartão na mensagem."],
};

export default function AjudaPage() {
  return (
    <PublicGuideShell
      eyebrow="Central de ajuda"
      title="Entenda cada parte do APROVADO."
      description="Consulte o que cada área faz, como usar seus controles e como continuar quando surgir uma dúvida."
    >
      <nav className="guide-index" aria-label="Índice do tutorial"><strong>Encontre uma área</strong><div><Link href="/ajuda/instalacao">Instalar no celular ou computador</Link>{sections.map((item) => <a href={`#${item.id}`} key={item.id}>{item.title}</a>)}</div></nav>
      <section className="public-guide__section" aria-labelledby="help-install-title"><div className="public-guide__card"><h2 id="help-install-title">Instale O APROVADO para abrir com um toque.</h2><p>Veja o passo a passo para Android, iPhone e computador, além das orientações para alternar dispositivos com uma sessão ativa por vez.</p><div className="public-guide__actions"><Link href="/ajuda/instalacao" className="public-guide__button primary">Abrir tutorial de instalação</Link></div></div></section>

      <section className="public-guide__section">
        <h2 className="public-guide__section-title">Como usar a plataforma.</h2>
        <p className="public-guide__section-copy">O fluxo recomendado é simples: escolha o módulo, entre no curso, avance pelas matérias e aulas, pratique questões e acompanhe seu desempenho no painel inicial.</p>
        <div className="public-guide__grid">
          {sections.map((item) => (
            <article className="public-guide__card guide-topic" id={item.id} key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <ul>{guidance[item.id].map((text) => <li key={text}>{text}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <p className="guide-updated">Guia atualizado em 6 de outubro de 2026. As capturas ilustradas das telas ainda estão em preparação.</p>
      <section className="public-guide__section">
        <h2 className="public-guide__section-title">Dúvidas frequentes.</h2>
        <div className="public-guide__grid two">
          <article className="public-guide__card">
            <h3>Não vejo um curso ou módulo.</h3>
            <p>Os conteúdos exibidos dependem dos acessos liberados para sua conta. Se esperava ver outro curso, use o canal de suporte.</p>
          </article>
          <article className="public-guide__card">
            <h3>Meu progresso mistura cargos?</h3>
            <p>Quando há mais de um módulo, o painel permite selecionar o contexto de progresso para evitar misturar desempenhos de concursos diferentes.</p>
          </article>
          <article className="public-guide__card">
            <h3>Posso revisar questões antigas do quiz?</h3>
            <p>Sim. Depois de responder, as setas permitem consultar respostas anteriores. Uma nova questão só é liberada após responder a atual.</p>
          </article>
          <article className="public-guide__card">
            <h3>A meta diária é fixa?</h3>
            <p>Não. Ela acompanha o conteúdo restante e os dias até a prova, por isso pode mudar conforme o aluno avança.</p>
          </article>
        </div>
        <div className="public-guide__actions">
          <Link href="/demonstracao" className="public-guide__button primary">Ver demonstração</Link>
          <Link href="/login" className="public-guide__button">Ir para o login</Link>
        </div>
      </section>
    </PublicGuideShell>
  );
}

