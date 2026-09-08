/**
 * The four states a question can be in inside the carousel. Skipping is a
 * distinct, explicit action from getting a question wrong — PULAR ≠ ERRAR —
 * and a question the student never reached or never acted on stays
 * NAO_RESPONDIDA rather than being silently counted as anything else.
 */
export type AnswerState = "CORRETA" | "ERRADA" | "PULADA" | "NAO_RESPONDIDA";

export type QuestionOption = {
  id: string;
  body: string;
  position: number;
};

export type CarouselQuestion = {
  id: string;
  statement: string;
  options: QuestionOption[];
  /** Disciplina — always available (subject the question belongs to). */
  subject?: string;
  /**
   * Tópico — optional because the backend doesn't model topics yet
   * (questions only belong to a subject today, see docs/app-handoff.md).
   * Renders only when provided.
   */
  topic?: string;
  /** Dificuldade — optional for the same reason as `topic`. */
  difficulty?: string;
};

export type AnswerResult = {
  correct: boolean;
  correctOptionId: string;
  explanation: string;
};

export type QuestionOutcome = {
  state: AnswerState;
  selectedOptionId: string | null;
  result: AnswerResult | null;
};

export type CarouselOutcomes = Record<string, QuestionOutcome>;

export type QuestionCarouselProps = {
  questions: CarouselQuestion[];
  /**
   * Grades an answer. Correctness must always be resolved by the caller
   * (ultimately the API) — the carousel never decides on its own whether an
   * answer is right, since that domain decision can't depend on the
   * frontend alone.
   */
  onAnswer: (question: CarouselQuestion, optionId: string) => Promise<AnswerResult>;
  /** Called when the student explicitly finishes the round, from the last question. */
  onComplete?: (outcomes: CarouselOutcomes) => void;
};

export function initialOutcomes(questions: CarouselQuestion[]): CarouselOutcomes {
  const outcomes: CarouselOutcomes = {};
  for (const question of questions) {
    outcomes[question.id] = { state: "NAO_RESPONDIDA", selectedOptionId: null, result: null };
  }
  return outcomes;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export function optionLetter(index: number): string {
  return OPTION_LETTERS[index] ?? String(index + 1);
}
