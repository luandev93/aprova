"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { ModuleSelector } from "@/components/module-selector";
import { ChevronRightIcon } from "@/components/icons";
import { SubjectIcon } from "@/components/subject-icon";
import { getSubjectProgress, type SubjectProgress } from "@/lib/student-api";
import { useSelectedModule } from "@/lib/use-selected-module";
import { useAuth } from "@/components/auth-provider";
import { toUserMessage } from "@/lib/errors";

export default function SubjectsPage() {
  const { user, loading } = useAuth();
  const { modules, selectedId, select, error: modulesError } = useSelectedModule();
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [error, setError] = useState("");

  // Matérias are module-scoped. The visible list is cleared immediately
  // when the user changes module, and stale in-flight requests are ignored.
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    getSubjectProgress(selectedId)
      .then((data) => {
        if (active) {
          setSubjects(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(toUserMessage(err));
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  function selectModule(moduleId: string) {
    setSubjects([]);
    setError("");
    select(moduleId);
  }

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para acessar suas matérias.</p>;

  return <AppShell user={user}>
    <div>
      <p className="eyebrow" style={{ color: "var(--primary)" }}>Área de estudo</p>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: "6px 0" }}>Matérias</h1>
      <p style={{ fontSize: 13, color: "var(--muted)" }}>Estude uma matéria isoladamente, com aula e questões.</p>
    </div>
    <ModuleSelector modules={modules} selectedId={selectedId} onSelect={selectModule} />
    {(error || Boolean(modulesError)) && <div className="notice" style={{ marginTop: 16 }}>{modulesError ? toUserMessage(modulesError) : error}</div>}
    {subjects.length === 0 ? <div className="panel" style={{ marginTop: 20 }}>Nenhuma matéria disponível.</div> : <div className="course-grid" style={{ marginTop: 20 }}>{subjects.map((subject) => {
      const percentage = subject.total_lessons > 0 ? Math.round((subject.completed_lessons / subject.total_lessons) * 100) : 0;
      const answered = subject.correct_answers + subject.wrong_answers;
      return <Link key={subject.id} href={`/materias/${subject.id}`} className="course-card"><div className="course-icon"><SubjectIcon title={subject.title} /></div><h3>{subject.title}</h3><p>{subject.total_lessons} aula(s) disponíveis.</p><div className="progress-bar" style={{ marginTop: 14 }}><div className="progress-fill" style={{ width: `${percentage}%` }} /></div>{answered > 0 && <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}><span style={{ color: "var(--success)", fontWeight: 700 }}>{subject.correct_answers} certas</span>{" · "}<span style={{ color: "var(--danger)", fontWeight: 700 }}>{subject.wrong_answers} erradas</span></p>}<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}><span>{percentage}% concluído</span><ChevronRightIcon size={15} /></div></Link>;
    })}</div>}
  </AppShell>;
}
