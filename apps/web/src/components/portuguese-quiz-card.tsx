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
import { PORTUGUESE_QUIZ_BATCH_08 } from "@/data/portuguese-quiz-batch-08";

const STORAGE_KEY = "aprova:portuguese-quiz:v2";
const LEGACY_STORAGE_KEY = "aprova:portuguese-quiz:v1";
const ALL_ITEMS = [
  ...PORTUGUESE_QUIZ_ITEMS,
  ...PORTUGUESE_QUIZ_BATCH_02,
  ...PORTUGUESE_QUIZ_BATCH_03,
  ...PORTUGUESE_QUIZ_BATCH_04,
  ...PORTUGUESE_QUIZ_BATCH_05,
  ...PORTUGUESE_QUIZ_BATCH_06,
  ...PORTUGUESE_QUIZ_BATCH_07,
  ...PORTUGUESE_QUIZ_BATCH_08,
];
const ITEM_BY_ID = new Map(ALL_ITEMS.map((item) => [item.id, item]));

type AnswerRecord = {
  id: string;
  answer: boolean;
};

type SavedState = {
  cycleSeen: string[];
  history: AnswerRecord[];
  baseCorrect: number;
  baseWrong: number;
  activeId: string | null;
};

const EMPTY_STATE: SavedState = {
  cycleSeen: [],
  history: [],
  baseCorrect: 0,
  baseWrong: 0,
  activeId: null,
};

function safeNumber(value: unknown) {
  return Number.isFinite(value) ? Number(value) : 0;
}

function loadState(): SavedState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      const cycleSeen = Array.isArray(parsed.cycleSeen)
        ? parsed.cycleSeen.filter((id): id is string => typeof id === "string" && ITEM_BY_ID.has(id))
        : [];
      const history = Array.isArray(parsed.history)
        ? parsed.history.filter(
            (record): record is AnswerRecord =>
              Boolean(record) &&
              typeof record === "object" &&
              typeof (record as AnswerRecord).id === "string" &&
              typeof (record as AnswerRecord).answer === "boolean" &&
              ITEM_BY_ID.has((record as AnswerRecord).id),
          )
        : [];
      const activeId = typeof parsed.activeId === "string" && ITEM_BY_ID.has(parsed.activeId) ? parsed.activeId : null;
      return {
        cycleSeen,
        history,
        baseCorrect: safeNumber(parsed.baseCorrect),
        baseWrong: safeNumber(parsed.baseWrong),
        activeId,
      };
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return EMPTY_STATE;
    const legacy = JSON.parse(legacyRaw) as { seen?: unknown; correct?: unknown; wrong?: unknown };
    return {
      cycleSeen: Array.isArray(legacy.seen)
        ? legacy.seen.filter((id): id is string => typeof id === "string" && ITEM_BY_ID.has(id))
        : [],
      history: [],
      baseCorrect: safeNumber(legacy.correct),
      baseWrong: safeNumber(legacy.wrong),
      activeId: null,
    };
  } catch {
    return EMPTY_STATE;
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

function scoreHistory(history: AnswerRecord[]) {
  let correct = 0;
  let wrong = 0;
  for (const record of history) {
    const item = ITEM_BY_ID.get(record.id);
    if (!item) continue;
    if (record.answer === item.correct) correct += 1;
    else wrong += 1;
  }
  return { correct, wrong };
}

export function PortugueseQuizCard() {
  const [saved, setSaved] = useState<SavedState>(EMPTY_STATE);
  const [current, setCurrent] = useState<PortugueseQuizItem>(() => ALL_ITEMS[0]);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const initial = loadState();
      const restoredCurrent = initial.activeId ? ITEM_BY_ID.get(initial.activeId) : undefined;
      const active = restoredCurrent ?? pickNext(ALL_ITEMS, new Set(initial.cycleSeen));
      const lastRecord = initial.history.at(-1);
      setSaved({ ...initial, activeId: active.id });
      setCurrent(active);
      setAnswer(lastRecord?.id === active.id ? lastRecord.answer : null);
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [ready, saved]);

  const historyScore = useMemo(() => scoreHistory(saved.history), [saved.history]);
  const correctCount = saved.baseCorrect + historyScore.correct;
  const wrongCount = saved.baseWrong + historyScore.wrong;
  const totalAnswered = correctCount + wrongCount;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : null;
  const remainingInCycle = useMemo(() => {
    const seenValid = new Set(saved.cycleSeen.filter((id) => ITEM_BY_ID.has(id)));
    return Math.max(ALL_ITEMS.length - seenValid.size, 0);
  }, [saved.cycleSeen]);

  const reviewRecord = reviewIndex === null ? null : saved.history[reviewIndex] ?? null;
  const displayedItem = reviewRecord ? ITEM_BY_ID.get(reviewRecord.id) ?? current : current;
  const displayedAnswer = reviewRecord ? reviewRecord.answer : answer;
  const displayedCorrectly = displayedAnswer !== null && displayedAnswer === displayedItem.correct;
  const isReviewing = reviewIndex !== null;
  const correctShare = totalAnswered > 0 ? (correctCount / totalAnswered) * 100 : 0;
  const wrongShare = totalAnswered > 0 ? 100 - correctShare : 0;

  const previousHistoryIndex = (() => {
    if (saved.history.length === 0) return null;
    if (isReviewing) return reviewIndex! > 0 ? reviewIndex! - 1 : null;
    const currentIsLastHistory = answer !== null && saved.history.at(-1)?.id === current.id;
    const index = currentIsLastHistory ? saved.history.length - 2 : saved.history.length - 1;
    return index >= 0 ? index : null;
  })();

  const canGoForward = isReviewing || answer !== null;

  function choose(value: boolean) {
    if (isReviewing || answer !== null) return;
    setAnswer(value);
    setSaved((prev) => ({
      ...prev,
      activeId: current.id,
      cycleSeen: prev.cycleSeen.includes(current.id) ? prev.cycleSeen : [...prev.cycleSeen, current.id],
      history: [...prev.history, { id: current.id, answer: value }],
    }));
  }

  function advanceToNewQuestion() {
    if (answer === null) return;
    const seen = new Set(saved.cycleSeen);
    const nextItem = pickNext(ALL_ITEMS, seen, current.id);
    setCurrent(nextItem);
    setAnswer(null);
    setReviewIndex(null);
    setSaved((prev) => ({ ...prev, activeId: nextItem.id }));
  }

  function goBack() {
    if (previousHistoryIndex === null) return;
    setReviewIndex(previousHistoryIndex);
  }

  function goForward() {
    if (!canGoForward) return;
    if (reviewIndex !== null) {
      const nextIndex = reviewIndex + 1;
      const lastIndex = saved.history.length - 1;
      if (nextIndex < lastIndex) {
        setReviewIndex(nextIndex);
        return;
      }
      if (nextIndex === lastIndex) {
        const lastRecord = saved.history[lastIndex];
        if (answer !== null && lastRecord?.id === current.id) {
          setReviewIndex(null);
        } else {
          setReviewIndex(lastIndex);
        }
        return;
      }
      setReviewIndex(null);
      return;
    }
    advanceToNewQuestion();
  }

  function resetCycle() {
    const score = scoreHistory(saved.history);
    const nextItem = pickNext(ALL_ITEMS, new Set(), current.id);
    setSaved((prev) => ({
      cycleSeen: [],
      history: [],
      baseCorrect: prev.baseCorrect + score.correct,
      baseWrong: prev.baseWrong + score.wrong,
      activeId: nextItem.id,
    }));
    setCurrent(nextItem);
    setAnswer(null);
    setReviewIndex(null);
  }

  return (
    <aside className="panel" style={{ position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -18, top: -18, opacity: 0.07, color: "var(--primary)" }} aria-hidden="true">
        <FoxRunningMark size={150} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 42px", gap: 16, position: "relative", zIndex: 1 }}>
        <div style={{ minWidth: 0 }}>
          <div className="panel-title">
            <h2>Quiz rápido de Português</h2>
            <span>{isReviewing ? "revisando resposta" : "certo ou errado"}</span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <span className="stat-help" style={{ padding: "4px 8px", borderRadius: 999, background: "var(--primary-soft)", color: "var(--primary)", fontWeight: 800 }}>
              {kindLabel(displayedItem.kind)}
            </span>
            <span className="stat-help" style={{ padding: "4px 8px", borderRadius: 999, background: "var(--surface-2)", fontWeight: 700 }}>
              {displayedItem.topic}
            </span>
          </div>

          <p style={{ fontSize: 15, lineHeight: 1.62, fontWeight: 750, margin: "18px 0 16px" }}>
            {displayedItem.statement}
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={() => choose(true)} disabled={isReviewing || answer !== null} style={{ minHeight: 46 }}>
              Certo
            </button>
            <button type="button" className="btn-secondary" onClick={() => choose(false)} disabled={isReviewing || answer !== null} style={{ minHeight: 46 }}>
              Errado
            </button>
          </div>

          {displayedAnswer !== null && (
            <div
              aria-live="polite"
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 14,
                border: `1px solid color-mix(in srgb, ${displayedCorrectly ? "var(--success)" : "var(--danger)"} 28%, var(--line))`,
                background: `color-mix(in srgb, ${displayedCorrectly ? "var(--success)" : "var(--danger)"} 7%, var(--surface))`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 850, color: displayedCorrectly ? "var(--success)" : "var(--danger)" }}>
                {displayedCorrectly ? <CheckIcon size={17} /> : <span aria-hidden="true" style={{ fontSize: 20, lineHeight: 1 }}>×</span>}
                {displayedCorrectly ? "Você acertou" : `Resposta: ${displayedItem.correct ? "Certo" : "Errado"}`}
              </div>
              <p style={{ margin: "8px 0 0", fontSize: 12.5, lineHeight: 1.58, color: "var(--muted)" }}>{displayedItem.explanation}</p>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "44px minmax(0, 1fr) 44px", gap: 10, alignItems: "center", marginTop: 14 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={goBack}
              disabled={previousHistoryIndex === null}
              aria-label="Ver questão respondida anterior"
              title="Questão anterior"
              style={{ minHeight: 42, padding: 0, fontSize: 20 }}
            >
              ←
            </button>
            <div className="stat-help" style={{ textAlign: "center" }}>
              {isReviewing
                ? `Respondida ${reviewIndex! + 1} de ${saved.history.length}`
                : answer === null
                  ? "Responda para liberar a próxima"
                  : "Resposta registrada · próxima liberada"}
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={goForward}
              disabled={!canGoForward}
              aria-label={isReviewing ? "Ver próxima questão respondida" : "Avançar para nova questão"}
              title={answer === null && !isReviewing ? "Responda a questão atual para avançar" : "Próxima questão"}
              style={{ minHeight: 42, padding: 0, fontSize: 20 }}
            >
              →
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, paddingTop: 42 }} aria-label={`Desempenho: ${correctCount} acertos e ${wrongCount} erros`}>
          <span className="stat-help" style={{ fontSize: 10, fontWeight: 800, color: "var(--success)" }}>{correctCount}</span>
          <div
            aria-hidden="true"
            style={{
              width: 14,
              height: 150,
              borderRadius: 999,
              overflow: "hidden",
              border: "1px solid var(--line)",
              background: "var(--surface-2)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            {totalAnswered > 0 && (
              <>
                <div style={{ height: `${correctShare}%`, background: "var(--success)", minHeight: correctCount > 0 ? 3 : 0 }} />
                <div style={{ height: `${wrongShare}%`, background: "var(--danger)", minHeight: wrongCount > 0 ? 3 : 0 }} />
              </>
            )}
          </div>
          <span className="stat-help" style={{ fontSize: 10, fontWeight: 800, color: "var(--danger)" }}>{wrongCount}</span>
          <span className="stat-help" style={{ fontSize: 9, writingMode: "vertical-rl", transform: "rotate(180deg)", marginTop: 2 }}>acertos · erros</span>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)", position: "relative", zIndex: 1 }}>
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
