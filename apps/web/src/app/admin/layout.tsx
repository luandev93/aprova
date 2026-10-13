"use client";

import { redirect } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { AdminAccessStyles } from "@/components/admin-access-styles";
import { AdminStudentMonitoringStyles } from "@/components/admin-student-monitoring-styles";
import { AppShell } from "@/components/app-shell";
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
    <>
      <AdminAccessStyles />
      <AdminStudentMonitoringStyles />
      <AppShell user={user}>
        <div className="flex flex-1 flex-col">
          <header className="border-b border-black/10 px-2 py-4 dark:border-white/20">
            <h1 className="text-lg font-semibold" style={{ color: "var(--foreground)" }}>Admin</h1>
          </header>
          <div className="flex-1 py-4">{children}</div>
        </div>
      </AppShell>
    </>
  );
}
