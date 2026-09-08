"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { QuestionCarousel, type CarouselOutcomes, type CarouselQuestion } from "@/components/question-carousel";
import { SessionSummary } from "@/components/session-summary";
import { answerQuestion, getSubject, listSubjectQuestions, type Subject } from "@/lib/study";

export default function SubjectStudyPage() {
  const params = useParams<{ subjectId: string }>();
  const subjectId = params.subjectId;

  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<CarouselQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<CarouselOutcomes | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [subjectData, questionsData] = await Promise.all([
          getSubject(subjectId),
          listSubjectQuestions(subjectId),
        ]);
        if (cancelled) return;
        setSubject(subjectData);
        setQuestions(
          questionsData.map((question) => ({
            id: question.id,
            statement: question.statement,
            options: question.options,
            subject: subjectData.title,
          })),
        );
      } catch {
        if (!cancelled) setError("Não foi possível carregar esta matéria agora.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [subjectId]);

  if (error) {
    return (
      <p role="alert" style={{ color: "var(--danger)" }}>
        {error}
      </p>
    );
  }

  if (!subject || !questions) {
    return <p className="stat-help">Carregando questões...</p>;
  }

  if (outcomes) {
    return <SessionSummary subjectTitle={subject.title} outcomes={outcomes} />;
  }

  if (questions.length === 0) {
    return <p className="stat-help">Nenhuma questão cadastrada para {subject.title} ainda.</p>;
  }

  return (
    <QuestionCarousel
      questions={questions}
      onAnswer={async (question, optionId) => {
        const result = await answerQuestion(question.id, optionId);
        return {
          correct: result.correct,
          correctOptionId: result.correct_option_id,
          explanation: result.explanation,
        };
      }}
      onComplete={setOutcomes}
    />
  );
}
