import type { Metadata } from "next";
import { PtBrLearningWorkspace } from "@/components/ptbr-learning-workspace";

export const metadata: Metadata = {
  title: "Gramática Essencial: O Guia Prático | O APROVADO",
  description: "Curso de português do APROVADO: gramática essencial para concursos.",
};

export default function AulaPtBrPage() {
  return <PtBrLearningWorkspace />;
}
