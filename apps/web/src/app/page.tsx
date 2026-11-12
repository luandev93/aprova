"use client";

import { useAuth } from "@/components/auth-provider";
import { Dashboard } from "@/components/dashboard";
import { LoadingScreen } from "@/components/loading-screen";
import { PublicHome } from "@/components/public-home";
import { QuickQuizSyncGate } from "@/components/quick-quiz-sync-gate";
import { QuizFeedbackBridge } from "@/components/quiz-feedback-bridge";

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user) return (
    <QuickQuizSyncGate>
      <QuizFeedbackBridge />
      <Dashboard user={user} />
    </QuickQuizSyncGate>
  );

  return <PublicHome />;
}
