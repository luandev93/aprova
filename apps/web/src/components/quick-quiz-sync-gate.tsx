"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { LoadingScreen } from "@/components/loading-screen";

const STORAGE_KEY = "aprova:portuguese-quiz:v2";
const QUIZ_KEY = "portuguese-v2";

type AnswerRecord = { id: string; answer: boolean };
type QuizState = {
  cycleSeen: string[];
  history: AnswerRecord[];
  baseCorrect: number;
  baseWrong: number;
  activeId: string | null;
};

const EMPTY: QuizState = { cycleSeen: [], history: [], baseCorrect: 0, baseWrong: 0, activeId: null };

function parseState(value: unknown): QuizState {
  const raw = value && typeof value === "object" ? value as Partial<QuizState> : {};
  return {
    cycleSeen: Array.isArray(raw.cycleSeen) ? raw.cycleSeen.filter((id): id is string => typeof id === "string") : [],
    history: Array.isArray(raw.history) ? raw.history.filter((item): item is AnswerRecord => Boolean(item) && typeof item === "object" && typeof (item as AnswerRecord).id === "string" && typeof (item as AnswerRecord).answer === "boolean") : [],
    baseCorrect: Number.isFinite(raw.baseCorrect) ? Number(raw.baseCorrect) : 0,
    baseWrong: Number.isFinite(raw.baseWrong) ? Number(raw.baseWrong) : 0,
    activeId: typeof raw.activeId === "string" ? raw.activeId : null,
  };
}

function localState(): QuizState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parseState(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function progressScore(state: QuizState) {
  return state.baseCorrect + state.baseWrong + state.history.length;
}

function mergeState(local: QuizState, remote: QuizState): QuizState {
  const localBase = local.baseCorrect + local.baseWrong;
  const remoteBase = remote.baseCorrect + remote.baseWrong;
  if (localBase !== remoteBase) return localBase > remoteBase ? local : remote;

  const history = new Map<string, AnswerRecord>();
  for (const item of remote.history) history.set(item.id, item);
  for (const item of local.history) history.set(item.id, item);
  const cycleSeen = Array.from(new Set([...remote.cycleSeen, ...local.cycleSeen]));
  return {
    cycleSeen,
    history: Array.from(history.values()),
    baseCorrect: Math.max(local.baseCorrect, remote.baseCorrect),
    baseWrong: Math.max(local.baseWrong, remote.baseWrong),
    activeId: progressScore(local) >= progressScore(remote) ? local.activeId : remote.activeId,
  };
}

async function fetchRemote(): Promise<QuizState> {
  const res = await apiFetch(`/api/student/quick-quiz/${QUIZ_KEY}`);
  if (!res.ok) throw new Error(`quick quiz sync ${res.status}`);
  const body = await res.json() as { state?: unknown };
  return parseState(body.state);
}

async function saveRemote(state: QuizState) {
  const res = await apiFetch(`/api/student/quick-quiz/${QUIZ_KEY}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state }),
  });
  if (!res.ok) throw new Error(`quick quiz save ${res.status}`);
}

export function QuickQuizSyncGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const local = localState();
        const remote = await fetchRemote();
        const merged = mergeState(local, remote);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        if (JSON.stringify(merged) !== JSON.stringify(remote)) await saveRemote(merged);
      } catch (error) {
        console.warn("Quick quiz sync unavailable; using local progress.", error);
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let last = window.localStorage.getItem(STORAGE_KEY) ?? "";
    const timer = window.setInterval(() => {
      const current = window.localStorage.getItem(STORAGE_KEY) ?? "";
      if (!current || current === last) return;
      last = current;
      try {
        void saveRemote(parseState(JSON.parse(current)));
      } catch {
        // Keep local progress if storage is malformed or network is unavailable.
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [ready]);

  if (!ready) return <LoadingScreen label="Sincronizando seu progresso..." />;
  return <>{children}</>;
}
