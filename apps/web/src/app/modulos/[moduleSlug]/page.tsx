"use client";

import Link from "next/link";
import { use, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { useResource } from "@/lib/use-resource";
import { ResourceState } from "@/components/resource-state";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { ChevronRightIcon } from "@/components/icons";
import { ProfessionIcon } from "@/components/profession-icon";
import { apiFetch } from "@/lib/api";
import { isUpcomingExamDate, moduleStudyHref } from "@/lib/use-selected-module";
import { withoutEditorialNotices } from "@/lib/editorial-notices";
import { toUserMessage, UserFacingError } from "@/lib/errors";

type Module = { id: string; name: string; slug: string; exam_date: string | null; courses: { id: string; title: string; description: string }[] };

export default function ModulePage({ params }: PageProps<"/modulos/[moduleSlug]">) {
  const { moduleSlug } = use(params);
  const { user, loading } = useAuth();
  const load = useCallback(async () => {
    const res = await apiFetch("/api/student/modules");
    if (!res.ok) throw new Error(`request failed: ${res.status}`);
    const modules = await res.json() as Module[];
    const found = modules.find((item) => item.slug === moduleSlug);
    if (!found) throw new UserFacingError("Módulo não encontrado ou não liberado.");
    return found;
  }, [moduleSlug]);
  const resource = useResource(user ? `selectedModule:${user.uid}:${moduleSlug}` : null, load);
  const selectedModule = resource.data ?? null;
  const router = useRouter();
  // Módulo com um curso só: abre o curso direto, sem pedir a escolha de novo.
  const directHref = selectedModule && selectedModule.courses.length === 1 ? moduleStudyHref(selectedModule) : null;
  useEffect(() => {
    if (directHref) router.replace(directHref);
  }, [directHref, router]);

  if (loading) return <LoadingScreen />;
  if (!user) return <p className="p-8">Entre para estudar.</p>;
  if (directHref) return <LoadingScreen />;

  const professionText = selectedModule ? selectedModule.courses.map((course) => course.title).join(" ") : "";

  return <AppShell user={user}>
    <section
      className="panel"
      style={{
        position: "relative",
        overflow: "hidden",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        gap: 24,
        alignItems: "center",
        minHeight: 180,
        padding: "24px 26px",
      }}
    >
      <div style={{ position: "relative", zIndex: 1 }}>
        <Link href="/" style={{ fontSize: 12, textDecoration: "underline" }}>← Página inicial</Link>
        <p className="eyebrow" style={{ color: "var(--primary)", marginTop: 18 }}>Módulo</p>
        <h1 style={{ fontSize: 32, fontWeight: 900, margin: "5px 0" }}>{selectedModule?.name ?? "Carregando módulo..."}</h1>
        {isUpcomingExamDate(selectedModule?.exam_date) && <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>Prova: {selectedModule!.exam_date!.split("-").reverse().join("/")}</p>}
      </div>

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: 18,
          top: 24,
          opacity: 0.08,
          pointerEvents: "none",
          width: 126,
          height: 126,
          borderRadius: 28,
          display: "grid",
          placeItems: "center",
          background: "var(--primary-soft)",
          color: "var(--primary)",
          boxShadow: "inset 0 0 0 1px var(--line)",
        }}
      >
        <ProfessionIcon slug={selectedModule?.slug ?? moduleSlug} name={selectedModule?.name ?? moduleSlug} courseTitle={professionText} size={82} />
      </div>
    </section>

    {resource.loading && <ResourceState loading title="Carregando o módulo" />}
    {Boolean(resource.error) && <ResourceState title="Não foi possível abrir este módulo" description={toUserMessage(resource.error)} onRetry={resource.retry} href="/" action="Ver meus módulos" />}

    {selectedModule && <section style={{ marginTop: 22 }}>
      <div className="panel-title"><h2>Cursos</h2><span>{selectedModule.courses.length}</span></div>
      {selectedModule.courses.length === 0 ? <div className="panel">Este módulo ainda não possui curso publicado.</div> : <div className="course-grid">{selectedModule.courses.map((course) => <Link key={course.id} href={moduleSlug === "harrison-22e" ? "/harrison-22e" : `/courses/${course.id}`} className="course-card"><div className="course-icon"><ProfessionIcon slug={selectedModule.slug} name={selectedModule.name} courseTitle={course.title} size={24}/></div><h3>{course.title}</h3><p>{withoutEditorialNotices(course.description) || "Questões comentadas e acompanhamento do progresso."}</p><div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 14, fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>Entrar no curso <ChevronRightIcon size={15}/></div></Link>)}</div>}
    </section>}
  </AppShell>;
}

