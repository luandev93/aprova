"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/auth-provider";
import { Dashboard } from "@/components/dashboard";
import { LoadingScreen } from "@/components/loading-screen";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (user) {
    return <Dashboard user={user} />;
  }

  return <LoadingScreen />;
}
