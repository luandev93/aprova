"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { PageHeading } from "@/components/page-heading";
import { ResourceState } from "@/components/resource-state";
import { BookIcon, ChevronRightIcon } from "@/components/icons";
import { getCourses } from "@/lib/student-api";
import { withoutEditorialNotices } from "@/lib/editorial-notices";
import { useResource } from "@/lib/use-resource";
import { toUserMessage } from "@/lib/errors";

export default function CoursesPage() {
  const { user, loading } = useAuth();
  const resource = useResource(user ? `courses:${user.uid}` : null, getCourses);
  const router = useRouter();
  // Um curso só: entra direto nele, sem a tela repetida de escolha.
  const only = resource.data?.length === 1 ? resource.data[0] : null;
  const directHref = only ? (only.slug === "harrison-22e-medicina" ? "/harrison-22e" : `/courses/${only.id}`) : null;
  useEffect(() => {
    if (directHref) router.replace(directHref);
  }, [directHref, router]);
  if (loading || directHref) return <LoadingScreen />;
  if (!user) return <main id="main-content" className="page-content"><ResourceState title="Entre para acessar seus cursos" href="/login" action="Entrar" /></main>;
  const courses = resource.data ?? [];
  return <AppShell user={user}>
    <PageHeading title="Meus cursos" description="Escolha seu preparatório e treine por matéria, assunto e questões." />
    {resource.loading ? <ResourceState loading title="Carregando seus cursos" /> : resource.error ? <ResourceState title="Não foi possível carregar os cursos" description={toUserMessage(resource.error)} onRetry={resource.retry} /> : courses.length === 0 ? <ResourceState title="Nenhum curso liberado ainda" description="Confira se está na conta da compra. A central de ajuda explica como verificar seu acesso." href="/ajuda" /> : <div className="course-grid">{courses.map((course) => <Link key={course.id} href={course.slug === "harrison-22e-medicina" ? "/harrison-22e" : `/courses/${course.id}`} className="course-card"><div className="course-icon"><BookIcon size={22} /></div><h2 className="course-card-title">{course.title}</h2><p>{withoutEditorialNotices(course.description) || "Teoria, questões e acompanhamento do progresso."}</p><span className="course-card-action">Entrar no curso <ChevronRightIcon size={15} /></span></Link>)}</div>}
  </AppShell>;
}
