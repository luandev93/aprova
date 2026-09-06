import { apiFetch } from "@/lib/api";

export type Me = {
  uid: string;
  email: string;
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type StudyQuestionOption = {
  id: string;
  body: string;
  position: number;
};

export type StudyQuestion = {
  id: string;
  statement: string;
  options: StudyQuestionOption[];
};

export type StudyLesson = {
  id: string;
  title: string;
  position: number;
  content_markdown: string;
  questions: StudyQuestion[];
};

export type StudySubject = {
  id: string;
  title: string;
  position: number;
  lessons: StudyLesson[];
};

export type StudyCourse = {
  id: string;
  title: string;
  slug: string;
  description: string;
  subjects: StudySubject[];
};

export type StudyAnswer = {
  correct: boolean;
  selected_position: number;
  correct_option_position: number;
  explanation: string;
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
export const getStudyCourse = (courseId: string) =>
  request<StudyCourse>(`/api/courses/${courseId}`);

export const submitStudyAnswer = (courseId: string, questionId: string, optionPosition: number) =>
  request<StudyAnswer>(`/api/courses/${courseId}/questions/${questionId}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ option_position: optionPosition }),
  });
