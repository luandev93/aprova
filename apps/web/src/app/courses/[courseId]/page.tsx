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
import { BranchProgress, isQuestionsFirst, isTopicDone, MostAskedBadge, withLearningPath } from "@/lib/teaching-method";
import { TopicStudy } from "@/components/topic-study";
import { StudyWorkspace } from "@/components/study-workspace";
import { SubjectNavigation } from "@/components/subject-navigation";
import { completeLesson, getStudyCourse, getStudyLesson, resetLessonAnswers, uncompleteLesson, type StudyAnswer, type StudyCourse } from "@/lib/student-api";
import { orderSefazPeSubjects } from "@/lib/sefaz-pe-subject-order";
import { withoutEditorialNotices } from "@/lib/editorial-notices";
import { toUserMessage } from "@/lib/errors";

type StudyLesson = StudyCourse["subjects"][number]["lessons"][number];
type StudySubject = StudyCourse["subjects"][number];

// Harrison's 20th is the only course that uses the vertical, expandable
// section navigator. Every other course keeps the historical horizontal tabs.
const HARRISON_COURSE_SLUG = "pmpe-qom-clinica-geral-2026";
// Cursos com mais disciplinas que isso estudam no ambiente de 3 janelas.
const WORKSPACE_MIN_SUBJECTS = 6;

/**
 * Conclusão automática: a aula fecha sozinha quando todas as questões foram
 * respondidas. Vale no Método APROVADO (como sempre foi) e nos cursos grandes
 * do ambiente de 3 janelas (SEFAZ PE). Nos demais cursos, e no Harrison, a
 * conclusão continua manual e o progresso já salvo não é reescrito.
 */
function usesAutoCompletion(course: Pick<StudyCourse, "slug" | "teaching_method" | "subjects">) {
  if (course.slug === HARRISON_COURSE_SLUG) return false;
  return isQuestionsFirst(course.teaching_method) || course.subjects.length > WORKSPACE_MIN_SUBJECTS;
}

function LessonCard({
  courseId,
  lesson,
  number,
  open,
  active,
  completed,
  hideAnswered,
  resetVersion,
  onToggle,
  onComplete,
  onRequestReset,
  onAnswerSaved,
  questionsFirst = false,
  autoComplete = false,
}: {
  courseId: string;
  lesson: StudyLesson;
  questionsFirst?: boolean;
  autoComplete?: boolean;
  number: number;
  open: boolean;
  active?: boolean;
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
  const wasCompleted = useRef(completed);

  useEffect(() => () => {
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
  }, []);

  useEffect(() => {
    if (completed && !wasCompleted.current) {
      setCelebrating(true);
      if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
      celebrationTimer.current = setTimeout(() => setCelebrating(false), 1200);
    }
    wasCompleted.current = completed;
  }, [completed]);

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
    <article className={`panel${active ? " harrison-lesson-card is-active" : ""}`} style={{ padding: 0, overflow: "hidden", position: "relative" }}>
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
            <div className="eyebrow" style={{ color: "var(--primary)" }}>{questionsFirst ? "Assunto" : "Aula"} {number}</div>
            <strong style={{ fontSize: 15, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
              {lesson.title}
            </strong>
            {questionsFirst && lesson.most_asked && <MostAskedBadge />}
            {questionsFirst && <BranchProgress questions={lesson.questions} />}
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
            {(!autoComplete || lesson.questions.length === 0) && (
              <button
                type="button"
                className={completed ? "btn-secondary" : "btn-primary"}
                onClick={toggleDone}
                disabled={saving}
                title={completed ? "Desmarcar como concluída" : undefined}
              >
                <CheckIcon size={16} />
                {saving ? "Salvando..." : completed ? "Concluída" : autoComplete ? "Marcar aula como lida" : questionsFirst ? "Concluir assunto" : "Concluir aula"}
              </button>
            )}
          </div>
          {!questionsFirst && <LessonMarkdown content={lesson.content_markdown} skipLeadingTitle={lesson.title} />}
          <div style={{ marginTop: questionsFirst ? 0 : 20 }}>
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
  // Curso grande (modo lazy): cada aula é buscada ao ser aberta.
  const [loadedLessonIds, setLoadedLessonIds] = useState<Set<string>>(new Set());
  const [lessonErrors, setLessonErrors] = useState<Record<string, string>>({});
  const [lessonRetry, setLessonRetry] = useState(0);
  const [resetting, setResetting] = useState(false);
  useEffect(() => {
    if (!user) return;
    getStudyCourse(courseId)
      .then((data) => {
        const sorted = { ...data, subjects: orderSefazPeSubjects(data.slug, data.subjects) };
        const ordered = isQuestionsFirst(data.teaching_method)
          ? { ...sorted, subjects: sorted.subjects.map((subject) => ({ ...subject, lessons: withLearningPath(subject.title, subject.lessons) })) }
          : sorted;
        setCourse(ordered);
        let saved: string | null = null;
        try {
          saved = window.localStorage.getItem(`aprova:harrison:section:${courseId}:${user.uid}`);
        } catch {
          saved = null;
        }
        const preferred = ordered.subjects.find((subject) => subject.id === saved) ?? ordered.subjects[0];
        let lastLesson = "";
        let lastSubject = "";
        try {
          const raw = window.localStorage.getItem(`aprova:workspace:${courseId}:${user.uid}`);
          const parsed = raw ? (JSON.parse(raw) as { s?: string; l?: string }) : null;
          const subject = ordered.subjects.find((item) => item.id === parsed?.s);
          if (subject && subject.lessons.some((item) => item.id === parsed?.l)) {
            lastSubject = subject.id;
            lastLesson = parsed?.l ?? "";
          }
        } catch {
          // Sem armazenamento disponível: começa pela primeira disciplina.
        }
        setActiveSubjectId(lastSubject || (preferred?.id ?? ""));
        setOpenLessonId(lastLesson || (preferred?.lessons[0]?.id ?? ""));
        setCompletedIds(new Set(data.subjects.flatMap((s) => s.lessons.filter((l) => l.completed).map((l) => l.id))));
        // Harrison sections have a single long lesson each; hiding a completed
        // lesson would hide the questions too. Keep them visible by default.
        if (data.slug === HARRISON_COURSE_SLUG) setHideCompleted(false);
        // Aula concluída = todas as questões respondidas, só onde a conclusão é automática.
        if (usesAutoCompletion(data)) {
          for (const lesson of data.subjects.flatMap((s) => s.lessons)) {
            if (lesson.questions.length > 0 && isTopicDone(lesson) !== lesson.completed) syncTopicCompletion(lesson.id, isTopicDone(lesson));
          }
        }
      })
      .catch((e) => setError(toUserMessage(e)));
  }, [courseId, user]);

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

  // Restore/persist the last Harrison section opened. Empty selections are not
  // stored, so collapsing a section keeps the previous preference.
  useEffect(() => {
    if (!user || !course || course.slug !== HARRISON_COURSE_SLUG || !activeSubjectId) return;
    try {
      window.localStorage.setItem(`aprova:harrison:section:${courseId}:${user.uid}`, activeSubjectId);
    } catch {
      // Storage may be unavailable (private mode/quota); navigation still works.
    }
  }, [activeSubjectId, course, courseId, user]);

  const lazyCourse = Boolean(course?.lazy);
  useEffect(() => {
    if (!user || !lazyCourse || !openLessonId || loadedLessonIds.has(openLessonId)) return;
    let cancelled = false;
    getStudyLesson(courseId, openLessonId)
      .then((detail) => {
        if (cancelled) return;
        setCourse((previous) => previous ? {
          ...previous,
          subjects: previous.subjects.map((subject) => ({
            ...subject,
            lessons: subject.lessons.map((lesson) => lesson.id === detail.id ? {
              ...lesson,
              content_markdown: detail.content_markdown,
              questions: detail.questions,
              question_count: detail.question_count,
              answered_count: detail.answered_count,
            } : lesson),
          })),
        } : previous);
        setLoadedLessonIds((previous) => new Set(previous).add(detail.id));
      })
      .catch((e) => {
        if (!cancelled) setLessonErrors((previous) => ({ ...previous, [openLessonId]: toUserMessage(e) }));
      });
    return () => {
      cancelled = true;
    };
    // loadedLessonIds muda só depois de uma carga concluída; lessonRetry reabre uma tentativa que falhou.
  }, [user, lazyCourse, courseId, openLessonId, lessonRetry]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user || !course || course.slug === HARRISON_COURSE_SLUG || isQuestionsFirst(course.teaching_method) || course.subjects.length <= WORKSPACE_MIN_SUBJECTS || !activeSubjectId) return;
    try {
      window.localStorage.setItem(`aprova:workspace:${courseId}:${user.uid}`, JSON.stringify({ s: activeSubjectId, l: openLessonId }));
    } catch {
      // Storage may be unavailable (private mode/quota); navigation still works.
    }
  }, [activeSubjectId, openLessonId, course, courseId, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;
  if (error) return <AppShell user={user}><div className="notice">{error}</div></AppShell>;
  if (!course) return <AppShell user={user}><LoadingScreen inline /></AppShell>;

  const activeSubject = course.subjects.find((s) => s.id === activeSubjectId) ?? course.subjects[0];
  const isHarrison = course.slug === HARRISON_COURSE_SLUG;
  const questionsFirstStudy = isQuestionsFirst(course.teaching_method) && !isHarrison;
  const cardsMode = !isHarrison && !questionsFirstStudy && course.subjects.length > WORKSPACE_MIN_SUBJECTS;

  function selectSubject(id: string, firstLessonId: string) {
    setActiveSubjectId(id);
    setOpenLessonId(firstLessonId);
  }

  function selectWorkspaceSubject(id: string) {
    setActiveSubjectId(id);
    setOpenLessonId(course?.subjects.find((subject) => subject.id === id)?.lessons[0]?.id ?? "");
  }

  function toggleSection(subject: StudySubject) {
    if (activeSubjectId === subject.id) {
      setActiveSubjectId("");
      setOpenLessonId("");
      return;
    }
    setActiveSubjectId(subject.id);
    setOpenLessonId(subject.lessons[0]?.id ?? "");
  }

  function toggleLesson(lessonId: string, subject: StudySubject) {
    setActiveSubjectId(subject.id);
    setOpenLessonId((current) => (current === lessonId ? "" : lessonId));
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
    if (course && usesAutoCompletion(course)) {
      const lesson = course.subjects.flatMap((s) => s.lessons).find((l) => l.id === lessonId);
      const allAnswered = lesson ? lesson.questions.length > 0 && lesson.questions.every((q) => q.id === questionId || q.answer) : false;
      if (lesson && allAnswered && !completedIds.has(lessonId)) syncTopicCompletion(lessonId, true);
    }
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
      if (course && usesAutoCompletion(course) && completedIds.has(resetTarget.id)) syncTopicCompletion(resetTarget.id, false);
      setResetTarget(null);
    } finally {
      setResetting(false);
    }
  }

  function renderSubjectContent(
    subject: StudySubject,
    openId: string,
    setOpenId: (updater: (current: string) => string) => void,
  ) {
    const lessonsToShow = subject.lessons.filter((l) => !hideCompleted || !completedIds.has(l.id));
    const autoComplete = course ? usesAutoCompletion(course) : false;
    return (
      <>
              {subject.lessons.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 16 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
                    <input type="checkbox" checked={hideCompleted} onChange={(e) => setHideCompleted(e.target.checked)} />
                    {questionsFirstStudy ? "Ocultar assuntos já concluídos" : "Ocultar aulas já concluídas"}
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
                    <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
                    Ocultar questões já respondidas
                  </label>
                </div>
              )}

              <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
                {subject.lessons.length === 0 ? (
                  <div className="panel">Esta disciplina ainda não tem aulas publicadas.</div>
                ) : lessonsToShow.length === 0 ? (
                  <div className="panel">Todas as aulas desta disciplina já foram concluídas.</div>
                ) : (
                  lessonsToShow.map((lesson) => {
                    const number = subject.lessons.findIndex((l) => l.id === lesson.id) + 1;
                    return (
                      <LessonCard
                        key={lesson.id}
                        courseId={courseId}
                        lesson={lesson}
                        questionsFirst={questionsFirstStudy}
                        autoComplete={autoComplete}
                        number={number}
                        completed={completedIds.has(lesson.id)}
                        hideAnswered={hideAnswered}
                        resetVersion={resetVersions[lesson.id] ?? 0}
                        open={openId === lesson.id}
                        onToggle={() => setOpenId((current) => (current === lesson.id ? "" : lesson.id))}
                        onComplete={(completed) => setLessonCompleted(lesson.id, completed)}
                        onRequestReset={() => setResetTarget({ id: lesson.id, title: lesson.title })}
                        onAnswerSaved={(questionId, answer) => saveAnswer(lesson.id, questionId, answer)}
                      />
                    );
                  })
                )}
              </div>

      </>
    );
  }

  return (
    <AppShell user={user}>
      <div>
        <Link href="/" style={{ fontSize: 12, textDecoration: "underline" }}>← Página inicial</Link>
        <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Sala de estudo</p>
        <h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{course.title}</h1>
        {/* Método APROVADO: o aluno já leu a descrição ao escolher o curso; aqui vai a frase de incentivo. */}
        {!cardsMode && (
          <p style={{ fontSize: 13, color: "var(--muted)", maxWidth: 820 }}>
          {questionsFirstStudy ? "Cada questão resolvida é um passo a mais rumo à sua vaga." : withoutEditorialNotices(course.description)}
        </p>
        )}
        {course.official_topics > 0 && !isQuestionsFirst(course.teaching_method) && !cardsMode && (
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
      ) : questionsFirstStudy ? (
        <TopicStudy
          courseId={courseId}
          subjects={course.subjects}
          initialSubjectId={activeSubjectId}
          resetVersions={resetVersions}
          onSubjectChange={setActiveSubjectId}
          onAnswerSaved={saveAnswer}
          onRequestReset={setResetTarget}
        />
      ) : isHarrison ? (
        <>
          <p className="harrison-sections__hint">
            Abra uma seção para ver a aula e responder às questões. Seu progresso é salvo automaticamente.
          </p>
          <div className="harrison-sections__filters">
            <label>
              <input type="checkbox" checked={hideCompleted} onChange={(e) => setHideCompleted(e.target.checked)} />
              {isQuestionsFirst(course.teaching_method) ? "Ocultar assuntos já concluídos" : "Ocultar aulas já concluídas"}
            </label>
            <label>
              <input type="checkbox" checked={hideAnswered} onChange={(e) => setHideAnswered(e.target.checked)} />
              Ocultar questões já respondidas
            </label>
          </div>
          <div className="harrison-sections" aria-label="Seções do Harrison's 20th">
            {course.subjects.map((subject, index) => {
              const open = activeSubjectId === subject.id;
              const totalLessons = subject.lessons.length;
              const doneLessons = subject.lessons.filter((l) => completedIds.has(l.id)).length;
              const totalQuestions = subject.lessons.reduce((sum, l) => sum + l.questions.length, 0);
              const answeredQuestions = subject.lessons.reduce((sum, l) => sum + l.questions.filter((q) => q.answer).length, 0);
              const sectionLessons = subject.lessons.filter((l) => !hideCompleted || !completedIds.has(l.id));
              const bodyId = `harrison-section-body-${subject.id}`;
              const lessonsPercent = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
              const questionsPercent = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
              // Combined mandatory-activity progress: a section is never 100%
              // while its active questions remain unanswered.
              const totalActivities = totalLessons + totalQuestions;
              const percent = totalActivities > 0 ? Math.round(((doneLessons + Math.min(answeredQuestions, totalQuestions)) / totalActivities) * 100) : 0;
              return (
                <section key={subject.id} className={`harrison-section${open ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="harrison-section__header"
                    aria-expanded={open}
                    aria-controls={bodyId}
                    onClick={() => toggleSection(subject)}
                  >
                    <span className="harrison-section__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="harrison-section__heading">
                      <span className="harrison-section__eyebrow">Seção {index + 1}</span>
                      <strong>{subject.title}</strong>
                      <span className="harrison-section__meta">
                        {isQuestionsFirst(course.teaching_method) ? "Assuntos" : "Aulas"} {doneLessons}/{totalLessons} ({lessonsPercent}%) · Questões {answeredQuestions}/{totalQuestions} ({questionsPercent}%)
                      </span>
                    </span>
                    <span className="harrison-section__progress" aria-hidden="true">
                      <span style={{ width: `${percent}%` }} />
                    </span>
                    <ChevronRightIcon
                      size={17}
                      style={{
                        transform: open ? "rotate(90deg)" : "none",
                        transition: "transform 150ms ease",
                        color: open ? "var(--primary)" : "var(--muted)",
                        flex: "none",
                      }}
                    />
                  </button>
                  {open && (
                    <div id={bodyId} className="harrison-section__body" role="region" aria-label={subject.title}>
                      {sectionLessons.length === 0 ? (
                        <div className="notice">
                          Todas as aulas desta seção já foram concluídas. Desmarque “Ocultar aulas já concluídas” para revisá-las.
                        </div>
                      ) : (
                        sectionLessons.map((lesson) => {
                          const number = subject.lessons.findIndex((l) => l.id === lesson.id) + 1;
                          const displayLesson = { ...lesson, content_markdown: withoutEditorialNotices(lesson.content_markdown) };
                          return (
                            <div key={lesson.id} className={`harrison-lesson${openLessonId === lesson.id ? " is-active" : ""}`}>
                              <LessonCard
                                courseId={courseId}
                                lesson={displayLesson}
                                questionsFirst={isQuestionsFirst(course.teaching_method)}
                                number={number}
                                active={openLessonId === lesson.id}
                                completed={completedIds.has(lesson.id)}
                                hideAnswered={hideAnswered}
                                resetVersion={resetVersions[lesson.id] ?? 0}
                                open={openLessonId === lesson.id}
                                onToggle={() => toggleLesson(lesson.id, subject)}
                                onComplete={(completed) => setLessonCompleted(lesson.id, completed)}
                                onRequestReset={() => setResetTarget({ id: lesson.id, title: lesson.title })}
                                onAnswerSaved={(questionId, answer) => saveAnswer(lesson.id, questionId, answer)}
                              />
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      ) : cardsMode ? (
        <StudyWorkspace
          courseId={courseId}
          subjects={course.subjects}
          subjectId={activeSubject?.id ?? ""}
          lessonId={openLessonId}
          completedIds={completedIds}
          hideAnswered={hideAnswered}
          resetVersions={resetVersions}
          layoutKey={`aprova:workspace-layout:v2:${courseId}:${user.uid}`}
          highlightsKeyPrefix={`aprova:highlights:v3:${courseId}:${user.uid}`}
          readingKey={`aprova:reading:v3:${courseId}:${user.uid}`}
          onSelectSubject={selectWorkspaceSubject}
          onSelectLesson={setOpenLessonId}
          onHideAnsweredChange={setHideAnswered}
          onComplete={setLessonCompleted}
          onRequestReset={setResetTarget}
          onAnswerSaved={saveAnswer}
          lazy={lazyCourse}
          loadedLessonIds={loadedLessonIds}
          lessonError={lessonErrors[openLessonId] ?? ""}
          onRetryLesson={() => {
            setLessonErrors((previous) => ({ ...previous, [openLessonId]: "" }));
            setLessonRetry((value) => value + 1);
          }}
        />
      ) : (
        <>
          <SubjectNavigation
            subjects={course.subjects}
            activeId={activeSubject?.id}
            onSelect={(id) => selectSubject(id, course.subjects.find((s) => s.id === id)?.lessons[0]?.id ?? "")}
            ariaLabel="Disciplinas do curso"
            itemLabel="aulas"
          />

          {activeSubject && renderSubjectContent(activeSubject, openLessonId, setOpenLessonId)}
        </>
      )}

      <ConfirmDialog
        open={resetTarget !== null}
        title={questionsFirstStudy ? "Resetar questões deste assunto?" : "Resetar questões desta aula?"}
        description={`As respostas que você já deu em "${resetTarget?.title ?? ""}" serão apagadas e as questões voltam a ficar em branco. ${questionsFirstStudy ? "Os outros assuntos" : "As outras aulas"} não são afetadas.`}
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
