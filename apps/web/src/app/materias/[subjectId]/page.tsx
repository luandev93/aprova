"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon, RotateIcon } from "@/components/icons";
import { LessonQuestionCarousel } from "@/components/lesson-question-carousel";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { isQuestionsFirst, isTopicDone, withLearningPath } from "@/lib/teaching-method";
import { TopicStudy } from "@/components/topic-study";
import { apiFetch } from "@/lib/api";
import {
  completeLesson,
  resetLessonAnswers,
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
  /** Só no cliente: selo "Mais cobrado" (Método APROVADO). */
  most_asked?: boolean;
  questions: { id: string; statement: string; options: StudyQuestionOption[]; source: QuestionSource | null; answer: StudyAnswer | null }[];
};
type Subject = { id: string; course_id: string; title: string; teaching_method?: string; lessons: Lesson[] };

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
        setSubject(isQuestionsFirst(data.teaching_method) ? { ...data, lessons: withLearningPath(data.title, data.lessons) } : data);
        setCompletedIds(new Set(data.lessons.filter((l) => l.completed).map((l) => l.id)));
        // Método APROVADO: assunto concluído = todas as questões respondidas.
        if (isQuestionsFirst(data.teaching_method)) {
          for (const lesson of data.lessons) {
            if (lesson.questions.length > 0 && isTopicDone(lesson) !== lesson.completed) syncTopicCompletion(lesson.id, isTopicDone(lesson));
          }
        }
      })
      .catch((e) => setError(toUserMessage(e)));
  }, [subjectId, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;

  /** Marca ou desmarca o assunto no servidor quando ele fica (in)completo pelas respostas. */
  function syncTopicCompletion(lessonId: string, done: boolean) {
    (done ? completeLesson(lessonId) : uncompleteLesson(lessonId))
      .then(() => setCompletedIds((prev) => {
        const next = new Set(prev);
        if (done) next.add(lessonId);
        else next.delete(lessonId);
        return next;
      }))
      .catch(() => {
        // A marcação é só um espelho das respostas; a próxima resposta tenta de novo.
      });
  }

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
      if (subject && isQuestionsFirst(subject.teaching_method) && completedIds.has(resetTarget.id)) syncTopicCompletion(resetTarget.id, false);
      setResetTarget(null);
    } finally {
      setResetting(false);
    }
  }

  function saveAnswer(lessonId: string, questionId: string, answer: StudyAnswer) {
    if (subject && isQuestionsFirst(subject.teaching_method)) {
      const lesson = subject.lessons.find((l) => l.id === lessonId);
      if (lesson && lesson.questions.every((q) => q.id === questionId || q.answer) && !completedIds.has(lessonId)) syncTopicCompletion(lessonId, true);
    }
    setSubject((previous) => previous ? {
      ...previous,
      lessons: previous.lessons.map((lesson) => lesson.id === lessonId ? {
        ...lesson,
        questions: lesson.questions.map((question) => question.id === questionId ? { ...question, answer } : question),
      } : lesson),
    } : previous);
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
          <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>{isQuestionsFirst(subject.teaching_method) ? "Disciplina" : "Matéria"}</p>
          <h1 style={{ fontSize: 30, fontWeight: 900, margin: "5px 0" }}>{subject.title}</h1>

          {isQuestionsFirst(subject.teaching_method) ? (
            <TopicStudy
              courseId={subject.course_id}
              subjects={[subject]}
              resetVersions={resetVersions}
              onAnswerSaved={saveAnswer}
              onRequestReset={setResetTarget}
            />
          ) : (<>
          {subject.lessons.length > 0 && (
            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
              <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
              Ocultar questões já respondidas
            </label>
          )}

          <div style={{ display: "grid", gap: 18, marginTop: 20 }}>
            {subject.lessons.map((lesson, i) => {
              const done = completedIds.has(lesson.id);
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
                  <LessonQuestionCarousel
                    key={`${lesson.id}-${resetVersions[lesson.id] ?? 0}-${hideAnswered}`}
                    courseId={subject.course_id}
                    questions={lesson.questions}
                    hideAnswered={hideAnswered}
                    onAnswerSaved={(questionId, answer) => saveAnswer(lesson.id, questionId, answer)}
                  />

                </article>
              );
            })}
          </div>
          </>)}
        </>
      )}

      <ConfirmDialog
        open={resetTarget !== null}
        title={subject && isQuestionsFirst(subject.teaching_method) ? "Resetar questões deste assunto?" : "Resetar questões desta aula?"}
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
