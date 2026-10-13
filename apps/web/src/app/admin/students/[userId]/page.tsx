"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";

import { BookIcon, ChartIcon, CheckIcon, TargetIcon, TimerIcon } from "@/components/icons";
import { getAdminStudent, type AdminStudentDetail } from "@/lib/admin-api";
import { toUserMessage } from "@/lib/errors";

function formatDuration(seconds: number) {
  if (seconds < 60) return seconds > 0 ? "< 1 min" : "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}min` : `${minutes} min`;
}

function percent(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export default function AdminStudentDetailPage({ params }: PageProps<"/admin/students/[userId]">) {
  const { userId } = use(params);
  const [data, setData] = useState<AdminStudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await getAdminStudent(userId));
    } catch (caught) {
      setError(toUserMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    getAdminStudent(userId)
      .then((result) => {
        if (active) {
          setData(result);
          setError("");
        }
      })
      .catch((caught) => {
        if (active) setError(toUserMessage(caught));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [userId]);

  const days = useMemo(() => {
    const recorded = new Map((data?.by_day ?? []).map((day) => [day.date, day.seconds]));
    return Array.from({ length: 30 }, (_, index) => {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() - (29 - index));
      const key = date.toISOString().slice(0, 10);
      return { date: key, seconds: recorded.get(key) ?? 0 };
    });
  }, [data]);
  const maxDay = Math.max(1, ...days.map((day) => day.seconds));

  if (loading) return <section className="admin-state panel" aria-live="polite">Carregando detalhes do aluno...</section>;
  if (error || !data) return (
    <section className="admin-state panel" role="alert">
      <strong>Não foi possível abrir este aluno.</strong>
      <span>{error}</span>
      <div><Link href="/admin/students" className="btn-secondary">Voltar</Link> <button type="button" className="btn-primary" onClick={() => void load()}>Tentar novamente</button></div>
    </section>
  );

  const accuracy = percent(data.metrics.correct_questions, data.metrics.answered_questions);

  return (
    <div className="admin-student-detail">
      <Link href="/admin/students" className="admin-back-link">← Alunos</Link>

      <header className="admin-detail-identity">
        <div className="admin-detail-avatar">{(data.student.display_name || data.student.email).slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="eyebrow" style={{ color: "var(--primary)" }}>Detalhes do aluno</p>
          <h1>{data.student.display_name || "Nome não informado"}</h1>
          <p>{data.student.email}</p>
          <span>Cadastrado em {new Date(data.student.created_at).toLocaleDateString("pt-BR")}</span>
        </div>
      </header>

      <section className="admin-metric-grid" aria-label="Resumo do aluno">
        <article className="stat-card"><TimerIcon size={18} /><span>Tempo total</span><strong>{formatDuration(data.metrics.study_seconds_total)}</strong><small>{formatDuration(data.metrics.study_seconds_30_days)} nos últimos 30 dias</small></article>
        <article className="stat-card"><ChartIcon size={18} /><span>Últimos 7 dias</span><strong>{formatDuration(data.metrics.study_seconds_7_days)}</strong><small>{formatDuration(data.metrics.study_seconds_today)} hoje</small></article>
        <article className="stat-card"><CheckIcon size={18} /><span>Aulas concluídas</span><strong>{data.metrics.completed_lessons}</strong><small>em todos os módulos</small></article>
        <article className="stat-card"><TargetIcon size={18} /><span>Aproveitamento</span><strong>{accuracy}%</strong><small>{data.metrics.correct_questions} de {data.metrics.answered_questions} questões</small></article>
      </section>

      <section className="panel admin-study-chart">
        <div className="panel-title"><div><h2>Ritmo de estudo</h2><p>Tempo ativo registrado nos últimos 30 dias</p></div><strong>{formatDuration(data.metrics.study_seconds_30_days)}</strong></div>
        <div className="admin-bars" aria-label="Gráfico de tempo de estudo diário">
          {days.map((day) => (
            <div key={day.date} className="admin-bar-column" title={`${new Date(`${day.date}T12:00:00Z`).toLocaleDateString("pt-BR")}: ${formatDuration(day.seconds)}`}>
              <span style={{ height: `${Math.max(day.seconds ? 5 : 1, (day.seconds / maxDay) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="admin-chart-axis"><span>30 dias atrás</span><span>Hoje</span></div>
      </section>

      <section className="panel admin-modules-panel">
        <div className="panel-title"><div><h2>Módulos liberados</h2><p>Progresso por preparação contratada</p></div><span>{data.modules.length} módulo(s)</span></div>
        {data.modules.length === 0 ? <div className="admin-inline-empty">Nenhum módulo foi liberado para este aluno.</div> : (
          <div className="admin-module-list">
            {data.modules.map((module) => {
              const lessonProgress = percent(module.completed_lessons, module.total_lessons);
              const questionProgress = percent(module.answered_questions, module.total_questions);
              const moduleAccuracy = percent(module.correct_questions, module.answered_questions);
              return (
                <article key={module.id} className="admin-module-card">
                  <header><div className="admin-module-icon"><BookIcon size={18} /></div><div><h3>{module.name}</h3><span>{module.course_count} curso(s)</span></div></header>
                  <div className="admin-module-progress"><div><span>Aulas</span><strong>{module.completed_lessons}/{module.total_lessons}</strong></div><div className="progress-bar"><div className="progress-fill" style={{ width: `${lessonProgress}%` }} /></div></div>
                  <div className="admin-module-progress"><div><span>Questões</span><strong>{module.answered_questions}/{module.total_questions}</strong></div><div className="progress-bar"><div className="progress-fill" style={{ width: `${questionProgress}%` }} /></div></div>
                  <footer><span>Aproveitamento</span><strong>{moduleAccuracy}%</strong></footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <p className="admin-detail-footnote">Última atividade: {data.metrics.last_activity_at ? new Date(data.metrics.last_activity_at).toLocaleString("pt-BR") : "ainda não registrada"}. Simulados concluídos: {data.metrics.submitted_exams}.</p>
    </div>
  );
}
