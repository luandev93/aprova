import { apiFetch } from "@/lib/api";

export type AccessUser = { id: string; email: string; display_name: string; role: string };
export type AccessCourse = { id: string; title: string; is_published: boolean };
export type AccessModule = { id: string; name: string; slug: string; is_active: boolean; enabled: boolean; courses: AccessCourse[] };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error ?? `request failed: ${res.status}`); }
  return res.json() as Promise<T>;
}
export const listAccessUsers = () => request<AccessUser[]>("/api/admin/access/users");
export const getUserModules = (userId: string) => request<AccessModule[]>(`/api/admin/access/users/${userId}/modules`);
export const setUserModules = (userId: string, moduleIds: string[]) => request<{ok:boolean}>(`/api/admin/access/users/${userId}/modules`, {method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({module_ids:moduleIds})});
