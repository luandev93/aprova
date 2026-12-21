export type TeachingMethod = "AULA_PRIMEIRO" | "QUESTOES_PRIMEIRO";

/**
 * Método APROVADO (padrão do relançamento): disciplina → assunto (ramo da
 * disciplina, como nos editais) → banco de questões. Sem texto de aula antes das
 * questões; ao escolher a alternativa e responder, o gabarito e o comentário
 * em formato de aula aparecem embaixo.
 */
export const isQuestionsFirst = (method: string | null | undefined) => method === "QUESTOES_PRIMEIRO";

type AnsweredQuestion = { answer?: { correct: boolean } | null };

/**
 * Progresso do assunto, calculado das respostas já salvas do aluno (as
 * mesmas que o servidor guarda por questão): respondidas e acertos.
 */
export function BranchProgress({ questions }: { questions: AnsweredQuestion[] }) {
  const total = questions.length;
  if (total === 0) return null;
  const answered = questions.filter((q) => q.answer).length;
  const correct = questions.filter((q) => q.answer?.correct).length;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return (
    <span className="stat-help" style={{ display: "block", marginTop: 2, fontSize: 12 }}>
      Respondidas {answered}/{total}
      {answered > 0 ? ` · Acertos ${correct} (${accuracy}%)` : ""}
    </span>
  );
}

type BranchWithSources = { questions: { source?: { type: string } | null }[] };

/** Assuntos mais cobrados em prova primeiro (mais questões de provas anteriores); empate mantém a ordem do edital. */
export function mostAskedFirst<T extends BranchWithSources>(lessons: T[]): T[] {
  const asked = (lesson: T) => lesson.questions.filter((q) => q.source?.type.startsWith("OFICIAL")).length;
  return lessons
    .map((lesson, index) => ({ lesson, index, count: asked(lesson) }))
    .sort((a, b) => b.count - a.count || a.index - b.index)
    .map(({ lesson }) => lesson);
}
