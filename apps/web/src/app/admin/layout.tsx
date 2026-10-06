"use client";

import { redirect } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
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

  // The admin section used to render with no chrome at all — no sidebar,
  // no hamburger, no way back to the rest of the app except the browser's
  // back button. On mobile (especially as an installed PWA, where the back
  // gesture is often unavailable) that left the admin stuck a few taps deep
  // into /admin/courses/[courseId]/subjects/[subjectId] with no way out.
  // Reusing AppShell gives it the same drawer/sidebar navigation as every
  // other authenticated page.
  return (
    <AppShell user={user}>
      <div className="flex flex-1 flex-col">
        <header className="border-b border-black/10 px-2 py-4 dark:border-white/20">
          <h1 className="text-lg font-semibold" style={{ color: "var(--foreground)" }}>Admin</h1>
        </header>
        <div className="flex-1 py-4">{children}</div>
      </div>
    </AppShell>
  );
}

