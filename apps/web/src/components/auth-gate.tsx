"use client";

import { redirect } from "next/navigation";

import { useAuth } from "@/components/auth-provider";

/**
 * Client-side session gate shared by every authenticated route group.
 * Only checks that a Firebase session exists — real authorization
 * (role, entitlement, published status) is enforced server-side in the Go
 * API, which is the source of truth.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-8">Carregando...</p>;
  }

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}
