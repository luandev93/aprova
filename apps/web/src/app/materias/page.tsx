"use client";

import Link from "next/link";
import { useCallback } from "react";
import { AppShell } from "@/components/app-shell";
import { LoadingScreen } from "@/components/loading-screen";
import { ModuleSelector } from "@/components/module-selector";
import { PageHeading } from "@/components/page-heading";
import { ResourceState } from "@/components/resource-state";
import { ChevronRightIcon } from "@/components/icons";
import { SubjectIcon } from "@/components/subject-icon";
import { getSubjectProgress } from "@/lib/student-api";
import { useSelectedModule } from "@/lib/use-selected-module";
import { useResource } from "@/lib/use-resource";
import { useAuth } from "@/components/auth-provider";
import { toUserMessage } from "@/lib/errors";

export default function SubjectsPage() {
  const { user, loading } = useAuth();
  const modulesState = useSelectedModule();
  const { modules, selectedId, select } = modulesState;
  const load = useCallback(() => getSubjectProgress(selectedId), [selectedId]);
  const resource = useResource(user && selectedId ? `subjects:${user.uid}:${selectedId}` : null, load);
  if (loading) return <LoadingScreen />;
  if (!user) return <main id="main-content" className="page-content"><ResourceState title="Entre para acessar suas matérias" href="/login" action="Entrar" /></main>;
  const subjects = resource.data ?? [];
  const error = modulesState.error ?? resource.error;
  const selectedModule = modules.find((module) => module.id === selectedId);
  return <AppShell user={user}>
    <PageHeading title="Matérias" description={selectedModule ? `Aulas e questões de ${selectedModule.name}.` : "Escolha uma matéria para estudar e revisar suas respostas."} />
    <ModuleSelector modules={modules} selectedId={selectedId} onSelect={select} />
    {modulesState.loading || resource.loading ? <ResourceState loading title="Carregando suas matérias" /> : error ? <ResourceState title="Não foi possível carregar as matérias" description={toUserMessage(error)} onRetry={modulesState.error ? modulesState.retry : resource.retry} /> : subjects.length === 0 ? <ResourceState title="Nenhuma matéria disponível neste módulo" description="Confira seus módulos liberados ou consulte a central de ajuda." href="/" action="Ver meus módulos" /> : <div className="course-grid">{subjects.map((subject) => {
      const percentage = subject.total_lessons > 0 ? Math.min(100, Math.round(subject.completed_lessons / subject.total_lessons * 100)) : 0;
      const answered = subject.correct_answers + subject.wrong_answers;
      return <Link key={subject.id} href={`/materias/${subject.id}`} className="course-card"><div className="course-icon"><SubjectIcon title={subject.title} /></div><h2 className="course-card-title">{subject.title}</h2><p>{subject.total_lessons} aulas disponíveis.</p><div className="progress-bar" style={{ marginTop: 14 }} role="progressbar" aria-label={`Aulas de ${subject.title}`} aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}><div className="progress-fill" style={{ width: `${percentage}%` }} /></div>{answered > 0 && <p className="course-answer-summary"><span>{subject.correct_answers} acertos</span>{" · "}<span>{subject.wrong_answers} erros</span></p>}<span className="course-card-action"><span>{percentage}% concluído</span><ChevronRightIcon size={15} /></span></Link>;
    })}</div>}
  </AppShell>;
}
