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
  const STRUCTURAL = /^(#{1,6}\s|>|[-*+]\s|\d+[.)]\s|\||```|\[\[questao:)/;
  const CONNECTOR = /(?:^|\s)(de|do|da|dos|das|em|no|na|nos|nas|com|para|por|pelo|pela)\s*$/i;
  const STARTS_CONNECTOR = /^(de|do|da|dos|das|em|no|na|nos|nas|com|para|por|pelo|pela)\b/i;
  // Alternativas e rótulos são blocos de propósito; não devem ser engolidos por uma frase anterior.
  const SEPARATE_BLOCK = /^(\(?[a-eA-E]\)|[a-eA-E][.)]|[IVX]+[.)]|[0-9]+[.)]|Comentários?:|Gabarito:|Resposta:|Questão\b)/i;
  const LABEL = (block: string) => short(block) && /:$/.test(block.trim());
  const plain = (block: string) => block.trim() && !STRUCTURAL.test(block.trim());
  const short = (block: string) => plain(block) && block.trim().split(/\s+/).length <= 3;
  let blocks = content.split(/\n\s*\n/);

  // Diagramas e quadros achatados em parágrafos: "Contabilidade de" + "Custos",
  // "Contabilidade" + "de Custos", "Informações para" + "decisão". Junta quando um dos lados
  // traz a preposição e o trecho é curto; não junta com parágrafo longo.
  const merged: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    let block = blocks[i];
    while (
      i + 1 < blocks.length &&
      plain(block) &&
      plain(blocks[i + 1]) &&
      !SEPARATE_BLOCK.test(blocks[i + 1].trim()) &&
      (CONNECTOR.test(block.trim()) || (short(block) && STARTS_CONNECTOR.test(blocks[i + 1].trim())) || LABEL(block))
    ) {
      block = `${block.trim()} ${blocks[i + 1].trim()}`;
      i++;
    }
    merged.push(block);
  }
  blocks = merged;

  const isPlainSingle = (block: string) => plain(block) && !/\s/.test(block.trim());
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
  const footer = [discipline, tag, title].filter(Boolean).join(" · ").replace(/\s+/g, " ").trim();
  return (
    <article className="print-root" lang="pt-BR" aria-hidden="true">
      <style>{`@media print{@page{@bottom-center{content:${JSON.stringify(footer)} "  ·  Página " counter(page) " de " counter(pages);font-family:Georgia,"Times New Roman",serif;font-size:6.5pt;color:#000;width:100%;text-align:right}}}`}</style>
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
