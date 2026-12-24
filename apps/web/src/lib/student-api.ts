import { apiFetch } from "@/lib/api";
import { ApiError } from "@/lib/errors";

export type Me = { uid: string; email: string };
export type Course = { id: string; title: string; slug: string; description: string; is_published: boolean; created_at: string; updated_at: string };
export type StudyQuestionOption = { id: string; body: string; position: number };
export type QuestionSourceType = "OFICIAL_IGEDUC" | "OFICIAL_OUTRA_BANCA" | "INEDITA_APROVA_VALIDADA" | "LEGADO_NAO_OFICIAL" | "MATERIAL_REFERENCIA_ADAPTADO";
export type QuestionSource = {
  type: QuestionSourceType;
  board: string | null;
  organization: string | null;
  year: number | null;
  ref: string | null;
};
export type StudyAnswer = { correct: boolean; selected_position: number; correct_option_position: number; explanation: string };
// answer is optional (not just nullable) because QuestionCarouselProps.questions
// also accepts MockExamQuestion[], which never carries per-question answers —
// a mock exam rehydrates via the separate initialAnswers prop instead.
export type StudyQuestion = { id: string; /** Chave estável (liga o marcador [[questao:…]] do texto à questão). */ key?: string; statement: string; options: StudyQuestionOption[]; source: QuestionSource | null; answer?: StudyAnswer | null };
/** most_asked existe só no cliente: selo "Mais cobrado" calculado em lib/teaching-method. */
export type StudyLesson = { id: string; title: string; position: number; content_markdown: string; completed: boolean; questions: StudyQuestion[]; most_asked?: boolean;
  /** Só em cursos grandes (modo lazy): o índice traz contagens; a aula completa vem de getStudyLesson. */
  question_count?: number; answered_count?: number };
export type StudySubject = { id: string; title: string; position: number; lessons: StudyLesson[] };
export type StudyCourse = { id: string; title: string; slug: string; description: string; subjects: StudySubject[]; official_topics: number; teaching_method?: "AULA_PRIMEIRO" | "QUESTOES_PRIMEIRO";
  /** Curso grande: aulas vêm sem teoria nem questões até serem abertas. */
  lazy?: boolean };
export type DashboardStats = {
  total_lessons: number; completed_lessons: number; total_questions: number; answered_questions: number; correct_answers: number;
  progress_percent: number; remaining_lessons: number; remaining_questions: number; days_until_exam: number | null; exam_date: string | null;
  daily_lesson_goal: number; daily_question_goal: number;
};
export type SubjectProgress = {
  id: string; title: string; position: number; exam_weight_percent: number | null;
  total_lessons: number; completed_lessons: number; remaining_lessons: number; total_questions: number;
  answered_questions: number;
  correct_answers: number; wrong_answers: number;
  lessons_percent: number; questions_percent: number; progress_percent: number; completed: boolean;
  /** QUESTOES_PRIMEIRO = Método APROVADO: progresso pelas questões respondidas. */
  teaching_method?: "AULA_PRIMEIRO" | "QUESTOES_PRIMEIRO";
};
export type Preferences = { theme: "system" | "light" | "dark"; avatar_url: string };
export type StudyTimeDay = { date: string; seconds: number };
export type StudyTime = { total_seconds: number; by_day: StudyTimeDay[] };
export type TopicPerformanceItem = { subject_title: string; topic_title: string; count: number };
export type TopicPerformance = { correct: TopicPerformanceItem[]; wrong: TopicPerformanceItem[] };
export type StudentModuleSummary = {
  id: string; name: string; slug: string; exam_date: string | null;
  courses: { id: string; title: string; description: string }[];
};

export type MockExamMode = "complete" | "subject" | "wrong";
export type MockExamFeedbackMode = "immediate" | "traditional";
export type Difficulty = "FACIL" | "MEDIO" | "DIFICIL";
export type MockExamQuestion = { id: string; subject_id: string; statement: string; options: StudyQuestionOption[]; source: QuestionSource | null };
export type MockExamAnswer = {
  question_id: string;
  selected_position: number;
  correct?: boolean;
  correct_option_position?: number;
  explanation?: string;
};
export type DeferredMockExamAnswer = {
  selected_position: number;
  deferred: true;
};
export type MockExamSubjectResult = { subject_id: string; subject_title: string; total: number; correct: number; wrong: number };
export type MockExamResult = { total: number; correct: number; wrong: number; unanswered: number; by_subject: MockExamSubjectResult[] };
export type MockExam = {
  id: string; course_id: string; mode: MockExamMode; feedback_mode: MockExamFeedbackMode; question_count: number;
  duration_minutes: number | null; submitted_at: string | null;
  questions: MockExamQuestion[]; answers: MockExamAnswer[]; result: MockExamResult | null;
};
export type MockExamListItem = {
  id: string; course_id: string; course_title: string; mode: MockExamMode; feedback_mode: MockExamFeedbackMode;
  question_count: number; answered_count: number; correct_count: number;
  created_at: string; submitted_at: string | null;
};
export type CreateMockExamInput = {
  course_id: string; mode: MockExamMode; feedback_mode?: MockExamFeedbackMode; subject_id?: string; difficulty?: Difficulty;
  quantity: number; duration_minutes?: number; repeat_answered?: boolean;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? `request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}
export const getMe = () => request<Me>("/api/me");
export const getCourses = () => request<Course[]>("/api/courses");
/** Harrison 22E bookmark is isolated from existing completion/question history.
 * The backend rejects every request unless the student is assigned to the
 * activated module and the course has been explicitly published.
 */
export type Harrison22EReadingPosition = { page: number; total_pages: number };
export const getHarrison22EReadingPosition = (lessonId: string) =>
  request<Harrison22EReadingPosition>(`/api/student/harrison-22e/positions/${lessonId}`);
export const saveHarrison22EReadingPosition = (lessonId: string, page: number) =>
  request<Harrison22EReadingPosition>(`/api/student/harrison-22e/positions/${lessonId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ page }),
  });


export const getStudyCourse = (courseId: string) => request<StudyCourse>(`/api/courses/${courseId}`);
/** Uma aula completa (teoria, questões e respostas já dadas) de um curso em modo lazy. */
export const getStudyLesson = (courseId: string, lessonId: string) => request<StudyLesson>(`/api/courses/${courseId}/lessons/${lessonId}`);
export const submitStudyAnswer = (courseId: string, questionId: string, optionPosition: number) => request<StudyAnswer>(`/api/courses/${courseId}/questions/${questionId}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ option_position: optionPosition }) });
// moduleId scopes the figures to one module — an account with more than one
// module must always pass it (see components/module-selector.tsx), or
// lesson/question totals and exam dates get summed/mixed across modules.
export const getDashboard = (moduleId?: string) => request<DashboardStats>(`/api/student/dashboard${moduleId ? `?module_id=${moduleId}` : ""}`);
export const getSubjectProgress = (moduleId?: string) => request<SubjectProgress[]>(`/api/student/progress${moduleId ? `?module_id=${moduleId}` : ""}`);
export const getStudentModules = () => request<StudentModuleSummary[]>("/api/student/modules");
export const getTopicPerformance = (moduleIds: string[] = []) => {
  const params = new URLSearchParams();
  moduleIds.forEach((moduleId) => params.append("module_id", moduleId));
  const query = params.toString();
  return request<TopicPerformance>(`/api/student/progress/topics${query ? `?${query}` : ""}`);
};
// ---- Estado de estudo na conta: onde parou de ler e marcações de texto -------------------------
export type RemoteReading = { section: number; total: number; read: number[]; updated_at?: string };
export type RemoteHighlight = { id: string; color: "yellow" | "green" | "pink"; quote: string; prefix: string; suffix: string; start: number };
export const getStudyState = (courseId: string) => request<{ reading: Record<string, RemoteReading> }>(`/api/courses/${courseId}/study-state`);
export const getLessonHighlights = (courseId: string, lessonId: string) => request<{ sections: Record<string, RemoteHighlight[]> }>(`/api/courses/${courseId}/lessons/${lessonId}/highlights`);
export const putLessonReading = (courseId: string, lessonId: string, point: { section: number; total: number; read: number[] }) =>
  request<{ ok: boolean }>(`/api/courses/${courseId}/lessons/${lessonId}/reading`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(point) });
export const putLessonHighlights = (courseId: string, lessonId: string, section: number, items: RemoteHighlight[]) =>
  request<{ ok: boolean }>(`/api/courses/${courseId}/lessons/${lessonId}/highlights/${section}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });

// ---- Gabarito comentado da aula (para a impressão) ---------------------------------------------
export type AnswerKeyItem = { key: string; correct_option_position: number; explanation: string };
export const getLessonAnswerKey = (courseId: string, lessonId: string, keys: string[]) =>
  request<{ items: AnswerKeyItem[] }>(`/api/courses/${courseId}/lessons/${lessonId}/answer-key`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keys }) });

// ---- Banco de questões do curso -------------------------------------------------------------
export type BankStatus = "all" | "unanswered" | "answered" | "correct" | "wrong";
export type BankQuestion = StudyQuestion & { subject: { id: string; title: string }; lesson: { id: string; title: string; position: number } };
export type BankResponse = { total: number; items: BankQuestion[]; facets: { boards: { name: string; count: number }[]; years: { year: number; count: number }[] } };
export type BankQuery = { subject?: string; lesson?: string; board?: string; year?: number | null; status?: BankStatus; q?: string; limit?: number; offset?: number };
export function bankQueryString(query: BankQuery): string {
  const params = new URLSearchParams();
  if (query.subject) params.set("subject", query.subject);
  if (query.lesson) params.set("lesson", query.lesson);
  if (query.board) params.set("board", query.board);
  if (query.year) params.set("year", String(query.year));
  if (query.status && query.status !== "all") params.set("status", query.status);
  if (query.q?.trim()) params.set("q", query.q.trim());
  params.set("limit", String(query.limit ?? 10));
  params.set("offset", String(query.offset ?? 0));
  return params.toString();
}
export const getQuestionBank = (courseId: string, query: BankQuery) => request<BankResponse>(`/api/courses/${courseId}/question-bank?${bankQueryString(query)}`);

export const completeLesson = (lessonId: string) => request<{ completed: boolean }>(`/api/student/lessons/${lessonId}/complete`, { method: "PUT" });
export const uncompleteLesson = (lessonId: string) => request<{ completed: boolean }>(`/api/student/lessons/${lessonId}/complete`, { method: "DELETE" });
/** Clears only this lesson's answered questions — narrower than resetAllAnswers, which wipes the whole account. */
export const resetLessonAnswers = (lessonId: string) => request<{ attempts_deleted: number }>(`/api/student/lessons/${lessonId}/answers`, { method: "DELETE" });
export const getStudyTime = () => request<StudyTime>("/api/student/study-time");
/** Sends an accumulated chunk of active-study seconds (see components/study-time-tracker.tsx). Best-effort: a failed heartbeat just loses that chunk, nothing to retry or surface to the student. */
export const sendStudyHeartbeat = (seconds: number) =>
  request<{ ok: boolean }>("/api/student/study-time/heartbeat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ seconds }) });
export const getPreferences = () => request<Preferences>("/api/student/preferences");
export const savePreferences = (input: Preferences) => request<Preferences>("/api/student/preferences", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });

export const createMockExam = (input: CreateMockExamInput) =>
  request<MockExam>("/api/student/mock-exams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
export const getMockExam = (examId: string) => request<MockExam>(`/api/student/mock-exams/${examId}`);
export const listMockExams = () => request<MockExamListItem[]>("/api/student/mock-exams");
export const submitMockExamAnswer = (examId: string, questionId: string, optionPosition: number) =>
  request<StudyAnswer | DeferredMockExamAnswer>(`/api/student/mock-exams/${examId}/questions/${questionId}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ option_position: optionPosition }) });
export const submitMockExam = (examId: string) =>
  request<MockExamResult>(`/api/student/mock-exams/${examId}/submit`, { method: "POST" });

;
