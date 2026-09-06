"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";

import {
  type StudyAnswer,
  type StudyCourse,
  getStudyCourse,
  submitStudyAnswer,
} from "@/lib/student-api";

function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="space-y-4 text-sm leading-7">
      {content.split(/\n{2,}/).map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("# ")) {
          return (
            <h3 key={index} className="text-xl font-semibold">
              {trimmed.slice(2)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h4 key={index} className="text-lg font-semibold">
              {trimmed.slice(3)}
            </h4>
          );
        }
        if (trimmed.split("\n").every((line) => line.trim().startsWith("- "))) {
          return (
            <ul key={index} className="list-inside list-disc space-y-1">
              {trimmed.split("\n").map((line, lineIndex) => (
                <li key={`${index}-${lineIndex}`}>{line.trim().slice(2)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-wrap">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

function QuestionBlock({
  courseId,
  question,
  questionIndex,
}: {
  courseId: string;
  question: StudyCourse["subjects"][number]["lessons"][number]["questions"][number];
  questionIndex: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState<StudyAnswer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (selected === null) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitStudyAnswer(courseId, question.id, selected);
      setAnswer(result);
    } catch (err) {
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="font-medium">
        {questionIndex + 1}. {question.statement}
      </p>

      <div className="space-y-2">
        {question.options.map((option) => {
          const optionLetter = String.fromCharCode(64 + option.position);
          const isSelected = selected === option.position;
          const isCorrect = answer?.correct_option_position === option.position;
          const isWrongSelection = answer && isSelected && !answer.correct;

          return (
            <label
              key={option.id}
              className={`flex cursor-pointer items-start gap-3 rounded border p-3 text-sm transition ${
                isCorrect
                  ? "border-green-600"
                  : isWrongSelection
                    ? "border-red-600"
                    : "border-black/10 dark:border-white/20"
              } ${answer ? "cursor-default" : "hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"}`}
            >
              <input
                type="radio"
                name={question.id}
                value={option.position}
                checked={isSelected}
                disabled={answer !== null}
                onChange={() => setSelected(option.position)}
                className="mt-1"
              />
              <span>
                {optionLetter}. {option.body}
              </span>
            </label>
          );
        })}
      </div>

      {!answer && (
        <button
          type="button"
          disabled={selected === null || submitting}
          onClick={handleSubmit}
          className="rounded bg-foreground px-4 py-2 text-sm text-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Corrigindo..." : "Responder questão"}
        </button>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {answer && (
        <div
          className={`rounded border p-4 text-sm ${
            answer.correct ? "border-green-600" : "border-red-600"
          }`}
        >
          <p className="font-semibold">
            {answer.correct ? "Correta!" : "Incorreta."}
          </p>
          <p className="mt-2 whitespace-pre-wrap leading-6">{answer.explanation}</p>
          {!answer.correct && (
            <p className="mt-2 text-xs opacity-70">
              Alternativa correta: {String.fromCharCode(64 + answer.correct_option_position)}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function CourseStudyPage({
  params,
}: PageProps<"/courses/[courseId]">) {
  const { courseId } = use(params);
  const [course, setCourse] = useState<StudyCourse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStudyCourse(courseId)
      .then(setCourse)
      .catch((err) => setError(String(err)));
  }, [courseId]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-4xl p-8">
        <p className="text-sm text-red-600">{error}</p>
        <Link href="/" className="mt-4 inline-block text-sm underline">
          Voltar
        </Link>
      </main>
    );
  }

  if (!course) {
    return <main className="p-8">Carregando curso...</main>;
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-10 p-8">
      <header className="space-y-2 border-b border-black/10 pb-6 dark:border-white/20">
        <Link href="/" className="text-sm underline">
          ← Meus cursos
        </Link>
        <h1 className="text-3xl font-semibold">{course.title}</h1>
        {course.description && <p className="text-sm opacity-70">{course.description}</p>}
      </header>

      {course.subjects.map((subject) => (
        <section key={subject.id} className="space-y-8">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-50">Disciplina {subject.position}</p>
            <h2 className="text-2xl font-semibold">{subject.title}</h2>
          </div>

          {subject.lessons.map((lesson) => (
            <article
              key={lesson.id}
              className="space-y-6 rounded border border-black/10 p-6 dark:border-white/20"
            >
              <div>
                <p className="text-xs uppercase tracking-wide opacity-50">Aula {lesson.position}</p>
                <h3 className="text-xl font-semibold">{lesson.title}</h3>
              </div>

              <MarkdownContent content={lesson.content_markdown} />

              <div className="space-y-6 border-t border-black/10 pt-6 dark:border-white/20">
                <h4 className="text-lg font-semibold">Questões da aula</h4>
                {lesson.questions.map((question, questionIndex) => (
                  <QuestionBlock
                    key={question.id}
                    courseId={courseId}
                    question={question}
                    questionIndex={questionIndex}
                  />
                ))}
              </div>
            </article>
          ))}
        </section>
      ))}
    </main>
  );
}
