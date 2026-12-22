import Link from "next/link";

import { StudyDemo } from "@/components/study-demo";
import { PublicGuideShell } from "@/components/public-guide-shell";

const flow = [
  ["1", "Escolha o cargo", "O aluno entra no módulo liberado para sua conta e acessa o curso correspondente ao concurso."],
  ["2", "Estude por matéria", "Cada curso é dividido em matérias e aulas para manter o edital organizado em uma sequência clara."],
  ["3", "Resolva questões", "A prática acompanha o conteúdo e fornece feedback para transformar erro em revisão."],
  ["4", "Faça simulados", "Os simulados reúnem questões em condições próximas da prova e ajudam a medir desempenho."],
  ["5", "Acompanhe o progresso", "O painel mostra aulas concluídas, questões respondidas, aproveitamento e ritmo necessário até a prova."],
];

export default function DemonstracaoPage() {
  return (
    <PublicGuideShell
      foxVariant="running"
      eyebrow="Demonstração pública"
      title="Veja como O APROVADO organiza sua preparação."
      description="Esta página mostra o fluxo da plataforma sem exigir login e sem usar dados reais de alunos. É uma demonstração visual da experiência de estudo."
    >
      <StudyDemo />
      <section className="public-guide__section">
        <h2 className="public-guide__section-title">Do edital ao acompanhamento diário.</h2>
        <p className="public-guide__section-copy">O APROVADO transforma o conteúdo do concurso em uma jornada simples: escolher o cargo, estudar as aulas, praticar, revisar e acompanhar o progresso.</p>
        <div className="public-guide__grid two">
          {flow.map(([index, title, text]) => (
            <article className="public-guide__card public-guide__step" key={index}>
              <div className="public-guide__step-index">{index}</div>
              <div><strong>{title}</strong><span>{text}</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="public-guide__section">
        <h2 className="public-guide__section-title">O que aparece no painel do aluno.</h2>
        <p className="public-guide__section-copy">A demonstração abaixo reproduz os principais blocos da experiência, sem conexão com conta, banco de dados ou progresso verdadeiro.</p>
        <div className="public-guide__grid">
          <article className="public-guide__card">
            <h3>Módulos disponíveis</h3>
            <p>Cards por cargo ou concurso. Ao entrar em um módulo, o aluno encontra o curso, suas matérias e o conteúdo já liberado.</p>
          </article>
          <article className="public-guide__card">
            <h3>Quiz rápido de Português</h3>
            <p>Itens Certo/Errado com feedback imediato, explicação e navegação para revisar respostas anteriores.</p>
          </article>
          <article className="public-guide__card">
            <h3>Progresso por matéria</h3>
            <p>O painel reúne aulas pendentes, questões respondidas, acertos e erros para indicar onde o aluno precisa insistir.</p>
          </article>
          <article className="public-guide__card">
            <h3>Ritmo até a prova</h3>
            <p>Com base no que ainda falta estudar e na data da prova, o sistema calcula um ritmo diário de aulas e questões.</p>
          </article>
          <article className="public-guide__card">
            <h3>Simulados</h3>
            <p>Área dedicada à prática acumulada, com modos de correção e desempenho separado do fluxo normal de aulas.</p>
          </article>
          <article className="public-guide__card">
            <h3>Perfil e preferências</h3>
            <p>O aluno acompanha seus dados, avatar e preferências sem misturar isso com o conteúdo principal de estudo.</p>
          </article>
        </div>
        <div className="public-guide__actions">
          <Link href="/login" className="public-guide__button primary">Entrar na plataforma</Link>
          <Link href="/ajuda" className="public-guide__button">Ver central de ajuda</Link>
        </div>
        <div className="public-guide__note">A sessão interativa é ilustrativa e não salva respostas. Cursos, módulos e progresso exibidos para cada aluno dependem dos acessos liberados na conta.</div>
      </section>
    </PublicGuideShell>
  );
}

