"use client";

import { useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { submitStudyAnswer, type StudyAnswer, type StudyQuestion } from "@/lib/student-api";

/**
 * PULAR ≠ ERRAR: skipping is a distinct, explicit action from getting a
 * question wrong, and a question the student never touched stays
 * NAO_RESPONDIDA rather than being folded into either bucket.
 */
type AnswerState = "CORRETA" | "ERRADA" | "PULADA" | "NAO_RESPONDIDA";

type Outcome = { state: AnswerState; selectedPosition: number | null; result: StudyAnswer | null };

function initialOutcomes(questions: StudyQuestion[]): Record<string, Outcome> {
  const out: Record<string, Outcome> = {};
  for (const question of questions) {
    out[question.id] = { state: "NAO_RESPONDIDA", selectedPosition: null, result: null };
  }
  return out;
}

/**
 * One question at a time instead of a stacked list — the discipline/topic
 * doesn't page students through a wall of questions. Answering grades
 * server-side via submitStudyAnswer (never decided client-side), and a
 * confirmed answer locks: it can't be silently changed after correction.
 */
export function QuestionCarousel({ courseId, questions }: { courseId: string; questions: StudyQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>(() => initialOutcomes(questions));
  const [pending, setPending] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [finished, setFinished] = useState(false);

  // Reset the uncommitted selection when moving to a different question,
  // adjusted during render (React's documented pattern) instead of an
  // effect, so it lands in the same commit as the navigation.
  const [renderedIndex, setRenderedIndex] = useState(index);
  if (index !== renderedIndex) {
    setRenderedIndex(index);
    setPending(null);
    setError("");
  }

  if (questions.length === 0) return null;

  if (finished) {
    return (
      <CarouselSummary
        outcomes={outcomes}
        total={questions.length}
        onReview={() => {
          setFinished(false);
          setIndex(0);
        }}
      />
    );
  }

  const question = questions[index];
  const outcome = outcomes[question.id];
  const isLocked = outcome.state === "CORRETA" || outcome.state === "ERRADA";
  const selectedPosition = isLocked ? outcome.selectedPosition : pending;
  const answeredCount = Object.values(outcomes).filter((o) => o.state !== "NAO_RESPONDIDA").length;
  const isLast = index === questions.length - 1;

  async function confirm() {
    if (!pending || isLocked || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await submitStudyAnswer(courseId, question.id, pending);
      setOutcomes((prev) => ({
        ...prev,
        [question.id]: { state: result.correct ? "CORRETA" : "ERRADA", selectedPosition: pending, result },
      }));
      setAnnouncement(result.correct ? "Resposta correta." : "Resposta incorreta. Veja a explicação abaixo.");
    } catch (e) {
      setError(String(e));
    } finally {
      setSubmitting(false);
    }
  }

  function skip() {
    if (isLocked || submitting) return;
    setOutcomes((prev) => ({ ...prev, [question.id]: { state: "PULADA", selectedPosition: null, result: null } }));
    setAnnouncement("Questão pulada.");
    if (!isLast) setIndex((i) => i + 1);
  }

  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <div className="panel-title">
        <h2>Questões da aula</h2>
        <span>
          Questão {index + 1} de {questions.length}
        </span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }} />
      </div>

      <p style={{ fontWeight: 700, fontSize: 14, margin: "16px 0 12px" }}>{question.statement}</p>

      <fieldset style={{ display: "grid", gap: 8, border: 0, padding: 0, margin: 0 }} disabled={submitting}>
        <legend className="sr-only">Alternativas</legend>
        {question.options.map((option) => {
          const isSelected = selectedPosition === option.position;
          const isCorrectOption = isLocked && outcome.result?.correct_option_position === option.position;
          const isWrongSelected = isLocked && isSelected && !isCorrectOption;

          return (
            <label
              key={option.id}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                padding: 12,
                border: "1px solid",
                borderColor: isCorrectOption ? "var(--success)" : isWrongSelected ? "var(--danger)" : "var(--line)",
                borderRadius: 10,
                background: isCorrectOption
                  ? "color-mix(in srgb, var(--success) 10%, transparent)"
                  : isWrongSelected
                    ? "color-mix(in srgb, var(--danger) 8%, transparent)"
                    : "transparent",
                cursor: isLocked ? "default" : "pointer",
              }}
            >
              <input
                type="radio"
                name={question.id}
                checked={isSelected}
                disabled={isLocked}
                onChange={() => setPending(option.position)}
                style={{ marginTop: 3 }}
              />
              <span>
                {String.fromCharCode(64 + option.position)}. {option.body}
              </span>
            </label>
          );
        })}
      </fieldset>

      {error && (
        <div className="notice" style={{ marginTop: 10, borderColor: "var(--danger)" }}>
          {error}
        </div>
      )}

      {outcome.state === "PULADA" && (
        <p className="stat-help" style={{ marginTop: 10 }}>
          Você pulou esta questão. Pode respondê-la a qualquer momento.
        </p>
      )}

      {isLocked && outcome.result && (
        <div
          style={{
            marginTop: 12,
            padding: 14,
            borderRadius: 12,
            border: `1px solid ${outcome.result.correct ? "var(--success)" : "var(--danger)"}`,
          }}
        >
          <strong>{outcome.result.correct ? "Você acertou." : "Você errou."}</strong>
          <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.6 }}>{outcome.result.explanation}</p>
        </div>
      )}

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 8,
          marginTop: 16,
          paddingTop: 16,
          borderTop: "1px solid var(--line)",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i - 1)} disabled={index === 0}>
            <ChevronLeftIcon size={16} />
            Anterior
          </button>
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i + 1)} disabled={isLast}>
            Próxima
            <ChevronRightIcon size={16} />
          </button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!isLocked && (
            <button type="button" className="btn-secondary" onClick={skip} disabled={submitting}>
              Pular
            </button>
          )}
          {!isLocked && (
            <button type="button" className="btn-primary" onClick={confirm} disabled={!pending || submitting}>
              {submitting ? "Enviando..." : "Responder"}
            </button>
          )}
          {isLast && (
            <button type="button" className="btn-primary" onClick={() => setFinished(true)}>
              Concluir revisão
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CarouselSummary({
  outcomes,
  total,
  onReview,
}: {
  outcomes: Record<string, Outcome>;
  total: number;
  onReview: () => void;
}) {
  const values = Object.values(outcomes);
  const correct = values.filter((o) => o.state === "CORRETA").length;
  const wrong = values.filter((o) => o.state === "ERRADA").length;
  const skipped = values.filter((o) => o.state === "PULADA").length;
  const unanswered = values.filter((o) => o.state === "NAO_RESPONDIDA").length;
  const graded = correct + wrong;
  const percent = graded > 0 ? Math.round((correct / graded) * 100) : 0;
  const tier =
    percent < 50
      ? { label: "dificuldade alta", recommendation: "revisar a aula e responder uma nova rodada" }
      : percent < 75
        ? { label: "atenção", recommendation: "fazer uma revisão curta" }
        : { label: "domínio satisfatório", recommendation: "revisão espaçada" };

  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <div className="panel-title">
        <h2>Resumo da rodada</h2>
        <span>{total} questões</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 12, fontSize: 13 }}>
        <div>
          <div className="stat-help">Corretas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{correct}</div>
        </div>
        <div>
          <div className="stat-help">Erradas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--danger)" }}>{wrong}</div>
        </div>
        <div>
          <div className="stat-help">Puladas</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{skipped}</div>
        </div>
        <div>
          <div className="stat-help">Não respondidas</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{unanswered}</div>
        </div>
      </div>
      {graded > 0 && (
        <div className="notice" style={{ marginTop: 14 }}>
          <strong>
            Desempenho: {percent}% ({tier.label})
          </strong>
          <p style={{ margin: "4px 0 0" }}>Recomendação: {tier.recommendation}.</p>
        </div>
      )}
      <button type="button" className="btn-secondary" style={{ marginTop: 14 }} onClick={onReview}>
        Rever questões
      </button>
    </div>
  );
}
