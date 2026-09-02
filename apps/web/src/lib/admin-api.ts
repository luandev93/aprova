import { apiFetch } from "@/lib/api";

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Subject = {
  id: string;
  course_id: string;
  title: string;
  position: number;
  created_at: string;
  updated_at: string;
};

export type QuestionOption = {
  id?: string;
  body: string;
  is_correct: boolean;
  position: number;
};

export type Question = {
  id: string;
  subject_id: string;
  statement: string;
  explanation: string;
  options: QuestionOption[];
  created_at: string;
  updated_at: string;
};

export type Plan = {
  id: string;
  name: string;
  slug: string;
  price_cents: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `request failed: ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

function json(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

// Courses

export const listCourses = () => request<Course[]>("/api/admin/courses");
export const getCourse = (id: string) => request<Course>(`/api/admin/courses/${id}`);
export const createCourse = (input: Omit<Course, "id" | "created_at" | "updated_at">) =>
  request<Course>("/api/admin/courses", json(input));
export const updateCourse = (id: string, input: Omit<Course, "id" | "created_at" | "updated_at">) =>
  request<Course>(`/api/admin/courses/${id}`, { ...json(input), method: "PUT" });
export const deleteCourse = (id: string) =>
  request<void>(`/api/admin/courses/${id}`, { method: "DELETE" });

// Subjects

export const listSubjects = (courseId: string) =>
  request<Subject[]>(`/api/admin/courses/${courseId}/subjects`);
export const createSubject = (courseId: string, input: { title: string; position: number }) =>
  request<Subject>(`/api/admin/courses/${courseId}/subjects`, json(input));
export const getSubject = (courseId: string, subjectId: string) =>
  request<Subject>(`/api/admin/courses/${courseId}/subjects/${subjectId}`);
export const updateSubject = (
  courseId: string,
  subjectId: string,
  input: { title: string; position: number },
) => request<Subject>(`/api/admin/courses/${courseId}/subjects/${subjectId}`, { ...json(input), method: "PUT" });
export const deleteSubject = (courseId: string, subjectId: string) =>
  request<void>(`/api/admin/courses/${courseId}/subjects/${subjectId}`, { method: "DELETE" });

// Questions

const questionsBase = (courseId: string, subjectId: string) =>
  `/api/admin/courses/${courseId}/subjects/${subjectId}/questions`;

export const listQuestions = (courseId: string, subjectId: string) =>
  request<Question[]>(questionsBase(courseId, subjectId));

export const createQuestion = (
  courseId: string,
  subjectId: string,
  input: { statement: string; explanation: string; options: QuestionOption[] },
) => request<Question>(questionsBase(courseId, subjectId), json(input));

export const updateQuestion = (
  courseId: string,
  subjectId: string,
  questionId: string,
  input: { statement: string; explanation: string; options: QuestionOption[] },
) =>
  request<Question>(`${questionsBase(courseId, subjectId)}/${questionId}`, {
    ...json(input),
    method: "PUT",
  });

export const deleteQuestion = (courseId: string, subjectId: string, questionId: string) =>
  request<void>(`${questionsBase(courseId, subjectId)}/${questionId}`, { method: "DELETE" });

// Plans

export const listPlans = () => request<Plan[]>("/api/admin/plans");
export const createPlan = (input: Omit<Plan, "id" | "created_at" | "updated_at">) =>
  request<Plan>("/api/admin/plans", json(input));
export const updatePlan = (id: string, input: Omit<Plan, "id" | "created_at" | "updated_at">) =>
  request<Plan>(`/api/admin/plans/${id}`, { ...json(input), method: "PUT" });
export const deletePlan = (id: string) => request<void>(`/api/admin/plans/${id}`, { method: "DELETE" });
