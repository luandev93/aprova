"use client";

import { useEffect, useMemo, useState } from "react";

import { CheckIcon, RotateIcon } from "@/components/icons";
import { FoxRunningMark } from "@/components/fox-line-art";
import { PORTUGUESE_QUIZ_ITEMS, type PortugueseQuizItem } from "@/data/portuguese-quiz";
import { PORTUGUESE_QUIZ_BATCH_02 } from "@/data/portuguese-quiz-batch-02";
import { PORTUGUESE_QUIZ_BATCH_03 } from "@/data/portuguese-quiz-batch-03";
import { PORTUGUESE_QUIZ_BATCH_04 } from "@/data/portuguese-quiz-batch-04";
import { PORTUGUESE_QUIZ_BATCH_05 } from "@/data/portuguese-quiz-batch-05";
import { PORTUGUESE_QUIZ_BATCH_06 } from "@/data/portuguese-quiz-batch-06";
import { PORTUGUESE_QUIZ_BATCH_07 } from "@/data/portuguese-quiz-batch-07";

const STORAGE_KEY = "aprova:portuguese-quiz:v1";
const ALL_ITEMS = [
  ...PORTUGUESE_QUIZ_ITEMS,
  ...PORTUGUESE_QUIZ_BATCH_02,
  ...PORTUGUESE_QUIZ_BATCH_03,
  ...PORTUGUESE_QUIZ_BATCH_04,
  ...PORTUGUESE_QUIZ_BATCH_05,
  ...PORTUGUESE_QUIZ_BATCH_06,
  ...PORTUGUESE_QUIZ_BATCH_07,
];

type SavedState = {
  seen: string[];
  correct: number;
  wrong: number;
};

function loadState(): SavedState {
  if (typeof window === "undefined") return { seen: [], correct: 0, wrong: 0 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { seen: [], correct: 0, wrong: 0 };
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      seen: Array.isArray(parsed.seen) ? parsed.seen.filter((id): id is string => typeof id === "string") : [],
      correct: Number.isFinite(parsed.correct) ? Number(parsed.correct) : 0,
      wrong: Number.isFinite(parsed.wrong) ? Number(parsed.wrong) : 0,
    };
  } catch {
    return { seen: [], correct: 0, wrong: 0 };
  }
}

function pickNext(items: PortugueseQuizItem[], seen: Set<string>, currentId?: string) {
  let candidates = items.filter((item) => !seen.has(item.id) && item.id !== currentId);
  if (candidates.length === 0) candidates = items.filter((item) => item.id !== currentId);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? items[0];
}

function kindLabel(kind: PortugueseQuizItem["kind"]) {
  if (kind === "PEGADINHA_CLASSICA") return "Pegadinha clássica";
  if (kind === "COBRANCA_RECORRENTE") return "Cobrança recorrente";
  return "Inédita APROVA";
}

export function PortugueseQuizCard() {
  const [saved, setSaved] = useState<SavedState>({ seen: [], correct: 0, wrong: 0 });
  const [current, setCurrent] = useState<PortugueseQuizItem>(() => ALL_ITEMS[0]);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const initial = loadState();
      setSaved(initial);
      setCurrent(pickNext(ALL_ITEMS, new Set(initial.seen)));
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [ready, saved]);

  const totalAnswered = saved.correct + saved.wrong;
  const accuracy = totalAnswered > 0 ? Math.round((saved.correct / totalAnswered) * 100) : null;
  const remainingInCycle = useMemo(() => {
    const valid = new Set(ALL_ITEMS.map((item) => item.id));
    const seenValid = new Set(saved.seen.filter((id) => valid.has(id)));
    return Math.max(ALL_ITEMS.length - seenValid.size, 0);
  }, [saved.seen]);

  function choose(value: boolean) {
    if (answer !== null) return;
    const hit = value === current.correct;
    setAnswer(value);
    setSaved((prev) => ({
      seen: prev.seen.includes(current.id) ? prev.seen : [...prev.seen, current.id],
      correct: prev.correct + (hit ? 1 : 0),
      wrong: prev.wrong + (hit ? 0 : 1),
    }));
  }

  function next() {
    const seen = new Set(saved.seen);
    const nextItem = pickNext(ALL_ITEMS, seen, current.id);
    setCurrent(nextItem);
    setAnswer(null);
  }

  function resetCycle() {
    setSaved((prev) => ({ ...prev, seen: [] }));
    setCurrent(pickNext(ALL_ITEMS, new Set(), current.id));
    setAnswer(null);
  }

  const answeredCorrectly = answer !== null && answer === current.correct;

  return (
    <aside className="panel" style={{ position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -18, top: -18, opacity: 0.07, color: "var(--primary)" }} aria-hidden="true">
        <FoxRunningMark size={150} />
      </div>

      <div className="panel-title" style={{ position: "relative", zIndex: 1 }}>
        <h2>Quiz rápido de Português</h2>
        <span>certo ou errado</span>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, position: "relative", zIndex: 1 }}>
        <span className="stat-help" style={{ padding: "4px 8px", borderRadius: 999, background: "var(--primary-soft)", color: "var(--primary)", fontWeight: 800 }}>
          {kindLabel(current.kind)}
        </span>
        <span className="stat-help" style={{ padding: "4px 8px", borderRadius: 999, background: "var(--surface-2)", fontWeight: 700 }}>
          {current.topic}
        </span>
      </div>

      <p style={{ fontSize: 15, lineHeight: 1.62, fontWeight: 750, margin: "18px 0 16px", position: "relative", zIndex: 1 }}>
        {current.statement}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <button type="button" className="btn-secondary" onClick={() => choose(true)} disabled={answer !== null} style={{ minHeight: 46 }}>
          Certo
        </button>
        <button type="button" className="btn-secondary" onClick={() => choose(false)} disabled={answer !== null} style={{ minHeight: 46 }}>
          Errado
        </button>
      </div>

      {answer !== null && (
        <div
          aria-live="polite"
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 14,
            border: `1px solid color-mix(in srgb, ${answeredCorrectly ? "var(--success)" : "var(--danger)"} 28%, var(--line))`,
            background: `color-mix(in srgb, ${answeredCorrectly ? "var(--success)" : "var(--danger)"} 7%, var(--surface))`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 850, color: answeredCorrectly ? "var(--success)" : "var(--danger)" }}>
            {answeredCorrectly ? <CheckIcon size={17} /> : <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1 }}>×</span>}
            {answeredCorrectly ? "Você acertou" : `Resposta: ${current.correct ? "Certo" : "Errado"}`}
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 12.5, lineHeight: 1.58, color: "var(--muted)" }}>{current.explanation}</p>
          <button type="button" className="btn-primary" onClick={next} style={{ marginTop: 12, width: "100%" }}>
            Próxima questão →
          </button>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
        <div className="stat-help">
          <strong style={{ color: "var(--text)" }}>{ALL_ITEMS.length}</strong> no banco atual · {remainingInCycle} sem ver neste ciclo
          {accuracy !== null && <> · {accuracy}% de acerto</>}
        </div>
        {remainingInCycle === 0 && (
          <button type="button" className="btn-secondary" onClick={resetCycle} title="Iniciar novo ciclo sem apagar acertos e erros">
            <RotateIcon size={15} />
            Novo ciclo
          </button>
        )}
      </div>
    </aside>
  );
}
