"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { QuestionCarousel } from "@/components/question-carousel";
import { StudyTimer } from "@/components/study-timer";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { SubjectIcon } from "@/components/subject-icon";
import { completeLesson, getStudyCourse, submitStudyAnswer, type StudyCourse } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type StudyLesson = StudyCourse["subjects"][number]["lessons"][number];

function LessonCard({
  courseId,
  lesson,
  number,
  open,
  completed,
  onToggle,
  onComplete,
}: {
  courseId: string;
  lesson: StudyLesson;
  number: number;
  open: boolean;
  completed: boolean;
  onToggle: () => void;
  onComplete: () => void;
}) {
  const [saving, setSaving] = useState(false);

  async function done(event: React.MouseEvent) {
    event.stopPropagation();
    setSaving(true);
    try {
      await completeLesson(lesson.id);
      onComplete();
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="panel" style={{ padding: 0, overflow: "hidden" }}>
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
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <button type="button" className={completed ? "btn-secondary" : "btn-primary"} onClick={done} disabled={saving || completed}>
              <CheckIcon size={16} />
              {completed ? "Concluída" : saving ? "Salvando..." : "Concluir aula"}
            </button>
          </div>
          <LessonMarkdown content={lesson.content_markdown} skipLeadingTitle={lesson.title} />
          <div style={{ marginTop: 20 }}>
            <QuestionCarousel questions={lesson.questions} onAnswer={(q, pos) => submitStudyAnswer(courseId, q.id, pos)} />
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
  const [hideCompleted, setHideCompleted] = useState(false);
  // Completion starts from what the server persisted, then updates locally
  // the instant a lesson is marked done — so the "ocultar concluídas"
  // filter reacts immediately instead of waiting for a reload.
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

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

  function markCompleted(lessonId: string) {
    setCompletedIds((prev) => new Set(prev).add(lessonId));
  }

  return (
    <AppShell user={user}>
      <div>
        <Link href="/courses" style={{ fontSize: 12, textDecoration: "underline" }}>← Meus cursos</Link>
        <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Sala de estudo</p>
        <h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{course.title}</h1>
        <p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 820 }}>{course.description}</p>
      </div>

      <div style={{ marginTop: 20 }}>
        <StudyTimer />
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
                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
                  <input type="checkbox" checked={hideCompleted} onChange={(e) => setHideCompleted(e.target.checked)} />
                  Ocultar aulas já concluídas
                </label>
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
                        open={openLessonId === lesson.id}
                        onToggle={() => setOpenLessonId((current) => (current === lesson.id ? "" : lesson.id))}
                        onComplete={() => markCompleted(lesson.id)}
                      />
                    );
                  })
                )}
              </div>
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
