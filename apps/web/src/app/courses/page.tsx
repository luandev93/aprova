"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { type Course, listPublishedCourses } from "@/lib/study";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    listPublishedCourses()
      .then((data) => {
        if (!cancelled) setCourses(data);
      })
      .catch(() => {
        if (!cancelled) setError("Não foi possível carregar os cursos agora.");
      });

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

  if (!courses) {
    return <p className="stat-help">Carregando cursos...</p>;
  }

  if (courses.length === 0) {
    return <p className="stat-help">Nenhum curso disponível ainda.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {courses.map((course) => (
        <li key={course.id}>
          <Link href={`/courses/${course.id}`} className="panel flex flex-col gap-1">
            <span className="font-medium">{course.title}</span>
            {course.description && <span className="stat-help">{course.description}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
