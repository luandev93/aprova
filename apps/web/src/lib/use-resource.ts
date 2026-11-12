"use client";

import { useEffect, useState } from "react";

// Read-only resource owner. Key includes account/module identity; stale or
// unmounted requests cannot replace the current view. Retry is explicit.
export function useResource<T>(key: string | null, load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string; attempt: number; data?: T; error?: unknown;
  } | null>(null);

  useEffect(() => {
    if (!key) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      active = false;
      setResult({ key, attempt, error: new Error("request timeout") });
    }, 25000);
    Promise.resolve().then(load).then(
      (data) => {
        if (active) setResult({ key, attempt, data });
      },
      (error: unknown) => {
        if (active) setResult({ key, attempt, error });
      },
    ).finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [key, attempt, load]);

  const current = result?.key === key && result?.attempt === attempt ? result : null;
  return {
    data: key ? current?.data : undefined,
    error: key ? current?.error : undefined,
    loading: Boolean(key && !current),
    retry: () => setAttempt((value) => value + 1),
  };
}
