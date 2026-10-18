import { signOut } from "firebase/auth";

import { getFirebaseAuth } from "@/lib/firebase";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

let handlingSessionReplacement = false;

async function handleSessionReplacement(response: Response): Promise<void> {
  if (response.status !== 409 || handlingSessionReplacement) return;

  const body = await response.clone().json().catch(() => null) as { code?: string } | null;
  if (body?.code !== "session_replaced") return;

  handlingSessionReplacement = true;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(
      "aprova.login.notice",
      "Sua sessão foi encerrada porque esta conta entrou em outro dispositivo. Entre novamente para continuar neste aparelho.",
    );
  }

  try {
    await signOut(getFirebaseAuth());
  } finally {
    if (typeof window !== "undefined") window.location.replace("/login");
  }
}

/** Calls the APROVA API, attaching the current user's Firebase ID token. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error("no authenticated user");
  }

  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  await handleSessionReplacement(response);
  return response;
}
