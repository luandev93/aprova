"use client";

import Link from "next/link";

import { useAuth } from "@/components/auth-provider";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8 text-center">Carregando...</p>;
  }

  if (user) {
    return <Dashboard user={user} />;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">APROVA</h1>
      <p>Plataforma de preparação para concursos.</p>
      <Link href="/login" className="underline">
        Entrar
      </Link>
    </main>
  );
}
