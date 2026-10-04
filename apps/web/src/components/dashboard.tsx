"use client";

import Link from "next/link";
import type { User } from "firebase/auth";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { ModuleSelector } from "@/components/module-selector";
import { BookIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { ExamCountdown } from "@/components/exam-countdown";
import { ModuleProgressBar } from "@/components/module-progress-bar";
import { AnswerBalanceBar } from "@/components/answer-balance-bar";
import { getDashboard, getSubjectProgress, type DashboardStats, type SubjectProgress } from "@/lib/student-api";
import { useSelectedModule } from "@/lib/use-selected-module";
import { toUserMessage } from "@/lib/errors";

function ceilDailyGoal(remaining: number, daysUntilExam: number | null | undefined, fallback: number) {
  if (remaining <= 0) return 0;
  if (daysUntilExam == null) return fallback;
  return Math.ceil(remaining / Math.max(daysUntilExam, 1));
}

export function Dashboard({ user }: { user: User }) {
  const { modules, selectedId, select, loading: modulesLoading, error: modulesError } = useSelectedModule();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Clears the previous module's stats the instant the selection changes,
  // adjusted during render (React's documented pattern, same as
  // app-shell.tsx's sidebar reset) instead of an effect, so stale data
  // never flashes while the new module's fetch is in flight.
  const [renderedSelectedId, setRenderedSelectedId] = useState(selectedId);
  if (selectedId !== renderedSelectedId) {
    setRenderedSelectedId(selectedId);
    setStats(null);
    setSubjects([]);
  }

  // Dashboard/progress are module-scoped — wait for a module to be
  // selected instead of fetching an unscoped (all-modules-mixed) fallback.
  useEffect(() => {
    if (!selectedId) return;
    Promise.all([getDashboard(selectedId), getSubjectProgress(selectedId)])
      .then(([d, p]) => { setStats(d); setSubjects(p); })
      .catch((err) => setError(toUserMessage(err)));
  }, [selectedId]);

  // The subject-progress endpoint is the authoritative inventory shown to
  // the student: it counts every active question in each subject, including
  // questions that are not attached to a lesson_questions row. The legacy
  // dashboard aggregate can undercount those questions and, consequently,
  // suggest a daily target that would leave part of the bank unfinished.
  // Derive the visible study pace from the same subject inventory so the
  // goal always means "finish what is left by exam day" for this student.
  const hasSubjectInventory = subjects.length > 0;
  const subjectQuestionTotal = subjects.reduce((sum, subject) => sum + subject.total_questions, 0);
  const subjectAnsweredQuestions = subjects.reduce((sum, subject) => sum + subject.correct_answers + subject.wrong_answers, 0);
  const subjectCorrectAnswers = subjects.reduce((sum, subject) => sum + subject.correct_answers, 0);
  const subjectRemainingLessons = subjects.reduce((sum, subject) => sum + subject.remaining_lessons, 0);
  const answeredQuestions = hasSubjectInventory ? subjectAnsweredQuestions : (stats?.answered_questions ?? 0);
  const correctAnswers = hasSubjectInventory ? subjectCorrectAnswers : (stats?.correct_answers ?? 0);
  const remainingQuestions = hasSubjectInventory
    ? Math.max(subjectQuestionTotal - subjectAnsweredQuestions, 0)
    : (stats?.remaining_questions ?? 0);
  const remainingLessons = hasSubjectInventory ? subjectRemainingLessons : (stats?.remaining_lessons ?? 0);
  const dailyLessonGoal = ceilDailyGoal(remainingLessons, stats?.days_until_exam, stats?.daily_lesson_goal ?? 0);
  const dailyQuestionGoal = ceilDailyGoal(remainingQuestions, stats?.days_until_exam, stats?.daily_question_goal ?? 0);

  return <AppShell user={user}>
    <section className="hero">
      <div className="eyebrow">Página inicial</div>
      <h1>Escolha o que estudar.</h1>
      <p>Entre em um módulo para acessar o curso, as aulas e as questões.</p>
    </section>

    {(error || Boolean(modulesError)) && <div className="notice" style={{ marginTop: 16 }}>{modulesError ? toUserMessage(modulesError) : error}</div>}

    <section style={{ marginTop: 20 }}>
      <div className="panel-title"><h2>Módulos disponíveis</h2><span>{modules.length}</span></div>
      {!modulesLoading && modules.length === 0 ? <div className="panel">Nenhum módulo liberado para sua conta.</div> : <div className="course-grid">{modules.map((module) => <Link key={module.id} href={`/modulos/${module.slug}`} className="course-card"><div className="course-icon"><BookIcon size={22}/></div><h3>{module.name}</h3><p>{module.courses.length === 1 ? module.courses[0].title : `${module.courses.length} cursos disponíveis`}</p>{module.exam_date && <div className="stat-help" style={{ marginTop: 10 }}>Prova: {module.exam_date.split("-").reverse().join("/")}</div>}<div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Acessar módulo <span>→</span></div></Link>)}</div>}
    </section>

    {modules.length > 1 && (
      <>
        <p className="stat-help" style={{ marginTop: 20 }}>Mostrando progresso de:</p>
        <ModuleSelector modules={modules} selectedId={selectedId} onSelect={select} />
      </>
    )}

    <section className="dashboard-grid">
      <ModuleProgressBar subjects={subjects} />
      <div className="panel">
        <div className="panel-title"><h2>Prova</h2><span>{stats?.exam_date ? stats.exam_date.split("-").reverse().join("/") : "sem data"}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          <div className="notice"><div className="stat-label">Faltam</div><strong style={{ fontSize: 20 }}>{stats?.days_until_exam == null ? "—" : `${stats.days_until_exam}d`}</strong></div>
          <div className="notice"><div className="stat-label">Aulas/dia</div><strong style={{ fontSize: 20 }}>{dailyLessonGoal}</strong></div>
          <div className="notice"><div className="stat-label">Questões/dia</div><strong style={{ fontSize: 20 }}>{dailyQuestionGoal}</strong></div>
        </div>
        <div className="stat-help" style={{ marginTop: 10 }}>
          Ritmo necessário para concluir {remainingLessons} aula(s) e {remainingQuestions} questão(ões) restantes até a prova.
        </div>
      </div>
    </section>

    <section className="grid-stats">
      <article className="stat-card"><span className="stat-label">Aulas</span><div className="stat-value">{stats?.completed_lessons ?? "—"}</div><div className="stat-help">concluídas</div></article>
      <article className="stat-card"><span className="stat-label">Questões</span><div className="stat-value">{stats ? answeredQuestions : "—"}</div><div className="stat-help">{correctAnswers} acertos</div></article>
      <article className="stat-card"><span className="stat-label">Aulas pendentes</span><div className="stat-value">{stats ? remainingLessons : "—"}</div><div className="stat-help">para concluir</div></article>
      <article className="stat-card"><span className="stat-label">Aproveitamento</span><div className="stat-value">{stats && answeredQuestions > 0 ? `${((correctAnswers / answeredQuestions) * 100).toFixed(0)}%` : "—"}</div><div className="stat-help">questões respondidas</div></article>
    </section>

    <section className="dashboard-grid">
      <div className="panel">
        <div className="panel-title"><h2>Matérias</h2><span>erros × acertos</span></div>
        {subjects.map((subject) => (
          <div className="subject-row" key={subject.id}>
            <div className="subject-row-head">
              <strong>{subject.title}</strong>
              <span>{subject.correct_answers + subject.wrong_answers}/{subject.total_questions} respondidas</span>
            </div>
            <AnswerBalanceBar
              correct={subject.correct_answers}
              wrong={subject.wrong_answers}
              total={subject.total_questions}
            />
          </div>
        ))}
        {subjects.length === 0 && <div className="notice">Nenhuma matéria disponível.</div>}
      </div>
      <aside className="panel">
        <div className="panel-title"><h2>Hoje</h2><span>ritmo necessário</span></div>
        <div className="todo"><div className="todo-icon"><BookIcon size={18}/></div><div><strong>{dailyLessonGoal} aula(s)</strong><div className="stat-help">para concluir {remainingLessons} restante(s) até a prova</div></div></div>
        <div className="todo"><div className="todo-icon"><TargetIcon size={18}/></div><div><strong>{dailyQuestionGoal} questão(ões)</strong><div className="stat-help">para concluir {remainingQuestions} restante(s) até a prova</div></div></div>
        <div className="todo"><div className="todo-icon"><TimerIcon size={18}/></div><div><strong>{stats?.days_until_exam == null ? "—" : `${stats.days_until_exam} dias`}</strong><div className="stat-help">até a prova</div></div></div>
      </aside>
    </section>

    <section style={{ marginTop: 18 }}>
      <ExamCountdown examDate={stats?.exam_date} dailyLessonGoal={dailyLessonGoal} dailyQuestionGoal={dailyQuestionGoal} />
    </section>
  </AppShell>;
}
