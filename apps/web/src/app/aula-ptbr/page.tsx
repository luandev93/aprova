import type { Metadata } from "next";
import { PtBrLearningWorkspace } from "@/components/ptbr-learning-workspace";

export const metadata: Metadata = {
  title: "Aula PT-BR | APROVA",
  description: "Trilha compartilhada de Língua Portuguesa do APROVA.",
};

export default function AulaPtBrPage() {
  return <PtBrLearningWorkspace />;
}
