"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { type Course, type Subject, listCourseSubjects, listPublishedCourses } from "@/lib/study";

export default function CourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;

  // undefined = still loading, null = not found (or not published).
  const [course, setCourse] = useState<Course | null | undefined>(undefined);
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [courses, courseSubjects] = await Promise.all([
          listPublishedCourses(),
          listCourseSubjects(courseId),
        ]);
        if (cancelled) return;
        setCourse(courses.find((c) => c.id === courseId) ?? null);
        setSubjects(courseSubjects);
      } catch {
        if (!cancelled) setError("Não foi possível carregar este curso agora.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (error) {
    return (
      <p role="alert" style={{ color: "var(--danger)" }}>
        {error}
      </p>
    );
  }

  if (course === undefined || !subjects) {
    return <p className="stat-help">Carregando curso...</p>;
  }

  if (course === null) {
    return <p className="stat-help">Curso não encontrado.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold">{course.title}</h2>
        {course.description && <p className="stat-help mt-1">{course.description}</p>}
      </div>

      {subjects.length === 0 ? (
        <p className="stat-help">Nenhuma disciplina cadastrada ainda.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {subjects.map((subject) => (
            <li key={subject.id}>
              <Link href={`/materias/${subject.id}`} className="panel flex items-center justify-between gap-2">
                <span className="font-medium">{subject.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
