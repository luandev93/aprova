"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { AwardIcon, CheckIcon, ChevronRightIcon, RotateIcon } from "@/components/icons";
import { FoxReaction } from "@/components/fox-reaction";
import { LessonQuestionCarousel } from "@/components/lesson-question-carousel";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { SubjectIcon } from "@/components/subject-icon";
import { completeLesson, getStudyCourse, resetLessonAnswers, uncompleteLesson, type StudyAnswer, type StudyCourse } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type StudyLesson = StudyCourse["subjects"][number]["lessons"][number];

function LessonCard({
  courseId,
  lesson,
  number,
  open,
  completed,
  hideAnswered,
  resetVersion,
  onToggle,
  onComplete,
  onRequestReset,
  onAnswerSaved,
}: {
  courseId: string;
  lesson: StudyLesson;
  number: number;
  open: boolean;
  completed: boolean;
  hideAnswered: boolean;
  resetVersion: number;
  onToggle: () => void;
  onComplete: (completed: boolean) => void;
  onRequestReset: () => void;
  onAnswerSaved: (questionId: string, answer: StudyAnswer) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
  }, []);

  async function toggleDone(event: React.MouseEvent) {
    event.stopPropagation();
    setSaving(true);
    try {
      if (completed) {
        await uncompleteLesson(lesson.id);
        setCelebrating(false);
        onComplete(false);
      } else {
        await completeLesson(lesson.id);
        onComplete(true);
        if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
        setCelebrating(true);
        celebrationTimer.current = setTimeout(() => setCelebrating(false), 1200);
      }
    } finally {
      setSaving(false);
    }
  }


  return (
    <article className="panel" style={{ padding: 0, overflow: "hidden", position: "relative" }}>
      {celebrating && (
        <div
          aria-live="polite"
          style={{
            position: "absolute",
            top: 54,
            right: 18,
            zIndex: 4,
            display: "flex",
            alignItems: "center",
            gap: 9,
            padding: "7px 10px 7px 7px",
            borderRadius: 999,
            background: "var(--surface)",
            border: "1px solid color-mix(in srgb,var(--success) 30%,var(--line))",
            boxShadow: "0 8px 24px rgba(15,35,65,.12)",
            pointerEvents: "none",
          }}
        >
          <FoxReaction reaction="celebration" size={46} />
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "var(--success)" }}>Aula concluída!</span>
        </div>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          padding: 18,
          background: "none",
          border: 0,
          textAlign: "left",
          cursor: "pointer",
          color: "inherit",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              flex: "none",
              background: completed ? "var(--success)" : "var(--primary-soft)",
              color: completed ? "#fff" : "var(--primary)",
            }}
          >
            {completed ? <CheckIcon size={15} /> : <span style={{ fontSize: 12, fontWeight: 800 }}>{number}</span>}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow" style={{ color: "var(--primary)" }}>Aula {number}</div>
            <strong style={{ fontSize: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
              {lesson.title}
            </strong>
          </div>
        </div>
        <ChevronRightIcon
          size={16}
          style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform 150ms ease", flex: "none", color: "var(--muted)" }}
        />
      </button>

      {open && (
        <div style={{ padding: "0 18px 22px" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
              {lesson.questions.some((question) => question.answer) && (
              <button type="button" className="btn-secondary" onClick={onRequestReset}>
                <RotateIcon size={16} />
                Resetar questões
              </button>
            )}
            <button
              type="button"
              className={completed ? "btn-secondary" : "btn-primary"}
              onClick={toggleDone}
              disabled={saving}
              title={completed ? "Desmarcar como concluída" : undefined}
            >
              <CheckIcon size={16} />
              {saving ? "Salvando..." : completed ? "Concluída" : "Concluir aula"}
            </button>
          </div>
          <LessonMarkdown content={lesson.content_markdown} skipLeadingTitle={lesson.title} />
          <div style={{ marginTop: 20 }}>
              <LessonQuestionCarousel
                key={`${lesson.id}-${resetVersion}-${hideAnswered}`}
                courseId={courseId}
                questions={lesson.questions}
                hideAnswered={hideAnswered}
                onAnswerSaved={onAnswerSaved}
              />
          </div>
        </div>
      )}
    </article>
  );
}

export default function CourseStudyPage({ params }: PageProps<"/courses/[courseId]">) {
  const { courseId } = use(params);
  const { user, loading } = useAuth();
  const [course, setCourse] = useState<StudyCourse | null>(null);
  const [error, setError] = useState("");
  const [activeSubjectId, setActiveSubjectId] = useState("");
  const [openLessonId, setOpenLessonId] = useState("");
  const [hideCompleted, setHideCompleted] = useState(true);
  const [hideAnswered, setHideAnswered] = useState(true);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [resetVersions, setResetVersions] = useState<Record<string, number>>({});
  const [resetTarget, setResetTarget] = useState<{ id: string; title: string } | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!user) return;
    getStudyCourse(courseId)
      .then((data) => {
        setCourse(data);
        setActiveSubjectId(data.subjects[0]?.id ?? "");
        setOpenLessonId(data.subjects[0]?.lessons[0]?.id ?? "");
        setCompletedIds(new Set(data.subjects.flatMap((s) => s.lessons.filter((l) => l.completed).map((l) => l.id))));
      })
      .catch((e) => setError(toUserMessage(e)));
  }, [courseId, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;
  if (error) return <AppShell user={user}><div className="notice">{error}</div></AppShell>;
  if (!course) return <AppShell user={user}><LoadingScreen inline /></AppShell>;

  const activeSubject = course.subjects.find((s) => s.id === activeSubjectId) ?? course.subjects[0];
  const visibleLessons = activeSubject ? activeSubject.lessons.filter((l) => !hideCompleted || !completedIds.has(l.id)) : [];

  function selectSubject(id: string, firstLessonId: string) {
    setActiveSubjectId(id);
    setOpenLessonId(firstLessonId);
  }

  function setLessonCompleted(lessonId: string, completed: boolean) {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (completed) next.add(lessonId);
      else next.delete(lessonId);
      return next;
    });
  }

  function saveAnswer(lessonId: string, questionId: string, answer: StudyAnswer) {
    setCourse((previous) => previous ? {
      ...previous,
      subjects: previous.subjects.map((subject) => ({
        ...subject,
        lessons: subject.lessons.map((lesson) => lesson.id === lessonId ? {
          ...lesson,
          questions: lesson.questions.map((question) => question.id === questionId ? { ...question, answer } : question),
        } : lesson),
      })),
    } : previous);
  }

  async function confirmResetLesson() {
    if (!resetTarget) return;
    setResetting(true);
    try {
      await resetLessonAnswers(resetTarget.id);
      setCourse((prev) =>
        prev
          ? {
              ...prev,
              subjects: prev.subjects.map((s) => ({
                ...s,
                lessons: s.lessons.map((l) =>
                  l.id === resetTarget.id ? { ...l, questions: l.questions.map((q) => ({ ...q, answer: null })) } : l,
                ),
              })),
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
      <div>
        <Link href="/courses" style={{ fontSize: 12, textDecoration: "underline" }}>← Meus cursos</Link>
        <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Sala de estudo</p>
        <h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{course.title}</h1>
        <p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 820 }}>{course.description}</p>
        {course.official_topics > 0 && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
              padding: "5px 11px",
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 700,
              color: "var(--primary)",
              background: "var(--primary-soft)",
            }}
          >
            <AwardIcon size={13} />
            {course.official_topics} tópicos mapeados 1:1 com o edital oficial
          </span>
        )}
      </div>

      {course.subjects.length === 0 ? (
        <div className="panel" style={{ marginTop: 20 }}>Este curso ainda não tem disciplinas publicadas.</div>
      ) : (
        <>
          <div className="subject-tabs" role="tablist" aria-label="Disciplinas do curso">
            {course.subjects.map((subject) => {
              const total = subject.lessons.length;
              const done = subject.lessons.filter((l) => completedIds.has(l.id)).length;
              return (
                <button
                  key={subject.id}
                  type="button"
                  role="tab"
                  aria-selected={subject.id === activeSubject?.id}
                  className={subject.id === activeSubject?.id ? "subject-tab active" : "subject-tab"}
                  onClick={() => selectSubject(subject.id, subject.lessons[0]?.id ?? "")}
                >
                  <SubjectIcon title={subject.title} size={16} />
                  {subject.title}
                  <span className="subject-tab-count">{done}/{total}</span>
                </button>
              );
            })}
          </div>

          {activeSubject && (
            <>
              {activeSubject.lessons.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 16 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
                    <input type="checkbox" checked={hideCompleted} onChange={(e) => setHideCompleted(e.target.checked)} />
                    Ocultar aulas já concluídas
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
                    <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
                    Ocultar questões já respondidas
                  </label>
                </div>
              )}

              <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
                {activeSubject.lessons.length === 0 ? (
                  <div className="panel">Esta disciplina ainda não tem aulas publicadas.</div>
                ) : visibleLessons.length === 0 ? (
                  <div className="panel">Todas as aulas desta disciplina já foram concluídas.</div>
                ) : (
                  visibleLessons.map((lesson) => {
                    const number = activeSubject.lessons.findIndex((l) => l.id === lesson.id) + 1;
                    return (
                      <LessonCard
                        key={lesson.id}
                        courseId={courseId}
                        lesson={lesson}
                        number={number}
                        completed={completedIds.has(lesson.id)}
                        hideAnswered={hideAnswered}
                        resetVersion={resetVersions[lesson.id] ?? 0}
                        open={openLessonId === lesson.id}
                        onToggle={() => setOpenLessonId((current) => (current === lesson.id ? "" : lesson.id))}
                        onComplete={(completed) => setLessonCompleted(lesson.id, completed)}
                        onRequestReset={() => setResetTarget({ id: lesson.id, title: lesson.title })}
                        onAnswerSaved={(questionId, answer) => saveAnswer(lesson.id, questionId, answer)}
                      />
                    );
                  })
                )}
              </div>
            </>
          )}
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
