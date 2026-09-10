"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";

export type StudentModule = {
  id: string;
  name: string;
  slug: string;
  exam_date: string | null;
  courses: { id: string; title: string; description: string }[];
};

const STORAGE_KEY = "aprova-selected-module";

/**
 * Fetches the student's modules and tracks which one is "active" for
 * pages that show module-scoped data (dashboard, matérias) — an account
 * with more than one module needs to pick one, not silently mix figures
 * from all of them. The choice persists in localStorage so it carries over
 * between the home page and /materias instead of resetting per page.
 */
export function useSelectedModule() {
  const { user } = useAuth();
  const [modules, setModules] = useState<StudentModule[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch("/api/student/modules")
      .then(async (res) => {
        if (!res.ok) throw new Error(`request failed: ${res.status}`);
        return res.json() as Promise<StudentModule[]>;
      })
      .then((data) => {
        if (!active) return;
        setModules(data);
        const stored = window.localStorage.getItem(STORAGE_KEY);
        const valid = data.find((m) => m.id === stored);
        setSelectedId(valid ? valid.id : (data[0]?.id ?? ""));
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function select(id: string) {
    setSelectedId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Private browsing / storage disabled — the selection just won't
      // survive a reload, nothing else depends on it.
    }
  }

  return { modules, selectedId, select, loading, error };
}
