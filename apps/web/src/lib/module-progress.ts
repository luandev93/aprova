import type { SubjectProgress } from "@/lib/student-api";

export function subjectWeights(subjects: SubjectProgress[]) {
  if (subjects.length === 0) return [];

  const explicitTotal = subjects.reduce((sum, subject) => sum + (subject.exam_weight_percent ?? 0), 0);
  const missing = subjects.filter((subject) => subject.exam_weight_percent == null).length;
  const fallback = missing > 0 ? Math.max(0, 100 - explicitTotal) / missing : 0;
  const raw = subjects.map((subject) => subject.exam_weight_percent ?? fallback);
  const total = raw.reduce((sum, value) => sum + value, 0);

  return total > 0
    ? raw.map((value) => (value / total) * 100)
    : subjects.map(() => 100 / subjects.length);
}

/** Método APROVADO: o módulo usa só questões (sem aula antes das questões). */
export function isQuestionsFirstModule(subjects: SubjectProgress[]) {
  return subjects.some((subject) => subject.teaching_method === "QUESTOES_PRIMEIRO");
}

/** Questões respondidas sobre o total da matéria (mesma conta do painel "Matérias"). */
export function subjectQuestionProgress(subject: SubjectProgress) {
  if (subject.total_questions <= 0) return 0;
  const answered = subject.answered_questions ?? (subject.correct_answers + subject.wrong_answers);
  return Math.min(100, Math.max(0, (Math.min(answered, subject.total_questions) / subject.total_questions) * 100));
}

/**
 * Progresso do módulo pelas questões respondidas: total respondido sobre o
 * total de questões, sem peso por matéria (curso de várias bancas, sem edital
 * único; decisão do LUAN em 22/12/2026).
 */
export function moduleQuestionProgress(subjects: SubjectProgress[]) {
  let answered = 0;
  let total = 0;
  for (const subject of subjects) {
    const done = subject.answered_questions ?? (subject.correct_answers + subject.wrong_answers);
    total += Math.max(0, subject.total_questions);
    answered += Math.min(Math.max(0, done), Math.max(0, subject.total_questions));
  }
  return total > 0 ? Math.min(100, Math.max(0, (answered / total) * 100)) : 0;
}

export function moduleLessonProgress(subjects: SubjectProgress[]) {
  if (subjects.length === 0) return 0;

  const weights = subjectWeights(subjects);
  const progress = subjects.map((subject) =>
    subject.total_lessons > 0
      ? Math.min(100, Math.max(0, (subject.completed_lessons / subject.total_lessons) * 100))
      : 0,
  );

  return Math.min(
    100,
    Math.max(0, progress.reduce((sum, value, index) => sum + value * weights[index] / 100, 0)),
  );
}

/**
 * Combined activity progress for one subject: completed lessons plus distinct
 * answered active questions over the sum of both mandatory activities. A
 * subject is never 100% while any of its questions remain unanswered.
 */
export function subjectActivityProgress(subject: SubjectProgress) {
  const total = subject.total_lessons + subject.total_questions;
  if (total <= 0) return 0;
  const answered = subject.answered_questions ?? (subject.correct_answers + subject.wrong_answers);
  const done = Math.min(subject.completed_lessons, subject.total_lessons) + Math.min(answered, subject.total_questions);
  return Math.min(100, Math.max(0, (done / total) * 100));
}

/** Aggregate activity progress for a module (not an average of percentages). */
export function moduleActivityProgress(subjects: SubjectProgress[]) {
  let done = 0;
  let total = 0;
  for (const subject of subjects) {
    const answered = subject.answered_questions ?? (subject.correct_answers + subject.wrong_answers);
    total += subject.total_lessons + subject.total_questions;
    done += Math.min(subject.completed_lessons, subject.total_lessons) + Math.min(answered, subject.total_questions);
  }
  return total > 0 ? Math.min(100, Math.max(0, (done / total) * 100)) : 0;
}

/** One decimal below 10% keeps small real progress visible; integers above. */
export function formatProgressPercent(value: number) {
  const clamped = Math.min(100, Math.max(0, value));
  // Progresso real, mas abaixo de 0,1%: não mostrar "0%" para quem já respondeu.
  if (clamped > 0 && clamped < 0.1) return "<0,1%";
  if (clamped > 0 && clamped < 10) {
    return `${(Math.round(clamped * 10) / 10).toLocaleString("pt-BR")}%`;
  }
  return `${Math.round(clamped)}%`;
}
