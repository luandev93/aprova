"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BookIcon, ChevronRightIcon } from "@/components/icons";
import { getSubjectProgress, type SubjectProgress } from "@/lib/student-api";
import { useAuth } from "@/components/auth-provider";

export default function SubjectsPage() {
  const { user, loading } = useAuth();
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    getSubjectProgress()
      .then(setSubjects)
      .catch((err) => setError(String(err)));
  }, [user]);

  if (loading) return <p className="p-8">Carregando...</p>;
  if (!user) return <p className="p-8">Entre para acessar suas matérias.</p>;

  return (
    <AppShell user={user}>
      <div>
        <p className="eyebrow" style={{ color: "var(--primary)" }}>Área de estudo</p>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>Matérias Disponíveis</h1>
        <p style={{ fontSize: 13, color: "var(--muted)" }}>Matérias que fazem parte dos cursos liberados para sua conta.</p>
      </div>

      {error && <div className="notice" style={{ marginTop: 16 }}>{error}</div>}

      {subjects.length === 0 ? (
        <div className="panel" style={{ marginTop: 20 }}>Nenhuma matéria disponível no momento.</div>
      ) : (
        <div className="course-grid" style={{ marginTop: 20 }}>
          {subjects.map((subject) => {
            const percentage = subject.total_lessons > 0
              ? Math.round((subject.completed_lessons / subject.total_lessons) * 100)
              : 0;
            return (
              <Link key={subject.id} href="/courses" className="course-card">
                <div className="course-icon"><BookIcon size={22} /></div>
                <h3>{subject.title}</h3>
                <p>{subject.completed_lessons} de {subject.total_lessons} aulas concluídas.</p>
                <div className="progress-bar" style={{ marginTop: 14 }}>
                  <div className="progress-fill" style={{ width: `${percentage}%` }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>
                  <span>{percentage}% concluído</span>
                  <ChevronRightIcon size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
