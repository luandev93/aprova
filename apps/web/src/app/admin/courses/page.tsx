"use client";

import { AppForm } from "@/components/app-form";
import Link from "next/link";
import { useEffect, useState } from "react";

import { type Course, createCourse, listCourses } from "@/lib/admin-api";
import { toUserMessage } from "@/lib/errors";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  function reload() {
    setLoading(true);
    setError(null);
    listCourses()
      .then((result) => setCourses(result ?? []))
      .catch((err) => setError(toUserMessage(err)))
      .finally(() => setLoading(false));
  }

  // Mount fetch only — loading/error already start at their post-reload()
  // values (true/null), so this effect has no synchronous setState of its
  // own; reload() itself (called from the "Atualizar" button) is a normal
  // event handler, not an effect, so its synchronous sets there are fine.
  useEffect(() => {
    listCourses()
      .then((result) => setCourses(result ?? []))
      .catch((err) => setError(toUserMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createCourse({ title, slug, description: "", is_published: false });
      setTitle("");
      setSlug("");
      reload();
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold">Cursos</h2>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="rounded border border-black/10 px-3 py-1 text-sm dark:border-white/20"
        >
          Atualizar
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <AppForm onSubmit={handleCreate} className="flex flex-wrap items-end gap-2">
        <div>
          <label className="block text-xs opacity-70">Título</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
        </div>
        <div>
          <label className="block text-xs opacity-70">Slug</label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded border border-black/10 px-2 py-1 dark:border-white/20"
          />
        </div>
        <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
          Criar curso
        </button>
      </AppForm>

      {loading ? (
        <p className="text-sm opacity-70">Carregando cursos...</p>
      ) : (
        <ul className="divide-y divide-black/10 dark:divide-white/20">
          {courses.map((course) => (
            <li key={course.id} className="py-3">
              <Link href={`/admin/courses/${course.id}`} className="font-medium underline">
                {course.title}
              </Link>{" "}
              <span className="text-xs opacity-70">
                ({course.slug}, {course.is_published ? "publicado" : "rascunho"})
              </span>
            </li>
          ))}
          {courses.length === 0 && (
            <li className="py-3 text-sm opacity-70">Nenhum curso cadastrado.</li>
          )}
        </ul>
      )}
    </div>
  );
}

