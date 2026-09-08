"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { type Course, type Subject, listCourseSubjects, listPublishedCourses } from "@/lib/study";

type SubjectRow = { course: Course; subject: Subject };

export default function MateriasPage() {
  const [rows, setRows] = useState<SubjectRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const courses = await listPublishedCourses();
        const perCourse = await Promise.all(
          courses.map(async (course) => {
            const subjects = await listCourseSubjects(course.id);
            return subjects.map((subject) => ({ course, subject }));
          }),
        );
        if (!cancelled) setRows(perCourse.flat());
      } catch {
        if (!cancelled) setError("Não foi possível carregar as matérias agora.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <p role="alert" style={{ color: "var(--danger)" }}>
        {error}
      </p>
    );
  }

  if (!rows) {
    return <p className="stat-help">Carregando matérias...</p>;
  }

  if (rows.length === 0) {
    return <p className="stat-help">Nenhuma matéria disponível ainda.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {rows.map(({ course, subject }) => (
        <li key={subject.id}>
          <Link href={`/materias/${subject.id}`} className="panel flex items-center justify-between gap-2">
            <span className="font-medium">{subject.title}</span>
            <span className="stat-help">{course.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
