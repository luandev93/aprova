"use client";

import { useAuth } from "@/components/auth-provider";
import { Dashboard } from "@/components/dashboard";
import { LoadingScreen } from "@/components/loading-screen";
import { PublicHome } from "@/components/public-home";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user) return <Dashboard user={user} />;

  return <PublicHome />;
}
