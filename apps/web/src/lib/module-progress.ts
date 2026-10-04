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
