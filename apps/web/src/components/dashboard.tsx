"use client";

import { type User, signOut } from "firebase/auth";
import Link from "next/link";
import { useEffect, useState } from "react";

import { getFirebaseAuth } from "@/lib/firebase";
import { type Course, type Me, getCourses, getMe } from "@/lib/student-api";

const ADMIN_EMAIL = "luandev93@gmail.com";

export function Dashboard({ user }: { user: User }) {
  const [me, setMe] = useState<Me | null>(null);
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function fetchData() {
    Promise.all([getMe(), getCourses()])
      .then(([meResult, coursesResult]) => {
        setMe(meResult);
        setCourses(coursesResult ?? []);
      })
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false));
  }

  useEffect(fetchData, []);

  function retry() {
    setError(null);
    setLoading(true);
    fetchData();
  }

  if (loading) {
    return <p className="p-8">Carregando...</p>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="rounded bg-foreground px-3 py-1 text-background"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const isAdmin = user.email?.trim().toLowerCase() === ADMIN_EMAIL;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-black/10 px-8 py-4 dark:border-white/20">
        <div>
          <h1 className="text-lg font-semibold">APROVA</h1>
          <p className="text-xs opacity-70">Olá, {me?.email ?? user.email}</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          {isAdmin && (
            <Link href="/admin" className="underline">
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOut(getFirebaseAuth())}
            className="rounded border border-black/10 px-3 py-1 dark:border-white/20"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="flex-1 p-8">
        <h2 className="mb-4 text-base font-semibold">Seus cursos</h2>

        {courses?.length === 0 && (
          <p className="text-sm opacity-70">Nenhum curso disponível ainda.</p>
        )}

        {courses && courses.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.id}`}
                className="block rounded border border-black/10 p-4 transition hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.03]"
              >
                <h3 className="font-semibold">{course.title}</h3>
                <p className="mt-1 text-sm opacity-70">{course.description}</p>
                <p className="mt-2 text-xs opacity-50">{course.slug}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
