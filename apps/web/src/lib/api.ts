import { signOut } from "firebase/auth";

import { getFirebaseAuth } from "@/lib/firebase";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const SESSION_REPLACED_CODE = "session_replaced";
const SESSION_REPLACED_FALLBACK_NOTICE = "Esta sessão foi encerrada porque a conta entrou em outro dispositivo.";

let handlingSessionReplaced = false;

async function handleSessionReplaced(message: string): Promise<void> {
  if (handlingSessionReplaced || typeof window === "undefined") return;
  handlingSessionReplaced = true;

  try {
    window.sessionStorage.setItem("aprova.login.notice", message);
  } catch {
    // sessionStorage may be unavailable (private mode or blocked storage).
  }

  try {
    await signOut(getFirebaseAuth());
  } catch {
    // Even if Firebase sign-out fails, the redirect prevents further use.
  }

  if (!window.location.pathname.startsWith("/login")) {
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.replace(`/login?next=${encodeURIComponent(next)}`);
  }
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error("no authenticated user");

  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (response.status === 409) {
    // The API returns session_replaced when a newer login replaced this one.
    // Read a clone so the caller still receives the original response body.
    const body = await response.clone().json().catch(() => null) as { code?: string; error?: string } | null;
    if (body?.code === SESSION_REPLACED_CODE) {
      void handleSessionReplaced(body.error?.trim() || SESSION_REPLACED_FALLBACK_NOTICE);
    }
  }

  return response;
}
