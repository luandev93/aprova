import Link from "next/link";

import { PublicGuideShell } from "@/components/public-guide-shell";

const sections = [
  {
    title: "Página Inicial",
    text: "É o painel principal. Mostra os módulos liberados, o progresso do curso selecionado, o Quiz de Português, estatísticas de estudo e o ritmo necessário até a prova.",
  },
  {
    title: "Cursos",
    text: "Reúne os cursos disponíveis para a conta. Cada curso é associado a um módulo ou cargo e organiza o conteúdo conforme o concurso correspondente.",
  },
  {
    title: "Matérias",
    text: "Mostra as disciplinas do curso. Dentro delas ficam as aulas, tópicos e questões relacionados ao conteúdo que precisa ser estudado.",
  },
  {
    title: "Aulas",
    text: "Cada aula apresenta o conteúdo do tópico e serve como ponto de estudo antes ou durante a prática com questões. A conclusão alimenta o progresso do aluno.",
  },
  {
    title: "Questões",
    text: "A prática registra respostas, acertos e erros. O objetivo é usar o resultado para indicar quais assuntos precisam de revisão, sem misturar o desempenho de cursos diferentes.",
  },
  {
    title: "Quiz rápido de Português",
    text: "Funciona em Certo/Errado, sem limite diário. Depois de responder, o aluno recebe o gabarito e a explicação e pode voltar às questões já respondidas para revisar.",
  },
  {
    title: "Simulados",
    text: "Área para sessões de prova com várias questões. O resultado permite medir desempenho de forma mais ampla do que uma única aula ou tópico.",
  },
  {
    title: "Progresso",
    text: "O sistema consolida aulas concluídas, questões respondidas, acertos, erros e percentual de aproveitamento. O progresso é calculado separadamente por módulo quando necessário.",
  },
  {
    title: "Meta diária e contagem para a prova",
    text: "O painel considera o que ainda falta concluir e os dias restantes até a prova para calcular um ritmo diário de aulas e questões.",
  },
  {
    title: "Meu Perfil",
    text: "Área para informações do aluno, avatar e preferências pessoais. Mudanças de avatar também aparecem no menu lateral.",
  },
  {
    title: "Som",
    text: "O controle de som fica disponível ao aluno e a preferência permanece salva. Recursos sonoros opcionais não são necessários para navegar ou estudar.",
  },
  {
    title: "Suporte",
    text: "Na tela de login existe um canal rápido de suporte por mensagem. Quando o envio por e-mail estiver habilitado em produção, a resposta poderá usar o endereço informado pelo usuário como contato.",
  },
];

export default function AjudaPage() {
  return (
    <PublicGuideShell
      eyebrow="Central de ajuda"
      title="Entenda cada parte do APROVA."
      description="Um guia rápido para alunos e visitantes saberem para que serve cada área da plataforma e como elas se conectam durante a preparação."
    >
      <section className="public-guide__section">
        <h2 className="public-guide__section-title">Como usar a plataforma.</h2>
        <p className="public-guide__section-copy">O fluxo recomendado é simples: escolha o módulo, entre no curso, avance pelas matérias e aulas, pratique questões e acompanhe seu desempenho no painel inicial.</p>
        <div className="public-guide__grid">
          {sections.map((item) => (
            <article className="public-guide__card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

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
