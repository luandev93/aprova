"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

import {
  type Course,
  type Subject,
  createSubject,
  deleteCourse,
  getCourse,
  listSubjects,
  updateCourse,
} from "@/lib/admin-api";

export default function CourseDetailPage({ params }: PageProps<"/admin/courses/[courseId]">) {
  const { courseId } = use(params);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subjectTitle, setSubjectTitle] = useState("");

  function reload() {
    getCourse(courseId).then(setCourse).catch((err) => setError(String(err)));
    listSubjects(courseId).then(setSubjects).catch((err) => setError(String(err)));
  }

  useEffect(reload, [courseId]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!course) return;
    setError(null);
    try {
      await updateCourse(courseId, {
        title: course.title,
        slug: course.slug,
        description: course.description,
        is_published: course.is_published,
      });
      reload();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleDelete() {
    setError(null);
    try {
      await deleteCourse(courseId);
      router.push("/admin/courses");
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleAddSubject(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createSubject(courseId, { title: subjectTitle, position: (subjects?.length ?? 0) + 1 });
      setSubjectTitle("");
      reload();
    } catch (err) {
      setError(String(err));
    }
  }

  if (!course) {
    return <p>Carregando...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/courses" className="text-sm underline">
          ← Cursos
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSave} className="max-w-md space-y-2">
        <h2 className="text-base font-semibold">Editar curso</h2>
        <input
          value={course.title}
          onChange={(e) => setCourse({ ...course, title: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Título"
        />
        <input
          value={course.slug}
          onChange={(e) => setCourse({ ...course, slug: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Slug"
        />
        <textarea
          value={course.description}
          onChange={(e) => setCourse({ ...course, description: e.target.value })}
          className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
          placeholder="Descrição"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={course.is_published}
            onChange={(e) => setCourse({ ...course, is_published: e.target.checked })}
          />
          Publicado
        </label>
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
            Salvar
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded border border-red-600 px-3 py-1 text-red-600"
          >
            Excluir curso
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Disciplinas</h2>

        <form onSubmit={handleAddSubject} className="flex items-end gap-2">
          <input
            required
            value={subjectTitle}
            onChange={(e) => setSubjectTitle(e.target.value)}
            placeholder="Nova disciplina"
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
          <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
            Adicionar
          </button>
        </form>

        <ul className="divide-y divide-black/10 dark:divide-white/20">
          {subjects?.map((subject) => (
            <li key={subject.id} className="py-2">
              <Link href={`/admin/courses/${courseId}/subjects/${subject.id}`} className="underline">
                {subject.title}
              </Link>
            </li>
          ))}
          {subjects?.length === 0 && (
            <li className="py-2 text-sm opacity-70">Nenhuma disciplina ainda.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
