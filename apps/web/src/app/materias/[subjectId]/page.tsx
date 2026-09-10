"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon } from "@/components/icons";
import { QuestionCarousel } from "@/components/question-carousel";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { apiFetch } from "@/lib/api";
import { completeLesson, submitStudyAnswer, uncompleteLesson, type QuestionSource, type StudyQuestionOption } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type Lesson = {
  id: string;
  title: string;
  position: number;
  content_markdown: string;
  completed: boolean;
  questions: { id: string; statement: string; options: StudyQuestionOption[]; source: QuestionSource | null }[];
};
type Subject = { id: string; course_id: string; title: string; lessons: Lesson[] };

export default function SubjectStudyPage({ params }: PageProps<"/materias/[subjectId]">) {
  const { subjectId } = use(params);
  const { user, loading } = useAuth();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [error, setError] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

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

          <div style={{ display: "grid", gap: 18, marginTop: 20 }}>
            {subject.lessons.map((lesson, i) => {
              const done = completedIds.has(lesson.id);
              return (
                <article key={lesson.id} className="panel">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                    <div>
                      <div className="eyebrow" style={{ color: "var(--primary)" }}>Aula {i + 1}</div>
                      <h2 style={{ fontSize: 20, fontWeight: 800, margin: "5px 0" }}>{lesson.title}</h2>
                    </div>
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
                  <div style={{ marginTop: 16 }}>
                    <LessonMarkdown content={lesson.content_markdown} skipLeadingTitle={lesson.title} />
                  </div>
                  <QuestionCarousel questions={lesson.questions} onAnswer={(q, pos) => submitStudyAnswer(subject.course_id, q.id, pos)} />
                </article>
              );
            })}
          </div>
        </>
      )}
    </AppShell>
  );
}
