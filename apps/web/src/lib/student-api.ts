import { apiFetch } from "@/lib/api";

export type Me = {
  uid: string;
  email: string;
};

// Same shape as the admin Course type (apps/web/src/lib/admin-api.ts) --
// duplicated rather than shared so the student and admin API surfaces can
// evolve independently.
export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const getMe = () => request<Me>("/api/me");
export const getCourses = () => request<Course[]>("/api/courses");
