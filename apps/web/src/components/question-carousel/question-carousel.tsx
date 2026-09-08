"use client";

import { useId, useState } from "react";

import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, SkipIcon, XIcon } from "@/components/icons";

import {
  type CarouselOutcomes,
  type CarouselQuestion,
  type QuestionCarouselProps,
  initialOutcomes,
  optionLetter,
} from "./types";

/**
 * Single-question-at-a-time study flow: discipline/topic/difficulty header,
 * progress, the statement, alternatives A–E, and (after confirming) the
 * pedagogical correction. Skipping and answering are distinct, explicit
 * actions — nothing here is inferred from a gesture or from silently moving
 * on, and a confirmed answer can't be changed without the student going
 * through the same explicit flow again.
 */
export function QuestionCarousel({ questions, onAnswer, onComplete }: QuestionCarouselProps) {
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<CarouselOutcomes>(() => initialOutcomes(questions));
  const [pendingSelection, setPendingSelection] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const legendId = useId();

  // Reset local (uncommitted) selection when moving to a different question.
  // Committed outcomes live in `outcomes` and don't need resetting. Adjusted
  // during render (React's documented pattern for this) rather than in an
  // effect, so the reset lands in the same commit as the navigation.
  const [renderedIndex, setRenderedIndex] = useState(index);
  if (index !== renderedIndex) {
    setRenderedIndex(index);
    setPendingSelection(null);
    setError(null);
  }

  if (questions.length === 0) {
    return <p className="stat-help">Nenhuma questão disponível para esta aula.</p>;
  }

  const question = questions[index];
  const outcome = outcomes[question.id];
  const isLocked = outcome.state === "CORRETA" || outcome.state === "ERRADA";
  const selectedOptionId = isLocked ? outcome.selectedOptionId : pendingSelection;
  const answeredCount = Object.values(outcomes).filter((o) => o.state !== "NAO_RESPONDIDA").length;
  const isLast = index === questions.length - 1;

  function updateOutcome(questionId: string, next: CarouselOutcomes[string]) {
    setOutcomes((prev) => ({ ...prev, [questionId]: next }));
  }

  async function confirmAnswer() {
    if (!pendingSelection || isLocked || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await onAnswer(question, pendingSelection);
      updateOutcome(question.id, {
        state: result.correct ? "CORRETA" : "ERRADA",
        selectedOptionId: pendingSelection,
        result,
      });
      setAnnouncement(
        result.correct ? "Resposta correta." : "Resposta incorreta. Veja a explicação abaixo.",
      );
    } catch {
      setError("Não foi possível enviar sua resposta. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  function skip() {
    if (isLocked || submitting) return;
    updateOutcome(question.id, { state: "PULADA", selectedOptionId: null, result: null });
    setAnnouncement("Questão pulada.");
    if (!isLast) setIndex((i) => i + 1);
  }

  function goPrev() {
    if (index > 0) setIndex((i) => i - 1);
  }

  function goNext() {
    if (!isLast) setIndex((i) => i + 1);
  }

  return (
    <section className="panel flex flex-col gap-4" aria-label="Carrossel de questões">
      <CarouselHeader question={question} index={index} total={questions.length} answeredCount={answeredCount} />

      <p className="text-base leading-relaxed">{question.statement}</p>

      <fieldset className="flex flex-col gap-2" disabled={submitting}>
        <legend id={legendId} className="sr-only">
          Alternativas
        </legend>
        {question.options.map((option, i) => {
          const isSelected = selectedOptionId === option.id;
          const isCorrectOption = isLocked && outcome.result?.correctOptionId === option.id;
          const isWrongSelected = isLocked && isSelected && !isCorrectOption;

          return (
            <label
              key={option.id}
              className="flex items-start gap-3 rounded-lg border p-3 text-sm"
              style={{
                borderColor: isCorrectOption
                  ? "var(--success)"
                  : isWrongSelected
                    ? "var(--danger)"
                    : "var(--line)",
                background: isCorrectOption
                  ? "var(--success-soft)"
                  : isWrongSelected
                    ? "var(--danger-soft)"
                    : isSelected
                      ? "var(--primary-soft)"
                      : "var(--surface)",
                cursor: isLocked ? "default" : "pointer",
              }}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                value={option.id}
                checked={isSelected}
                disabled={isLocked}
                onChange={() => setPendingSelection(option.id)}
                className="mt-1"
              />
              <span>
                <strong>{optionLetter(i)})</strong> {option.body}
              </span>
              {isCorrectOption && <CheckIcon size={16} style={{ color: "var(--success)", marginLeft: "auto" }} />}
              {isWrongSelected && <XIcon size={16} style={{ color: "var(--danger)", marginLeft: "auto" }} />}
            </label>
          );
        })}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      )}

      {outcome.state === "PULADA" && (
        <p className="stat-help">Você pulou esta questão. Pode respondê-la a qualquer momento.</p>
      )}

      {isLocked && outcome.result && (
        <div
          className="rounded-lg border p-3 text-sm"
          style={{
            borderColor: outcome.result.correct ? "var(--success)" : "var(--danger)",
            background: outcome.result.correct ? "var(--success-soft)" : "var(--danger-soft)",
          }}
        >
          <p className="font-semibold">{outcome.result.correct ? "Você acertou." : "Você errou."}</p>
          {outcome.result.explanation && <p className="stat-help mt-1">{outcome.result.explanation}</p>}
        </div>
      )}

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: "var(--line)" }}>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={goPrev} disabled={index === 0}>
            <ChevronLeftIcon size={16} /> Anterior
          </button>
          <button type="button" className="btn-secondary" onClick={goNext} disabled={isLast}>
            Próxima <ChevronRightIcon size={16} />
          </button>
        </div>
        <div className="flex gap-2">
          {!isLocked && (
            <button type="button" className="btn-secondary" onClick={skip} disabled={submitting}>
              <SkipIcon size={16} /> Pular
            </button>
          )}
          {!isLocked && (
            <button type="button" className="btn-primary" onClick={confirmAnswer} disabled={!pendingSelection || submitting}>
              {submitting ? "Enviando..." : "Responder"}
            </button>
          )}
          {isLast && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => onComplete?.(outcomes)}
            >
              Concluir revisão
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function CarouselHeader({
  question,
  index,
  total,
  answeredCount,
}: {
  question: CarouselQuestion;
  index: number;
  total: number;
  answeredCount: number;
}) {
  const percent = Math.round((answeredCount / total) * 100);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
        {question.subject && <span className="font-semibold">{question.subject}</span>}
        {question.topic && <span>• {question.topic}</span>}
        {question.difficulty && <span>• {question.difficulty}</span>}
        <span className="ml-auto">
          Questão {index + 1} de {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        aria-valuetext={`${answeredCount} de ${total} questões concluídas`}
        style={{ background: "var(--surface-muted)", borderRadius: 999, height: 6, overflow: "hidden" }}
      >
        <div style={{ width: `${percent}%`, background: "var(--primary)", height: "100%" }} />
      </div>
    </div>
  );
}
