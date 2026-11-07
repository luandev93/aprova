"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon, RotateIcon } from "@/components/icons";
import { QuestionCarousel } from "@/components/question-carousel";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { apiFetch } from "@/lib/api";
import {
  completeLesson,
  resetLessonAnswers,
  submitStudyAnswer,
  uncompleteLesson,
  type MockExamAnswer,
  type QuestionSource,
  type StudyAnswer,
  type StudyQuestionOption,
} from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type Lesson = {
  id: string;
  title: string;
  position: number;
  content_markdown: string;
  completed: boolean;
  questions: { id: string; statement: string; options: StudyQuestionOption[]; source: QuestionSource | null; answer: StudyAnswer | null }[];
};
type Subject = { id: string; course_id: string; title: string; is_harrison?: boolean; lessons: Lesson[] };

export default function SubjectStudyPage({ params }: PageProps<"/materias/[subjectId]">) {
  const { subjectId } = use(params);
  const { user, loading } = useAuth();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [error, setError] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [hideAnswered, setHideAnswered] = useState(true);
  // Bumped per lesson on reset so QuestionCarousel's key changes and it
  // remounts with a clean slate instead of keeping stale local state.
  const [resetVersions, setResetVersions] = useState<Record<string, number>>({});
  const [resetTarget, setResetTarget] = useState<{ id: string; title: string } | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!user) return;
    apiFetch(`/api/student/subjects/${subjectId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`request failed: ${r.status}`);
        return r.json() as Promise<Subject>;
      })
      .then((data) => {
        setSubject(data);
        setCompletedIds(new Set(data.lessons.filter((l) => l.completed).map((l) => l.id)));
      })
      .catch((e) => setError(toUserMessage(e)));
  }, [subjectId, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;

  async function toggleDone(lessonId: string, done: boolean) {
    if (done) {
      await uncompleteLesson(lessonId);
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.delete(lessonId);
        return next;
      });
    } else {
      await completeLesson(lessonId);
      setCompletedIds((prev) => new Set(prev).add(lessonId));
    }
  }

  async function confirmResetLesson() {
    if (!resetTarget) return;
    setResetting(true);
    try {
      await resetLessonAnswers(resetTarget.id);
      setSubject((prev) =>
        prev
          ? {
              ...prev,
              lessons: prev.lessons.map((l) =>
                l.id === resetTarget.id ? { ...l, questions: l.questions.map((q) => ({ ...q, answer: null })) } : l,
              ),
            }
          : prev,
      );
      setResetVersions((prev) => ({ ...prev, [resetTarget.id]: (prev[resetTarget.id] ?? 0) + 1 }));
      setResetTarget(null);
    } finally {
      setResetting(false);
    }
  }

  return (
    <AppShell user={user}>
      <Link href="/materias" style={{ fontSize: 12, textDecoration: "underline" }}>← Matérias</Link>

      {error ? (
        <div className="notice" style={{ marginTop: 18 }}>{error}</div>
      ) : !subject ? (
        <p style={{ marginTop: 20 }}>Carregando matéria...</p>
      ) : (
        <>
          <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Matéria</p>
          <h1 style={{ fontSize: 30, fontWeight: 900, margin: "5px 0" }}>{subject.title}</h1>

          {subject.is_harrison && (
            <div className="panel" style={{ marginTop: 20 }}>
              <p>O conteúdo completo desta seção é apresentado na trilha de Medicina Harrison.</p>
              <Link className="btn-primary" href={`/courses/${subject.course_id}`} style={{ display: "inline-flex", marginTop: 12 }}>Abrir trilha de aulas</Link>
            </div>
          )}
          {!subject.is_harrison && subject.lessons.length > 0 && (
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
              <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
              Ocultar questões já respondidas
            </label>
          )}

          {!subject.is_harrison && <div style={{ display: "grid", gap: 18, marginTop: 20 }}>
            {subject.lessons.map((lesson, i) => {
              const done = completedIds.has(lesson.id);
              const visibleQuestions = hideAnswered ? lesson.questions.filter((q) => !q.answer) : lesson.questions;
              const initialAnswers: MockExamAnswer[] = lesson.questions
                .filter((q) => q.answer)
                .map((q) => ({ question_id: q.id, ...(q.answer as StudyAnswer) }));
              return (
                <article key={lesson.id} className="panel">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                    <div>
                      <div className="eyebrow" style={{ color: "var(--primary)" }}>Aula {i + 1}</div>
                      <h2 style={{ fontSize: 20, fontWeight: 800, margin: "5px 0" }}>{lesson.title}</h2>
                    </div>
                    <div style={{ display: "flex", gap: 8, flex: "none" }}>
                      {initialAnswers.length > 0 && (
                        <button type="button" className="btn-secondary" onClick={() => setResetTarget({ id: lesson.id, title: lesson.title })}>
                          <RotateIcon size={16} />
                          Resetar questões
                        </button>
                      )}
                      <button
                        type="button"
                        className={done ? "btn-secondary" : "btn-primary"}
                        onClick={() => toggleDone(lesson.id, done)}
                        title={done ? "Desmarcar como concluída" : undefined}
                      >
                        <CheckIcon size={16} />
                        {done ? "Concluída" : "Concluir aula"}
                      </button>
                    </div>
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <LessonMarkdown content={lesson.content_markdown} skipLeadingTitle={lesson.title} />
                  </div>
                  {lesson.questions.length === 0 ? null : visibleQuestions.length === 0 ? (
                    <div className="panel" style={{ marginTop: 16 }}>Todas as questões desta aula já foram respondidas.</div>
                  ) : (
                    <QuestionCarousel
                      key={`${lesson.id}-${resetVersions[lesson.id] ?? 0}-${hideAnswered}`}
                      questions={visibleQuestions}
                      initialAnswers={initialAnswers}
                      onAnswer={(q, pos) => submitStudyAnswer(subject.course_id, q.id, pos)}
                    />
                  )}
                </article>
              );
            })}
          </div>}
        </>
      )}

      <ConfirmDialog
        open={resetTarget !== null}
        title="Resetar questões desta aula?"
        description={`As respostas que você já deu em "${resetTarget?.title ?? ""}" serão apagadas e as questões voltam a ficar em branco. As outras aulas não são afetadas.`}
        confirmLabel={resetting ? "Resetando..." : "Resetar questões"}
        onConfirm={() => {
          if (!resetting) void confirmResetLesson();
        }}
        onCancel={() => {
          if (!resetting) setResetTarget(null);
        }}
      />
    </AppShell>
  );
}
