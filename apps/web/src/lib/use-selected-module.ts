"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import { useResource } from "@/lib/use-resource";

export type StudentModule = {
  id: string; name: string; slug: string; exam_date: string | null;
  courses: { id: string; title: string; description: string }[];
};

export function useSelectedModule() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [selection, setSelection] = useState<{ uid: string; id: string } | null>(null);
  const load = useCallback(async () => {
    const res = await apiFetch("/api/student/modules");
    if (!res.ok) throw new Error(`request failed: ${res.status}`);
    const modules = (await res.json() ?? []) as StudentModule[];
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(`aprova-selected-module:${uid}`); } catch { /* Optional preference. */ }
    return { modules, initialId: modules.find((item) => item.id === stored)?.id ?? modules[0]?.id ?? "" };
  }, [uid]);
  const resource = useResource(user ? `modules:${user.uid}` : null, load);
  const modules = resource.data?.modules ?? [];
  const selectedId = selection && selection.uid === uid && modules.some((item) => item.id === selection.id)
    ? selection.id : resource.data?.initialId ?? "";

  function select(id: string) {
    if (!user || !modules.some((item) => item.id === id)) return;
    setSelection({ uid: user.uid, id });
    try { window.localStorage.setItem(`aprova-selected-module:${user.uid}`, id); } catch { /* Optional preference. */ }
  }
  return { modules, selectedId, select, loading: resource.loading, error: resource.error, retry: resource.retry };
}

/**
 * Endereço de estudo de um módulo. Com um curso só, vai direto para ele:
 * escolher o módulo já é escolher o curso, sem tela repetida.
 */
export function moduleStudyHref(module: { slug: string; courses: { id: string }[] }): string {
  if (module.slug === "harrison-22e") return "/harrison-22e";
  return module.courses.length === 1 ? `/courses/${module.courses[0].id}` : `/modulos/${module.slug}`;
}
