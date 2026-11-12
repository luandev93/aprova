"use client";

import { useEffect } from "react";
import { PORTUGUESE_QUIZ_BANK } from "@/data/portuguese-quiz-bank";
import { playFeedbackSound } from "@/lib/audio-feedback";

export function QuizFeedbackBridge() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest("button");
      if (!button) return;
      const choice = button.textContent?.trim();
      if (choice !== "Certo" && choice !== "Errado") return;

      const card = button.closest("aside");
      if (!card || !card.textContent?.includes("Quiz rápido de Português")) return;
      const text = card.textContent ?? "";
      const item = PORTUGUESE_QUIZ_BANK.find((candidate) => text.includes(candidate.statement));
      if (!item) return;

      const selected = choice === "Certo";
      playFeedbackSound(selected === item.correct ? "correct" : "wrong");
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
