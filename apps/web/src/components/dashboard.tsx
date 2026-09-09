"use client";

import Link from "next/link";
import type { User } from "firebase/auth";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BookIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { StudyTimer } from "@/components/study-timer";
import { apiFetch } from "@/lib/api";
import { getDashboard, getSubjectProgress, type DashboardStats, type SubjectProgress } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

type StudentModule = { id: string; name: string; slug: string; exam_date: string | null; courses: { id: string; title: string; description: string }[] };

function ProgressRing({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, value));
  return <div aria-label={`${pct.toFixed(0)}% concluído`} style={{ position: "relative", width: 86, height: 86, borderRadius: "50%", background: `conic-gradient(var(--primary) ${pct * 3.6}deg, var(--primary-soft) 0deg)`, display: "grid", placeItems: "center" }}><div style={{ width: 68, height: 68, borderRadius: "50%", background: "var(--surface)", display: "grid", placeItems: "center" }}><strong style={{ fontSize: 17 }}>{pct.toFixed(0)}%</strong></div></div>;
}

export function Dashboard({ user }: { user: User }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [modules, setModules] = useState<StudentModule[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      getDashboard(),
      getSubjectProgress(),
      apiFetch("/api/student/modules").then(async (res) => {
        if (!res.ok) throw new Error(`request failed: ${res.status}`);
        return res.json() as Promise<StudentModule[]>;
      }),
    ])
      .then(([d, p, m]) => { setStats(d); setSubjects(p); setModules(m); })
      .catch((err) => setError(toUserMessage(err)));
  }, []);

  return <AppShell user={user}>
    <section className="hero">
      <div className="eyebrow">Página inicial</div>
      <h1>Escolha o que estudar.</h1>
      <p>Entre em um módulo para acessar o curso, as aulas e as questões.</p>
    </section>

    {error && <div className="notice" style={{ marginTop: 16 }}>{error}</div>}

    <section style={{ marginTop: 20 }}>
      <div className="panel-title"><h2>Módulos disponíveis</h2><span>{modules.length}</span></div>
      {modules.length === 0 ? <div className="panel">Nenhum módulo liberado para sua conta.</div> : <div className="course-grid">{modules.map((module) => <Link key={module.id} href={`/modulos/${module.slug}`} className="course-card"><div className="course-icon"><BookIcon size={22}/></div><h3>{module.name}</h3><p>{module.courses.length === 1 ? module.courses[0].title : `${module.courses.length} cursos disponíveis`}</p>{module.exam_date && <div className="stat-help" style={{ marginTop: 10 }}>Prova: {module.exam_date.split("-").reverse().join("/")}</div>}<div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Acessar módulo <span>→</span></div></Link>)}</div>}
    </section>

    <section className="dashboard-grid">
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
      <article className="stat-card"><span className="stat-label">Aulas pendentes</span><div className="stat-value">{stats?.remaining_lessons ?? "—"}</div><div className="stat-help">para concluir</div></article>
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
      <StudyTimer examDate={stats?.exam_date} daysUntilExam={stats?.days_until_exam} dailyLessonGoal={stats?.daily_lesson_goal} dailyQuestionGoal={stats?.daily_question_goal} />
    </section>
  </AppShell>;
}
