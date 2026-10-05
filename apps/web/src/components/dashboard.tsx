"use client";

import Link from "next/link";
import type { User } from "firebase/auth";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { ModuleSelector } from "@/components/module-selector";
import { BookIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { ProfessionIcon } from "@/components/profession-icon";
import { FoxRunningMark } from "@/components/fox-line-art";
import { ExamCountdown } from "@/components/exam-countdown";
import { ModuleProgressBar } from "@/components/module-progress-bar";
import { StudyLevelCard } from "@/components/study-level-card";
import { SoundPreferenceToggle } from "@/components/sound-preference-toggle";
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

  const [renderedSelectedId, setRenderedSelectedId] = useState(selectedId);
  if (selectedId !== renderedSelectedId) {
    setRenderedSelectedId(selectedId);
    setStats(null);
    setSubjects([]);
  }

  useEffect(() => {
    if (!selectedId) return;
    Promise.all([getDashboard(selectedId), getSubjectProgress(selectedId)])
      .then(([d, p]) => { setStats(d); setSubjects(p); })
      .catch((err) => setError(toUserMessage(err)));
  }, [selectedId]);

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
  const selectedModule = modules.find((module) => module.id === selectedId) ?? null;
  const selectedProfessionText = selectedModule
    ? `${selectedModule.slug} ${selectedModule.name} ${selectedModule.courses.map((course) => course.title).join(" ")}`
    : "";

  return <AppShell user={user}>
    <section className="hero" style={{ minHeight: 128 }}>
      <div style={{ position: "relative", zIndex: 2, paddingRight: "clamp(78px,23vw,300px)" }}>
        <div className="eyebrow">Página inicial</div>
        <h1>Escolha o que estudar.</h1>
        <p>Entre em um módulo para acessar o curso, as aulas e as questões.</p>
      </div>
      <FoxRunningMark
        style={{
          position: "absolute",
          right: 16,
          bottom: -5,
          width: "clamp(145px,24vw,280px)",
          height: "auto",
          color: "rgba(255,255,255,.94)",
          zIndex: 1,
        }}
      />
    </section>

    {(error || Boolean(modulesError)) && <div className="notice" style={{ marginTop: 16 }}>{modulesError ? toUserMessage(modulesError) : error}</div>}

    <section style={{ marginTop: 20 }}>
      <div className="panel-title"><h2>Módulos disponíveis</h2><span>{modules.length}</span></div>
      {!modulesLoading && modules.length === 0 ? <div className="panel">Nenhum módulo liberado para sua conta.</div> : <div className="course-grid">{modules.map((module) => <Link key={module.id} href={`/modulos/${module.slug}`} className="course-card"><div className="course-icon"><ProfessionIcon slug={module.slug} name={module.name} courseTitle={module.courses.map((course) => course.title).join(" ")} size={24}/></div><h3>{module.name}</h3><p>{module.courses.length === 1 ? module.courses[0].title : `${module.courses.length} cursos disponíveis`}</p>{module.exam_date && <div className="stat-help" style={{ marginTop: 10 }}>Prova: {module.exam_date.split("-").reverse().join("/")}</div>}<div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Acessar módulo <span>→</span></div></Link>)}</div>}
    </section>

    {modules.length > 1 && (
      <>
        <p className="stat-help" style={{ marginTop: 20 }}>Mostrando progresso de:</p>
        <ModuleSelector modules={modules} selectedId={selectedId} onSelect={select} />
      </>
    )}

    <section className="dashboard-grid">
      <ModuleProgressBar subjects={subjects} />
      <StudyLevelCard subjects={subjects} professionText={selectedProfessionText} />
    </section>

    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
      <SoundPreferenceToggle variant="surface" />
    </div>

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
