"use client";

import Link from "next/link";

import { useAuth } from "@/components/auth-provider";
import { Dashboard } from "@/components/dashboard";
import { LoadingScreen } from "@/components/loading-screen";
import { Logo } from "@/components/logo";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Dashboard user={user} />;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <Logo size={38} />
      <p>Plataforma de preparação para concursos.</p>
      <Link href="/login" className="underline">
        Entrar
      </Link>
    </main>
  );
}
