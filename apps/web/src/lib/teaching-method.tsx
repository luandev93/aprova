import { learningPaths, MOST_ASKED_SHARE, type LearningPath } from "@/data/trilha-aprendizado";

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
 * Assunto concluído = todas as questões respondidas (automático, sem botão).
 * Assunto sem questões usa a marcação salva no servidor.
 */
export function isTopicDone(lesson: { completed: boolean; questions: AnsweredQuestion[] }): boolean {
  return lesson.questions.length > 0 ? lesson.questions.every((q) => q.answer) : lesson.completed;
}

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

type BranchWithSources = { title: string; questions: { source?: { type: string } | null }[] };

/** Título sem "Aula 01 —", sem acento, em minúsculas e com espaços simples. */
export function normalizeTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^\s*aula\s*\d+\s*[—–-]\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function findLearningPath(subjectTitle: string): LearningPath | undefined {
  const subject = normalizeTitle(subjectTitle);
  return learningPaths.find((path) => path.match.some((term) => subject.includes(normalizeTitle(term))));
}

/** Posição do assunto na trilha (o trecho mais longo que casa vence) ou -1. */
function trailIndex(path: LearningPath | undefined, lessonTitle: string): number {
  if (!path) return -1;
  const title = normalizeTitle(lessonTitle);
  let best = -1;
  let bestLength = 0;
  path.topics.forEach((topic, index) => {
    const key = normalizeTitle(topic);
    if (title.startsWith(key) && key.length > bestLength) {
      best = index;
      bestLength = key.length;
    }
  });
  return best;
}

const officialCount = (lesson: BranchWithSources) => lesson.questions.filter((q) => q.source?.type.startsWith("OFICIAL")).length;

/** Posições dos assuntos com selo "Mais cobrado"; ver MOST_ASKED_SHARE. */
export function mostAskedIndexes<T extends BranchWithSources>(lessons: T[]): Set<number> {
  const counts = lessons.map(officialCount);
  const ranked = counts.filter((count) => count > 0).sort((a, b) => b - a);
  if (ranked.length === 0) return new Set();
  const slots = Math.ceil(lessons.length * MOST_ASKED_SHARE);
  const cutoff = ranked[Math.min(slots, ranked.length) - 1];
  return new Set(counts.flatMap((count, index) => (count > 0 && count >= cutoff ? [index] : [])));
}

/**
 * Trilha + selo: assuntos na ordem de aprendizado da matéria (do básico ao
 * avançado) e selo "Mais cobrado" nos que mais caem. Assuntos fora da trilha
 * vêm depois, na ordem do edital. A escolha continua livre.
 */
export function withLearningPath<T extends BranchWithSources>(subjectTitle: string, lessons: T[]): (T & { most_asked: boolean })[] {
  const path = findLearningPath(subjectTitle);
  const mostAsked = mostAskedIndexes(lessons);
  return lessons
    .map((lesson, index) => {
      const trail = trailIndex(path, lesson.title);
      return { lesson: { ...lesson, most_asked: mostAsked.has(index) }, index, trail: trail < 0 ? Number.MAX_SAFE_INTEGER : trail };
    })
    .sort((a, b) => a.trail - b.trail || a.index - b.index)
    .map(({ lesson }) => lesson);
}

/** Selo exibido ao lado do título do assunto. */
export function MostAskedBadge({ inline = false }: { inline?: boolean }) {
  return (
    <span
      title="Entre os assuntos com mais questões de provas anteriores nesta matéria"
      style={{
        display: inline ? "inline-flex" : "flex",
        width: "fit-content",
        alignItems: "center",
        gap: 4,
        margin: inline ? "0 0 0 8px" : "4px 0 2px",
        padding: "2px 8px",
        borderRadius: 999,
        border: "1px solid color-mix(in srgb, var(--primary) 35%, transparent)",
        background: "var(--primary-soft)",
        color: "var(--primary)",
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: ".02em",
        verticalAlign: "middle",
        whiteSpace: "nowrap",
      }}
    >
      Mais cobrado
    </span>
  );
}
