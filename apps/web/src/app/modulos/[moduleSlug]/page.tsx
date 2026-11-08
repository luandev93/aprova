"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { BookIcon, ChevronRightIcon } from "@/components/icons";
import { apiFetch } from "@/lib/api";
import { toUserMessage, UserFacingError } from "@/lib/errors";

type Module = { id: string; name: string; slug: string; exam_date: string | null; courses: { id: string; title: string; description: string }[] };

export default function ModulePage({ params }: PageProps<"/modulos/[moduleSlug]">) {
  const { moduleSlug } = use(params);
  const { user, loading } = useAuth();
  const [module, setModule] = useState<Module | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    apiFetch("/api/student/modules")
      .then(async (res) => {
        if (!res.ok) throw new Error(`request failed: ${res.status}`);
        const modules = await res.json() as Module[];
        const found = modules.find((item) => item.slug === moduleSlug);
        if (!found) throw new UserFacingError("Módulo não encontrado ou não liberado.");
        setModule(found);
      })
      .catch((err) => setError(toUserMessage(err)));
  }, [moduleSlug, user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;

  return <AppShell user={user}>
    <div>
      <Link href="/" style={{ fontSize: 12, textDecoration: "underline" }}>← Página inicial</Link>
      <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Módulo</p>
      <h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{module?.name ?? "Carregando módulo..."}</h1>
      {module?.exam_date && <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Prova: {module.exam_date.split("-").reverse().join("/")}</p>}
    </div>

    {error && <div className="notice" style={{ marginTop: 18 }}>{error}</div>}

    {module && <section style={{ marginTop: 22 }}>
      <div className="panel-title"><h2>Cursos</h2><span>{module.courses.length}</span></div>
      {module.courses.length === 0 ? <div className="panel">Este módulo ainda não possui curso publicado.</div> : <div className="course-grid">{module.courses.map((course) => <Link key={course.id} href={moduleSlug === "harrison-22e" ? "/harrison-22e" : `/courses/${course.id}`} className="course-card"><div className="course-icon"><BookIcon size={22}/></div><h3>{course.title}</h3><p>{course.description || "Aulas seguidas de questões."}</p><div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Entrar no curso <ChevronRightIcon size={15}/></div></Link>)}</div>}
    </section>}
  </AppShell>;
}
