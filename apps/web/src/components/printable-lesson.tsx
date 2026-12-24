"use client";

import { LessonMarkdown } from "@/components/lesson-markdown";
import { markerKeys } from "@/lib/question-markers";
import type { AnswerKeyItem, StudyQuestion } from "@/lib/student-api";

/** Estado do gabarito comentado: carregado, ou "indisponivel" quando a busca falhou. */
export type PrintAnswerKey = Map<string, AnswerKeyItem> | "indisponivel";

function isTrueFalse(question: StudyQuestion) {
  return question.options.length === 2 && question.options.every((option) => /^(certo|errado)$/i.test(option.body.trim()));
}

/** Junta, SÓ na impressão, parágrafos seguidos de uma palavra (exemplos de sílaba, listas) em uma
 * linha separada por "·"; títulos, marcadores, tabelas, listas e citações ficam como estão. */
export function compactPrintContent(content: string): string {
  const blocks = content.split(/\n\s*\n/);
  const isPlainSingle = (block: string) => {
    const s = block.trim();
    if (!s || /\s/.test(s)) return false;
    return !/^(#{1,6}\s|>|[-*+]\s|\d+[.)]\s|\||```|\[\[questao:)/.test(s);
  };
  const out: string[] = [];
  let run: string[] = [];
  const flush = () => {
    if (run.length > 1) out.push(run.join(" · "));
    else if (run.length === 1) out.push(run[0]);
    run = [];
  };
  for (const block of blocks) {
    if (isPlainSingle(block)) run.push(block.trim());
    else {
      flush();
      out.push(block);
    }
  }
  flush();
  return out.join("\n\n");
}

/** Questão para o papel: número, enunciado e alternativas. A resposta NÃO sai aqui: fica no gabarito do fim. */
function PrintQuestion({ question, number }: { question: StudyQuestion; number: number }) {
  return (
    <section className="pq">
      <p className="pq__tag">
        Questão {number}
        {question.source?.board ? ` · ${question.source.board}` : ""}
        {question.source?.year ? ` · ${question.source.year}` : ""}
      </p>
      <p className="pq__statement">{question.statement}</p>
      {isTrueFalse(question) ? (
        <p className="pq__ce">( &nbsp; ) Certo &nbsp;&nbsp;&nbsp; ( &nbsp; ) Errado</p>
      ) : (
        <ol className="pq__options" type="A">
          {question.options.map((option) => (
            <li key={option.id}>{option.body}</li>
          ))}
        </ol>
      )}
    </section>
  );
}

/**
 * A aula inteira, para impressão: título, TODAS as seções em sequência (o texto completo da aula), as
 * questões que estão no meio do texto (numeradas, sem resposta) e, no FIM, em página própria, o
 * "Gabarito comentado" de todas elas. Só existe no papel (na tela fica oculta) e só é montada quando o
 * aluno pede para imprimir, para não pesar a leitura normal.
 */
export function PrintableLesson({
  discipline,
  tag,
  title,
  content,
  questions,
  answerKey,
}: {
  discipline: string;
  tag?: string;
  title: string;
  content: string;
  questions: StudyQuestion[];
  answerKey: PrintAnswerKey | null;
}) {
  const byKey = new Map(questions.filter((q) => q.key).map((q) => [q.key as string, q]));
  // Numeração: ordem em que cada questão aparece no texto (a repetida mantém o número da primeira vez).
  const order: string[] = [];
  for (const key of markerKeys(content)) if (byKey.has(key) && !order.includes(key)) order.push(key);
  const numberOf = new Map(order.map((key, index) => [key, index + 1]));
  const today = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  return (
    <article className="print-root" lang="pt-BR" aria-hidden="true">
      <header className="print-head">
        <p className="print-head__eyebrow">
          {discipline}
          {tag ? ` · ${tag}` : ""}
        </p>
        <h1>{title}</h1>
        <p className="print-head__meta">O APROVADO · impresso em {today}</p>
      </header>
      <LessonMarkdown
        content={compactPrintContent(content)}
        renderQuestion={(key) => {
          const question = byKey.get(key);
          return question ? <PrintQuestion question={question} number={numberOf.get(key) ?? 0} /> : null;
        }}
      />
      {order.length > 0 && (
        <section className="print-key">
          <h2>Gabarito comentado</h2>
          <p className="print-key__note">Tente resolver as {order.length} questões antes de conferir esta página. Respostas e comentários na mesma ordem das questões.</p>
          {answerKey === "indisponivel" || answerKey === null ? (
            <p className="print-key__error">Não foi possível carregar o gabarito comentado agora. Abra a aula no site e responda às questões para ver cada comentário.</p>
          ) : (
            order.map((key) => {
              const question = byKey.get(key) as StudyQuestion;
              const item = answerKey.get(key);
              const correct = item ? question.options.find((option) => option.position === item.correct_option_position) : undefined;
              const label = !item || !correct ? "gabarito indisponível" : isTrueFalse(question) ? correct.body : `${String.fromCharCode(64 + correct.position)}) ${correct.body}`;
              return (
                <div key={key} className="print-key__item">
                  <p className="print-key__head">
                    Questão {numberOf.get(key)} — <strong>{label}</strong>
                  </p>
                  {item?.explanation.trim() && <LessonMarkdown content={item.explanation} />}
                </div>
              );
            })
          )}
        </section>
      )}
    </article>
  );
}
