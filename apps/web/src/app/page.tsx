"use client";

import Link from "next/link";

import { useAuth } from "@/components/auth-provider";

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">APROVA</h1>
      <p>Plataforma de preparação para concursos.</p>
      {!loading && !user && (
        <Link href="/login" className="underline">
          Entrar
        </Link>
      )}
      {!loading && user && (
        <>
          <p>Logado como {user.email}</p>
          <nav className="flex gap-4">
            <Link href="/courses" className="underline">
              Cursos
            </Link>
            <Link href="/materias" className="underline">
              Matérias
            </Link>
          </nav>
        </>
      )}
    </main>
  );
}
