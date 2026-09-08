import { apiFetch } from "@/lib/api";

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  is_published: boolean;
};

export type Subject = {
  id: string;
  course_id: string;
  title: string;
  position: number;
};

export type StudyQuestionOption = {
  id: string;
  body: string;
  position: number;
};

export type StudyQuestion = {
  id: string;
  subject_id: string;
  statement: string;
  options: StudyQuestionOption[];
};

export type AnswerResponse = {
  correct: boolean;
  correct_option_id: string;
  explanation: string;
};

async function jsonOrThrow<T>(res: Response, what: string): Promise<T> {
  if (!res.ok) {
    throw new Error(`${what}: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Published courses only — mirrors what the home page's "módulos liberados" will filter further. */
export async function listPublishedCourses(): Promise<Course[]> {
  const res = await apiFetch("/api/courses");
  return jsonOrThrow(res, "listPublishedCourses");
}

export async function listCourseSubjects(courseId: string): Promise<Subject[]> {
  const res = await apiFetch(`/api/study/courses/${courseId}/subjects`);
  return jsonOrThrow(res, "listCourseSubjects");
}

export async function getSubject(subjectId: string): Promise<Subject> {
  const res = await apiFetch(`/api/study/subjects/${subjectId}`);
  return jsonOrThrow(res, "getSubject");
}

export async function listSubjectQuestions(subjectId: string): Promise<StudyQuestion[]> {
  const res = await apiFetch(`/api/study/subjects/${subjectId}/questions`);
  return jsonOrThrow(res, "listSubjectQuestions");
}

/** Grades an answer server-side. The API is the only source of truth for correctness. */
export async function answerQuestion(questionId: string, optionId: string): Promise<AnswerResponse> {
  const res = await apiFetch(`/api/study/questions/${questionId}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ option_id: optionId }),
  });
  return jsonOrThrow(res, "answerQuestion");
}
