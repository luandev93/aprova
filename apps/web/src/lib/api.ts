import { getFirebaseAuth } from "@/lib/firebase";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error("no authenticated user");
  const token = await user.getIdToken();
  const headers = new Headers(init.headers); headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 428 && typeof window !== "undefined" && window.location.pathname !== "/aceite") {
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/aceite?next=${encodeURIComponent(next)}`);
  }
  return response;
}
