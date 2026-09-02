"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { type Course, createCourse, listCourses } from "@/lib/admin-api";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  function reload() {
    listCourses()
      .then(setCourses)
      .catch((err) => setError(String(err)));
  }

  useEffect(reload, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createCourse({ title, slug, description: "", is_published: false });
      setTitle("");
      setSlug("");
      reload();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold">Cursos</h2>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2">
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
      </form>

      <ul className="divide-y divide-black/10 dark:divide-white/20">
        {courses?.map((course) => (
          <li key={course.id} className="py-2">
            <Link href={`/admin/courses/${course.id}`} className="underline">
              {course.title}
            </Link>{" "}
            <span className="text-xs opacity-70">
              ({course.slug}, {course.is_published ? "publicado" : "rascunho"})
            </span>
          </li>
        ))}
        {courses?.length === 0 && <li className="py-2 text-sm opacity-70">Nenhum curso ainda.</li>}
      </ul>
    </div>
  );
}
