"use client";

import Link from "next/link";
import type { User } from "firebase/auth";
import { useCallback } from "react";
import { AppShell } from "@/components/app-shell";
import { ModuleSelector } from "@/components/module-selector";
import { BookIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { ProfessionIcon } from "@/components/profession-icon";
import { FoxRunningMark } from "@/components/fox-line-art";
import { ModuleProgressBar } from "@/components/module-progress-bar";
import { PortugueseQuizCard } from "@/components/portuguese-quiz-card";
import { SoundPreferenceToggle } from "@/components/sound-preference-toggle";
import { AnswerBalanceBar } from "@/components/answer-balance-bar";
import { getDashboard, getSubjectProgress, type DashboardStats, type SubjectProgress } from "@/lib/student-api";
import { isQuestionsFirstModule } from "@/lib/module-progress";
import { isUpcomingExamDate, moduleStudyHref, useSelectedModule } from "@/lib/use-selected-module";
import { useResource } from "@/lib/use-resource";
import { ResourceState } from "@/components/resource-state";
import { toUserMessage } from "@/lib/errors";

function ceilDailyGoal(remaining: number, daysUntilExam: number | null | undefined, fallback: number) {
  if (remaining <= 0) return 0;
  if (daysUntilExam == null || daysUntilExam <= 0) return fallback;
  return Math.ceil(remaining / Math.max(daysUntilExam, 1));
}

export function Dashboard({ user }: { user: User }) {
  const { modules, selectedId, select, loading: modulesLoading, error: modulesError, retry: retryModules } = useSelectedModule();
  const load = useCallback(async () => {
    const [stats, subjects] = await Promise.all([getDashboard(selectedId), getSubjectProgress(selectedId)]);
    return { stats, subjects: subjects ?? [] };
  }, [selectedId]);
  const resource = useResource(selectedId ? `dashboard:${user.uid}:${selectedId}` : null, load);
  const stats: DashboardStats | null = resource.data?.stats ?? null;
  const subjects: SubjectProgress[] = resource.data?.subjects ?? [];
  const selectedModule = modules.find((module) => module.id === selectedId);
  const studyHref = selectedModule ? moduleStudyHref(selectedModule) : null;
  const progressReady = Boolean(resource.data);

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
  // Método APROVADO: não há aula antes das questões, então o painel fala só de questões.
  const questionsFirst = isQuestionsFirstModule(subjects);
  const examAhead = stats?.days_until_exam != null && stats.days_until_exam > 0;

  return <AppShell user={user}>
    <section className="hero" style={{ minHeight: 128 }}>
      <div style={{ position: "relative", zIndex: 2, paddingRight: "clamp(78px,23vw,300px)" }}>
        <div className="eyebrow">Página inicial</div>
        <h1>Seu próximo passo começa aqui.</h1>
        <p>{selectedModule ? `Continue sua preparação em ${selectedModule.name}.` : "Escolha seu módulo, estude e acompanhe sua evolução."}</p>
        <div className="dashboard-hero-actions">
          {studyHref && <Link href={studyHref} className="btn-secondary">Ir para o estudo →</Link>}
          <Link href="/ajuda#pagina-inicial" className="dashboard-hero-help">Entender o painel</Link>
        </div>
      </div>
      <FoxRunningMark
        tone="white"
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




    <section style={{ marginTop: 18 }}>
      <div className="panel-title"><h2>Módulos disponíveis</h2><span>{modules.length}</span></div>
      {modulesLoading ? <ResourceState loading title="Carregando seus módulos" description="Buscando os preparatórios liberados para sua conta." /> : modulesError ? <ResourceState title="Não foi possível carregar seus módulos" description={toUserMessage(modulesError)} onRetry={retryModules} /> : modules.length === 0 ? <ResourceState title="Seu primeiro módulo aparecerá aqui" description="Se você já adquiriu acesso, confira a conta utilizada e consulte a central de ajuda." href="/ajuda" /> : <div className="course-grid">{modules.map((module) => <Link key={module.id} href={moduleStudyHref(module)} className="course-card"><div className="course-icon"><ProfessionIcon slug={module.slug} name={module.name} courseTitle={module.courses.map((course) => course.title).join(" ")} size={24}/></div><h3>{module.name}</h3><p>{module.courses.length === 1 ? module.courses[0].title : `${module.courses.length} cursos disponíveis`}</p>{isUpcomingExamDate(module.exam_date) && <div className="stat-help" style={{ marginTop: 10 }}>Prova: {module.exam_date.split("-").reverse().join("/")}</div>}<div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Acessar módulo <span>→</span></div></Link>)}</div>}
    </section>

    {modules.length > 1 && (
      <>
        <p className="stat-help" style={{ marginTop: 20 }}>Mostrando progresso de:</p>
        <ModuleSelector modules={modules} selectedId={selectedId} onSelect={select} />
      </>
    )}

    <section className="dashboard-grid">
      <div>
        {selectedModule && <p className="dashboard-context">Progresso de <strong>{selectedModule.name}</strong></p>}
        {modulesLoading || resource.loading ? <ResourceState loading title="Carregando seu progresso" description="Aulas e respostas deste módulo." /> : resource.error ? <ResourceState title="Seu progresso não pôde ser carregado" description={toUserMessage(resource.error)} onRetry={resource.retry} /> : subjects.length > 0 ? <ModuleProgressBar subjects={subjects} activityProgress={selectedModule?.slug === "pmpe-qom-clinica-geral-2026"} /> : <ResourceState title="Progresso ainda indisponível" description="As matérias aparecerão aqui quando o conteúdo do módulo estiver disponível." />}
      </div>
      <PortugueseQuizCard />
    </section>

    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
      <SoundPreferenceToggle variant="surface" />
    </div>

    {progressReady && <>
    <section className="grid-stats" aria-label="Resumo do módulo selecionado">
      {questionsFirst ? <>
        <article className="stat-card"><span className="stat-label">Questões</span><div className="stat-value">{stats ? answeredQuestions : "—"}</div><div className="stat-help">respondidas</div></article>
        <article className="stat-card"><span className="stat-label">Acertos</span><div className="stat-value">{stats ? correctAnswers : "—"}</div><div className="stat-help">{stats ? `${answeredQuestions - correctAnswers} erros` : "—"}</div></article>
        <article className="stat-card"><span className="stat-label">Questões restantes</span><div className="stat-value">{stats ? remainingQuestions : "—"}</div><div className="stat-help">para praticar</div></article>
      </> : <>
        <article className="stat-card"><span className="stat-label">Aulas</span><div className="stat-value">{stats?.completed_lessons ?? "—"}</div><div className="stat-help">concluídas</div></article>
        <article className="stat-card"><span className="stat-label">Questões</span><div className="stat-value">{stats ? answeredQuestions : "—"}</div><div className="stat-help">{correctAnswers} acertos</div></article>
        <article className="stat-card"><span className="stat-label">Aulas pendentes</span><div className="stat-value">{stats ? remainingLessons : "—"}</div><div className="stat-help">para concluir</div></article>
      </>}
      <article className="stat-card"><span className="stat-label">Aproveitamento</span><div className="stat-value">{stats && answeredQuestions > 0 ? `${((correctAnswers / answeredQuestions) * 100).toFixed(0)}%` : "—"}</div><div className="stat-help">de acertos nas respondidas</div></article>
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
        <div className="panel-title"><h2>Plano de estudo</h2><span>{examAhead ? "ritmo até a prova" : "prática"}</span></div>
        {!questionsFirst && <div className="todo"><div className="todo-icon"><BookIcon size={18}/></div><div><strong>{examAhead ? `${dailyLessonGoal} aula(s) por dia` : `${remainingLessons} aula(s)`}</strong><div className="stat-help">{examAhead ? `para concluir ${remainingLessons} restantes até a prova` : "restantes para revisar"}</div></div></div>}
        <div className="todo"><div className="todo-icon"><TargetIcon size={18}/></div><div><strong>{examAhead ? `${dailyQuestionGoal} questão(ões) por dia` : `${remainingQuestions} questão(ões)`}</strong><div className="stat-help">{examAhead ? `para concluir ${remainingQuestions} restantes até a prova` : "restantes para praticar"}</div></div></div>
        {examAhead && <div className="todo"><div className="todo-icon"><TimerIcon size={18}/></div><div><strong>{`${stats?.days_until_exam} dias`}</strong><div className="stat-help">data oficial da prova</div></div></div>}
      </aside>
    </section>

    </>}

  </AppShell>;
}

