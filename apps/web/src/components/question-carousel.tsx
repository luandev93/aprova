"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { AwardIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { HarrisonQuestionFigures } from "@/components/harrison-question-figures";
import type { DeferredMockExamAnswer, MockExamAnswer, QuestionSource, StudyAnswer, StudyQuestion } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

// A origem detalhada continua preservada nos metadados para auditoria,
// mas a interface do aluno mostra apenas se a questão já caiu em prova.
function describeSource(source: QuestionSource | null): { label: string; official: boolean } {
  if (!source) return { label: "Questão inédita APROVA", official: false };
  switch (source.type) {
    case "OFICIAL_IGEDUC":
    case "OFICIAL_OUTRA_BANCA":
      return { label: "Já caiu em prova", official: true };
    case "LEGADO_NAO_OFICIAL":
    case "MATERIAL_REFERENCIA_ADAPTADO":
      return { label: "Questão de referência (não oficial)", official: false };
    default:
      return { label: "Questão inédita APROVA", official: false };
  }
}

type AnswerState = "CORRETA" | "ERRADA" | "RESPONDIDA" | "NAO_RESPONDIDA";

type Outcome = { state: AnswerState; selectedPosition: number | null; result: StudyAnswer | null };

function isDeferredMockExamAnswer(
  result: StudyAnswer | DeferredMockExamAnswer,
): result is DeferredMockExamAnswer {
  return "deferred" in result && result.deferred === true;
}

// Traditional simulados rehydrate the selected alternative without exposing
// correctness or explanation before submission. Immediate-feedback answers
// retain the richer StudyAnswer payload.
function initialOutcomes(questions: StudyQuestion[], initialAnswers?: MockExamAnswer[]): Record<string, Outcome> {
  const out: Record<string, Outcome> = {};
  for (const question of questions) {
    const answer = question.answer;
    out[question.id] = answer
      ? { state: answer.correct ? "CORRETA" : "ERRADA", selectedPosition: answer.selected_position, result: answer }
      : { state: "NAO_RESPONDIDA", selectedPosition: null, result: null };
  }
  for (const a of initialAnswers ?? []) {
    if (!out[a.question_id]) continue;
    if (typeof a.correct !== "boolean" || typeof a.correct_option_position !== "number" || typeof a.explanation !== "string") {
      out[a.question_id] = {
        state: "RESPONDIDA",
        selectedPosition: a.selected_position,
        result: null,
      };
      continue;
    }
    out[a.question_id] = {
      state: a.correct ? "CORRETA" : "ERRADA",
      selectedPosition: a.selected_position,
      result: {
        correct: a.correct,
        selected_position: a.selected_position,
        correct_option_position: a.correct_option_position,
        explanation: a.explanation,
      },
    };
  }
  return out;
}

export type QuestionCarouselProps = {
  questions: StudyQuestion[];
  /** Course scope is required for protected Harrison images; used for lessons and mock exams. */
  courseId?: string;
  /** Grades or records one answer server-side — the carousel never decides correctness itself. */
  onAnswer: (question: StudyQuestion, position: number) => Promise<StudyAnswer | DeferredMockExamAnswer>;
  /** Panel heading — "Questões da aula" by default, override for other contexts (e.g. a simulado). */
  title?: string;
  /**
   * Called when the student clicks "Concluir revisão" on the last
   * question, instead of showing the built-in local summary. Use this
   * when the caller has its own (e.g. server-computed) results view —
   * a mock exam submits and shows a per-subject breakdown, which the
   * generic local tally here can't reflect.
   */
  onComplete?: () => void;
  /** Already-recorded answers to rehydrate on mount — resumes an in-progress mock exam after a reload. */
  initialAnswers?: MockExamAnswer[];
  /** Optional contextual action displayed beside "Rever questões" in the local summary. */
  summaryAction?: ReactNode;
};

/**
 * One question at a time instead of a stacked list — the discipline/topic
 * doesn't page students through a wall of questions. Grading is delegated
 * to the caller via onAnswer (lesson study and mock exams grade through
 * different endpoints), and a confirmed answer locks: it can't be silently
 * changed after correction.
 */
export function QuestionCarousel({ questions, courseId, onAnswer, title = "Questões da aula", onComplete, initialAnswers, summaryAction }: QuestionCarouselProps) {
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>(() => initialOutcomes(questions, initialAnswers));
  const [pending, setPending] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [finished, setFinished] = useState(false);

  // A request can finish after a lesson was closed and reopened. Hydrate the
  // server-confirmed answer without discarding the current round or selection.
  const [answerInputs, setAnswerInputs] = useState({ questions, initialAnswers });
  if (answerInputs.questions !== questions || answerInputs.initialAnswers !== initialAnswers) {
    setAnswerInputs({ questions, initialAnswers });
    const saved = initialOutcomes(questions, initialAnswers);
    setOutcomes((previous) => {
      let next = previous;
      for (const [id, outcome] of Object.entries(saved)) {
        if (outcome.state !== "NAO_RESPONDIDA" && (!previous[id] || previous[id].state === "NAO_RESPONDIDA")) {
          if (next === previous) next = { ...previous };
          next[id] = outcome;
        }
      }
      return next;
    });
  }

  // Reset the uncommitted selection when moving to a different question,
  // adjusted during render (React's documented pattern) instead of an
  // effect, so it lands in the same commit as the navigation. The same
  // diff also picks which way the next question should slide in from.
  const [renderedIndex, setRenderedIndex] = useState(index);
  const [slideDir, setSlideDir] = useState(1);
  if (index !== renderedIndex) {
    setSlideDir(index > renderedIndex ? 1 : -1);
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
        summaryAction={summaryAction}
      />
    );
  }

  const question = questions[index];
  const outcome = outcomes[question.id];
  const isLocked = outcome.state !== "NAO_RESPONDIDA";
  const selectedPosition = isLocked ? outcome.selectedPosition : pending;
  const answeredCount = Object.values(outcomes).filter((o) => o.state !== "NAO_RESPONDIDA").length;
  const isLast = index === questions.length - 1;

  async function confirm() {
    if (!pending || isLocked || submitting) return;
    const position = pending;
    setSubmitting(true);
    setError("");
    try {
      const result = await onAnswer(question, position);
      if (isDeferredMockExamAnswer(result)) {
        setOutcomes((prev) => ({
          ...prev,
          [question.id]: { state: "RESPONDIDA", selectedPosition: position, result: null },
        }));
        setAnnouncement("Resposta registrada.");
      } else {
        const gradedResult: StudyAnswer = result;
        setOutcomes((prev) => ({
          ...prev,
          [question.id]: {
            state: gradedResult.correct ? "CORRETA" : "ERRADA",
            selectedPosition: position,
            result: gradedResult,
          },
        }));
        setAnnouncement(gradedResult.correct ? "Resposta correta." : "Resposta incorreta. Veja a explicação abaixo.");
      }
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setSubmitting(false);
    }
  }


  return (
    <div className="panel" style={{ marginTop: 16 }}>
      <div className="panel-title">
        <h2>{title}</h2>
        <span>
          Questão {index + 1} de {questions.length}
        </span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }} />
      </div>

      <div key={question.id} className="q-slide" style={{ "--slide-dir": slideDir } as CSSProperties}>
        {(() => {
          const source = describeSource(question.source);
          return (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                marginTop: 14,
                padding: "3px 9px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                color: source.official ? "var(--primary)" : "var(--muted)",
                background: source.official ? "var(--primary-soft)" : "var(--surface-2, rgba(127,127,127,0.12))",
              }}
            >
              <AwardIcon size={12} />
              {source.label}
            </span>
          );
        })()}
        <p style={{ fontWeight: 700, fontSize: 14, margin: "10px 0 12px" }}>{question.statement}</p>
        {courseId && question.source?.ref?.startsWith("HARRISON20E:") && (
          <HarrisonQuestionFigures key={question.id} courseId={courseId} questionId={question.id} />
        )}

        <fieldset style={{ display: "grid", gap: 8, border: 0, padding: 0, margin: 0 }} disabled={submitting}>
          <legend className="sr-only">Alternativas</legend>
          {question.options.map((option) => {
            const isSelected = selectedPosition === option.position;
            const grading = outcome.result;
            const feedbackRevealed = grading !== null;
            const isCorrectOption = grading !== null && grading.correct_option_position === option.position;
            const isWrongSelected = feedbackRevealed && isSelected && !isCorrectOption;

            return (
              <label
                key={option.id}
                className="q-option"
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
      </div>

      {error && (
        <div className="notice" style={{ marginTop: 10, borderColor: "var(--danger)" }}>
          {error}
        </div>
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
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i - 1)} disabled={index === 0 || submitting}>
            <ChevronLeftIcon size={16} />
            Anterior
          </button>
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i + 1)} disabled={isLast || submitting}>
            Próxima
            <ChevronRightIcon size={16} />
          </button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!isLocked && (
            <button type="button" className="btn-primary" onClick={confirm} disabled={!pending || submitting}>
              {submitting ? "Enviando..." : "Responder"}
            </button>
          )}
          {isLast && (
            <button type="button" className="btn-primary" onClick={onComplete ?? (() => setFinished(true))} disabled={submitting}>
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
  summaryAction,
}: {
  outcomes: Record<string, Outcome>;
  total: number;
  onReview: () => void;
  summaryAction?: ReactNode;
}) {
  const values = Object.values(outcomes);
  const correct = values.filter((o) => o.state === "CORRETA").length;
  const wrong = values.filter((o) => o.state === "ERRADA").length;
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 12, fontSize: 13 }}>
        <div>
          <div className="stat-help">Corretas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{correct}</div>
        </div>
        <div>
          <div className="stat-help">Erradas</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--danger)" }}>{wrong}</div>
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
      <div className="carousel-summary-actions">
        <button type="button" className="btn-secondary" onClick={onReview}>
          Rever questões
        </button>
        {summaryAction}
      </div>
    </div>
  );
}
