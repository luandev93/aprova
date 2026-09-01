"use client";

import { redirect } from "next/navigation";

import { useAuth } from "@/components/auth-provider";

// Admin gate: only checks that a Firebase-authenticated session exists.
// Role/entitlement checks happen server-side in the Go API, which is the
// source of truth for who is actually allowed to act on /admin/* data.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8">Carregando...</p>;
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-black/10 px-8 py-4 dark:border-white/20">
        <h1 className="text-lg font-semibold">Admin</h1>
      </header>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
