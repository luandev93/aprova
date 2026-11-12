import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/errors";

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

export type ModuleOffer = {
  module_id: string;
  module_name: string;
  module_slug: string;
  module_active: boolean;
  plan_id: string | null;
  plan_name: string | null;
  plan_slug: string | null;
  price_cents: number | null;
  offer_active: boolean | null;
};

export type AccessUser = {
  id: string;
  email: string;
  display_name: string;
  role: string;
  is_active: boolean;
};

export type AccessCourse = {
  id: string;
  title: string;
  is_published: boolean;
};

export type AccessModule = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  enabled: boolean;
  courses: AccessCourse[];
};

export type CourseModule = {
  module_id: string | null;
  module_name: string | null;
};

export type PaymentStatus = "pending" | "partial" | "paid" | "test";

export type AdminStudentSummary = {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
  payment_status: PaymentStatus;
  module_count: number;
  study_seconds_total: number;
  study_seconds_today: number;
  study_seconds_7_days: number;
  study_seconds_30_days: number;
  last_activity_at: string | null;
};

export type AdminStudentList = {
  students: AdminStudentSummary[];
  page: number;
  page_size: number;
  total: number;
};

export type AdminStudentModule = {
  id: string;
  name: string;
  slug: string;
  course_count: number;
  total_lessons: number;
  completed_lessons: number;
  total_questions: number;
  answered_questions: number;
  correct_questions: number;
};

export type AdminStudentDetail = {
  student: AdminStudentSummary;
  metrics: {
    study_seconds_total: number;
    study_seconds_today: number;
    study_seconds_7_days: number;
    study_seconds_30_days: number;
    completed_lessons: number;
    answered_questions: number;
    correct_questions: number;
    submitted_exams: number;
    last_activity_at: string | null;
  };
  modules: AdminStudentModule[];
  by_day: { date: string; seconds: number }[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? `request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function json(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export const listCourses = () => request<Course[]>("/api/admin/courses");
export const getCourse = (id: string) => request<Course>(`/api/admin/courses/${id}`);
export const createCourse = (input: Omit<Course, "id" | "created_at" | "updated_at">) => request<Course>("/api/admin/courses", json(input));
export const updateCourse = (id: string, input: Omit<Course, "id" | "created_at" | "updated_at">) => request<Course>(`/api/admin/courses/${id}`, { ...json(input), method: "PUT" });
export const deleteCourse = (id: string) => request<void>(`/api/admin/courses/${id}`, { method: "DELETE" });

export const getCourseModule = (courseId: string) => request<CourseModule>(`/api/admin/access/courses/${courseId}/module`);
export const setCourseModule = (courseId: string, moduleId: string) => request<{ ok: boolean; module_id: string }>(`/api/admin/access/courses/${courseId}/module`, { ...json({ module_id: moduleId }), method: "PUT" });
export const listModules = () => request<AccessModule[]>("/api/admin/access/modules");

export const listSubjects = (courseId: string) => request<Subject[]>(`/api/admin/courses/${courseId}/subjects`);
export const createSubject = (courseId: string, input: { title: string; position: number }) => request<Subject>(`/api/admin/courses/${courseId}/subjects`, json(input));
export const getSubject = (courseId: string, subjectId: string) => request<Subject>(`/api/admin/courses/${courseId}/subjects/${subjectId}`);
export const updateSubject = (courseId: string, subjectId: string, input: { title: string; position: number }) => request<Subject>(`/api/admin/courses/${courseId}/subjects/${subjectId}`, { ...json(input), method: "PUT" });
export const deleteSubject = (courseId: string, subjectId: string) => request<void>(`/api/admin/courses/${courseId}/subjects/${subjectId}`, { method: "DELETE" });

const questionsBase = (courseId: string, subjectId: string) => `/api/admin/courses/${courseId}/subjects/${subjectId}/questions`;
export const listQuestions = (courseId: string, subjectId: string) => request<Question[]>(questionsBase(courseId, subjectId));
export const createQuestion = (courseId: string, subjectId: string, input: { statement: string; explanation: string; options: QuestionOption[] }) => request<Question>(questionsBase(courseId, subjectId), json(input));
export const updateQuestion = (courseId: string, subjectId: string, questionId: string, input: { statement: string; explanation: string; options: QuestionOption[] }) => request<Question>(`${questionsBase(courseId, subjectId)}/${questionId}`, { ...json(input), method: "PUT" });
export const deleteQuestion = (courseId: string, subjectId: string, questionId: string) => request<void>(`${questionsBase(courseId, subjectId)}/${questionId}`, { method: "DELETE" });

export const listPlans = () => request<Plan[]>("/api/admin/plans");
export const createPlan = (input: Omit<Plan, "id" | "created_at" | "updated_at">) => request<Plan>("/api/admin/plans", json(input));
export const updatePlan = (id: string, input: Omit<Plan, "id" | "created_at" | "updated_at">) => request<Plan>(`/api/admin/plans/${id}`, { ...json(input), method: "PUT" });
export const deletePlan = (id: string) => request<void>(`/api/admin/plans/${id}`, { method: "DELETE" });
export const listModuleOffers = () => request<ModuleOffer[]>("/api/admin/offers");
export const setModuleOffer = (moduleId: string, input: { plan_id: string; is_active: boolean }) => request<{ module_id: string; plan_id: string; is_active: boolean }>(`/api/admin/offers/${moduleId}`, { ...json(input), method: "PUT" });

export const listAccessUsers = () => request<AccessUser[]>("/api/admin/access/users");
export const createAccessUser = (input: { email: string; password: string; display_name?: string }) => request<AccessUser>("/api/admin/access/users", json(input));
export const updateAccessUser = (userId: string, input: { email: string; display_name: string }) => request<AccessUser>(`/api/admin/access/users/${userId}`, { ...json(input), method: "PUT" });
export const setAccessUserStatus = (userId: string, isActive: boolean) => request<AccessUser>(`/api/admin/access/users/${userId}/status`, { ...json({ is_active: isActive }), method: "PUT" });
export const deleteAccessUser = (userId: string) => request<void>(`/api/admin/access/users/${userId}`, { method: "DELETE" });
export const getUserModuleAccess = (userId: string) => request<AccessModule[]>(`/api/admin/access/users/${userId}/modules`);
export const setUserModuleAccess = (userId: string, moduleIds: string[], baseModuleIds?: string[]) => request<{ ok: boolean; module_ids: string[] }>(`/api/admin/access/users/${userId}/modules`, { ...json({ module_ids: moduleIds, base_module_ids: baseModuleIds }), method: "PUT" });

export const listAdminStudents = (input: { query?: string; page?: number; pageSize?: number } = {}) => {
  const params = new URLSearchParams({
    page: String(input.page ?? 1),
    page_size: String(input.pageSize ?? 20),
  });
  if (input.query?.trim()) params.set("q", input.query.trim());
  return request<AdminStudentList>(`/api/admin/students?${params}`);
};

export const getAdminStudent = (userId: string, days = 30) => request<AdminStudentDetail>(`/api/admin/students/${userId}?days=${days}`);

export const setAdminStudentPaymentStatus = (userId: string, paymentStatus: PaymentStatus) => request<{ payment_status: PaymentStatus }>(`/api/admin/students/${userId}/payment-status`, { ...json({ payment_status: paymentStatus }), method: "PUT" });
