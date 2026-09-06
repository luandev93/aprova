"use client";

import Link from "next/link";
import type { User } from "firebase/auth";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BookIcon, ChartIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { StudyTimer } from "@/components/study-timer";
import { getCourses, getDashboard, getSubjectProgress, type Course, type DashboardStats, type SubjectProgress } from "@/lib/student-api";

function ProgressRing({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, value));
  return <div aria-label={`${pct.toFixed(0)}% concluído`} style={{ position: "relative", width: 86, height: 86, borderRadius: "50%", background: `conic-gradient(var(--primary) ${pct * 3.6}deg, var(--primary-soft) 0deg)`, display: "grid", placeItems: "center" }}><div style={{ width: 68, height: 68, borderRadius: "50%", background: "var(--surface)", display: "grid", placeItems: "center" }}><strong style={{ fontSize: 17 }}>{pct.toFixed(0)}%</strong></div></div>;
}

export function Dashboard({ user }: { user: User }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getDashboard(), getSubjectProgress(), getCourses()])
      .then(([d, p, c]) => { setStats(d); setSubjects(p); setCourses(c ?? []); })
      .catch((err) => setError(String(err)));
  }, []);

  return <AppShell user={user}>
    <section className="hero">
      <div className="eyebrow">Página inicial</div>
      <h1>Seu estudo, em um só lugar.</h1>
      <p>Prazo da prova, progresso e próximas metas.</p>
    </section>

    {error && <div className="notice" style={{ marginTop: 16 }}>{error}</div>}

    <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="panel" style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <ProgressRing value={stats?.progress_percent ?? 0} />
        <div><div className="stat-label">Progresso</div><div className="stat-value" style={{ marginTop: 2 }}>{stats?.progress_percent.toFixed(0) ?? "—"}%</div><div className="stat-help">{stats?.remaining_lessons ?? 0} aulas restantes.</div></div>
      </div>
      <div className="panel">
        <div className="panel-title"><h2>Prova</h2><span>{stats?.exam_date ? stats.exam_date.split("-").reverse().join("/") : "sem data"}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          <div className="notice"><div className="stat-label">Faltam</div><strong style={{ fontSize: 20 }}>{stats?.days_until_exam == null ? "—" : `${stats.days_until_exam}d`}</strong></div>
          <div className="notice"><div className="stat-label">Aulas/dia</div><strong style={{ fontSize: 20 }}>{stats?.daily_lesson_goal ?? 0}</strong></div>
          <div className="notice"><div className="stat-label">Questões/dia</div><strong style={{ fontSize: 20 }}>{stats?.daily_question_goal ?? 0}</strong></div>
        </div>
      </div>
    </section>

    <section className="grid-stats">
      <article className="stat-card"><span className="stat-label">Aulas</span><div className="stat-value">{stats?.completed_lessons ?? "—"}</div><div className="stat-help">concluídas</div></article>
      <article className="stat-card"><span className="stat-label">Questões</span><div className="stat-value">{stats?.answered_questions ?? "—"}</div><div className="stat-help">{stats?.correct_answers ?? 0} acertos</div></article>
      <article className="stat-card"><span className="stat-label">Pendências</span><div className="stat-value">{stats?.remaining_lessons ?? "—"}</div><div className="stat-help">aulas</div></article>
      <article className="stat-card"><span className="stat-label">Aproveitamento</span><div className="stat-value">{stats && stats.answered_questions > 0 ? `${((stats.correct_answers / stats.answered_questions) * 100).toFixed(0)}%` : "—"}</div><div className="stat-help">questões respondidas</div></article>
    </section>

    <section className="dashboard-grid">
      <div className="panel">
        <div className="panel-title"><h2>Matérias</h2><span>progresso</span></div>
        {subjects.map((s) => { const pct = s.total_lessons ? s.completed_lessons / s.total_lessons * 100 : 0; return <div className="subject-row" key={s.id}><div className="subject-row-head"><strong>{s.title}</strong><span>{s.completed_lessons}/{s.total_lessons}</span></div><div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div></div>; })}
        {subjects.length === 0 && <div className="notice">Nenhuma matéria disponível.</div>}
      </div>
      <aside className="panel">
        <div className="panel-title"><h2>Hoje</h2><span>meta</span></div>
        <div className="todo"><div className="todo-icon"><BookIcon size={18}/></div><div><strong>{stats?.daily_lesson_goal ?? 0} aula(s)</strong><div className="stat-help">meta de aulas</div></div></div>
        <div className="todo"><div className="todo-icon"><TargetIcon size={18}/></div><div><strong>{stats?.daily_question_goal ?? 0} questão(ões)</strong><div className="stat-help">meta de questões</div></div></div>
        <div className="todo"><div className="todo-icon"><TimerIcon size={18}/></div><div><strong>{stats?.days_until_exam == null ? "—" : `${stats.days_until_exam} dias`}</strong><div className="stat-help">até a prova</div></div></div>
      </aside>
    </section>

    <section style={{ marginTop: 18 }}>
      <StudyTimer
        examDate={stats?.exam_date}
        daysUntilExam={stats?.days_until_exam}
        dailyLessonGoal={stats?.daily_lesson_goal}
        dailyQuestionGoal={stats?.daily_question_goal}
      />
    </section>

    <section style={{ marginTop: 24 }}>
      <div className="panel-title"><h2>Cursos</h2><span>{courses.length} disponível(is)</span></div>
      {courses.length === 0 ? <div className="notice">Nenhum curso disponível.</div> : <div className="course-grid">{courses.map((c) => <Link key={c.id} href={`/courses/${c.id}`} className="course-card"><div className="course-icon"><ChartIcon size={21}/></div><h3>{c.title}</h3><p>{c.description || "Aulas, questões e progresso."}</p></Link>)}</div>}
    </section>
  </AppShell>;
}
