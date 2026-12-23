"use client";

import { useState, type ReactNode } from "react";
import { QuestionCarousel } from "@/components/question-carousel";
import { submitStudyAnswer, type StudyAnswer, type StudyQuestion } from "@/lib/student-api";

/** Keeps this round stable while confirmed answers update the owning lesson. */
export function LessonQuestionCarousel({
  courseId,
  questions,
  hideAnswered,
  onAnswerSaved,
  summaryAction,
  title,
  confirmLabel,
  allAnsweredText = "Todas as questões desta aula já foram respondidas.",
}: {
  courseId: string;
  questions: StudyQuestion[];
  hideAnswered: boolean;
  onAnswerSaved: (questionId: string, answer: StudyAnswer) => void;
  summaryAction?: ReactNode;
  title?: string;
  confirmLabel?: string;
  allAnsweredText?: string;
}) {
  // The caller remounts on lesson/filter/reset changes. Newly answered items
  // stay in this round so their correction doesn't disappear after saving.
  const [roundIds] = useState(() =>
    questions.filter((q) => !hideAnswered || !q.answer).map((q) => q.id),
  );
  const byId = new Map(questions.map((q) => [q.id, q]));
  const roundQuestions = roundIds.flatMap((id) => {
    const question = byId.get(id);
    return question ? [question] : [];
  });

  // Theory-only lessons do not have a question bank. Avoid claiming that
  // their nonexistent questions have already been answered.
  if (questions.length === 0) return null;

  if (roundQuestions.length === 0) {
    return <div className="panel" style={{ marginTop: 16 }}>{allAnsweredText}</div>;
  }

  return (
    <QuestionCarousel
      courseId={courseId}
      questions={roundQuestions}
      onAnswer={async (question, position) => {
        const answer = await submitStudyAnswer(courseId, question.id, position);
        // Commit only after the existing API has persisted the attempt.
        onAnswerSaved(question.id, answer);
        return answer;
      }}
      summaryAction={summaryAction}
      {...(title ? { title } : {})}
      {...(confirmLabel ? { confirmLabel } : {})}
    />
  );
}
