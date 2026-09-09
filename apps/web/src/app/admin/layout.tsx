"use client";

import { redirect } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { LoadingScreen } from "@/components/loading-screen";

const ADMIN_EMAIL = "luandev93@gmail.com";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    redirect("/login");
  }

  if (user.email?.trim().toLowerCase() !== ADMIN_EMAIL) {
    redirect("/");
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
