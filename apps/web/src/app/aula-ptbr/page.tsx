import type { Metadata } from "next";
import { PtBrLearningWorkspace } from "@/components/ptbr-learning-workspace";

export const metadata: Metadata = {
  title: "Gramática Essencial: O Guia Prático | APROVA",
  description: "Curso de português do APROVA: gramática essencial para concursos.",
};

export default function AulaPtBrPage() {
  return <PtBrLearningWorkspace />;
}
