"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { AwardIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { FoxReaction } from "@/components/fox-reaction";
import { HarrisonQuestionFigures } from "@/components/harrison-question-figures";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { playFeedbackSound } from "@/lib/audio-feedback";
import type { DeferredMockExamAnswer, MockExamAnswer, QuestionSource, StudyAnswer, StudyQuestion } from "@/lib/student-api";
import { toUserMessage } from "@/lib/errors";

export function describeSource(source: QuestionSource | null): { label: string; official: boolean } | null {
  if (!source) return { label: "Questão inédita O APROVADO", official: false };
  switch (source.type) {
    case "OFICIAL_IGEDUC":
    case "OFICIAL_OUTRA_BANCA": {
      // Método APROVADO: mostrar de qual prova a questão saiu (banca, órgão, ano).
      const exam = [source.board, source.organization, source.year ? String(source.year) : null]
        .filter((part): part is string => Boolean(part && part.trim()))
        .join(" · ");
      return { label: exam ? `Já caiu em prova · ${exam}` : "Já caiu em prova", official: true };
    }
    case "LEGADO_NAO_OFICIAL":
      return { label: "Questão de referência (não oficial)", official: false };
    case "MATERIAL_REFERENCIA_ADAPTADO":
      // Editorial/legal metadata stays in the backend catalogue, but the
      // study UI must not surface the old "adapted reference material" badge.
      return null;
    default:
      return { label: "Questão inédita O APROVADO", official: false };
  }
}

type AnswerState = "CORRETA" | "ERRADA" | "PULADA" | "RESPONDIDA" | "NAO_RESPONDIDA";
type Outcome = { state: AnswerState; selectedPosition: number | null; result: StudyAnswer | null };
type ReactionState = "correct" | "wrong" | null;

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
    out[a.question_id] = {
      state: typeof a.correct === "boolean" ? (a.correct ? "CORRETA" : "ERRADA") : "RESPONDIDA",
      selectedPosition: a.selected_position,
      result: typeof a.correct === "boolean" && typeof a.correct_option_position === "number" && typeof a.explanation === "string" ? {
        correct: a.correct,
        selected_position: a.selected_position,
        correct_option_position: a.correct_option_position,
        explanation: a.explanation,
      } : null,
    };
  }
  return out;
}

export type QuestionCarouselProps = {
  questions: StudyQuestion[];
  courseId?: string;
  onAnswer: (question: StudyQuestion, position: number) => Promise<StudyAnswer | DeferredMockExamAnswer>;
  title?: string;
  onComplete?: () => void;
  initialAnswers?: MockExamAnswer[];
  summaryAction?: ReactNode;
  /** Texto do botão que confirma a resposta (padrão: "Responder"). */
  confirmLabel?: string;
};

export function QuestionCarousel({ questions, courseId, onAnswer, title = "Questões da aula", onComplete, initialAnswers, summaryAction, confirmLabel = "Responder" }: QuestionCarouselProps) {
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>(() => initialOutcomes(questions, initialAnswers));
  const [pending, setPending] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [finished, setFinished] = useState(false);
  const [reaction, setReaction] = useState<ReactionState>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
  }, []);

  const [answerInputs, setAnswerInputs] = useState({ questions, initialAnswers });
  if (answerInputs.questions !== questions || answerInputs.initialAnswers !== initialAnswers) {
    setAnswerInputs({ questions, initialAnswers });
    const saved = initialOutcomes(questions, initialAnswers);
    setOutcomes((previous) => {
      const next = { ...previous };
      for (const [id, outcome] of Object.entries(saved)) {
        if (outcome.state !== "NAO_RESPONDIDA" && (!previous[id] || previous[id].state === "NAO_RESPONDIDA" || previous[id].state === "PULADA")) next[id] = outcome;
      }
      return next;
    });
  }

  const [renderedIndex, setRenderedIndex] = useState(index);
  const [slideDir, setSlideDir] = useState(1);
  if (index !== renderedIndex) {
    setSlideDir(index > renderedIndex ? 1 : -1);
    setRenderedIndex(index);
    setPending(null);
    setError("");
    setReaction(null);
  }

  if (questions.length === 0) return null;

  if (finished) {
    return (
      <CarouselSummary
        outcomes={outcomes}
        total={questions.length}
        summaryAction={summaryAction}
        onReview={() => {
          setFinished(false);
          setIndex(0);
        }}
      />
    );
  }

  const question = questions[index];
  const outcome = outcomes[question.id];
  const isLocked = outcome.state === "CORRETA" || outcome.state === "ERRADA" || outcome.state === "RESPONDIDA";
  const selectedPosition = isLocked ? outcome.selectedPosition : pending;
  const answeredCount = Object.values(outcomes).filter((o) => o.state !== "NAO_RESPONDIDA").length;
  const isLast = index === questions.length - 1;

  async function confirm() {
    if (!pending || isLocked || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await onAnswer(question, pending);
      if ("deferred" in result) {
        setOutcomes((prev) => ({ ...prev, [question.id]: { state: "RESPONDIDA", selectedPosition: pending, result: null } }));
        setAnnouncement("Resposta registrada.");
        return;
      }
      setOutcomes((prev) => ({
        ...prev,
        [question.id]: { state: result.correct ? "CORRETA" : "ERRADA", selectedPosition: pending, result },
      }));
      setAnnouncement(result.correct ? "Resposta correta." : "Resposta incorreta. Veja a explicação abaixo.");

      playFeedbackSound(result.correct ? "correct" : "wrong");
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      setReaction(result.correct ? "correct" : "wrong");
      reactionTimer.current = setTimeout(() => setReaction(null), result.correct ? 850 : 750);
    } catch (e) {
      setError(toUserMessage(e));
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
          if (!source) return null;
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
        <p style={{ fontWeight: 700, fontSize: 14, margin: "10px 0 12px", whiteSpace: "pre-line" }}>{question.statement}</p>
        {courseId && question.source?.type === "MATERIAL_REFERENCIA_ADAPTADO" && <HarrisonQuestionFigures key={question.id} courseId={courseId} questionId={question.id}/>}

        <fieldset style={{ display: "grid", gap: 8, border: 0, padding: 0, margin: 0 }} disabled={submitting}>
          <legend className="sr-only">Alternativas</legend>
          {question.options.map((option, _index, options) => {
            // Certo/errado: mostra só "Certo" e "Errado", sem letra.
            const trueFalse = options.length === 2 && options.every((o) => /^(certo|errado)$/i.test(o.body.trim()));
            const isSelected = selectedPosition === option.position;
            const isCorrectOption = isLocked && outcome.result?.correct_option_position === option.position;
            const isWrongSelected = isLocked && isSelected && !isCorrectOption;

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
                  {trueFalse ? option.body : `${String.fromCharCode(64 + option.position)}. ${option.body}`}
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

      {outcome.state === "PULADA" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <FoxReaction reaction="retry" size={42} />
          <p className="stat-help" style={{ margin: 0 }}>
            Você pulou esta questão. Pode respondê-la a qualquer momento.
          </p>
        </div>
      )}

      {isLocked && outcome.result && (
        <div
          style={{
            marginTop: 12,
            padding: 14,
            borderRadius: 12,
            border: `1px solid ${outcome.result.correct ? "var(--success)" : "var(--danger)"}`,
            display: "grid",
            gridTemplateColumns: reaction ? "minmax(0,1fr) auto" : "1fr",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div>
            <strong>{outcome.result.correct ? "Você acertou." : "Você errou."}</strong>
            {/* Comentário no formato de aula (gabarito, explicação e análise das alternativas). */}
            <div style={{ display: "grid", gap: 8, marginTop: 8, fontSize: 13, lineHeight: 1.6 }}>
              <span className="eyebrow" style={{ color: "var(--primary)" }}>Comentário</span>
              <LessonMarkdown content={outcome.result.explanation} fontScale={0.8} />
            </div>
          </div>
          {reaction && (
            <div style={{ animation: "rise .16s ease both" }}>
              <FoxReaction reaction={reaction} size={76} />
            </div>
          )}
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
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i - 1)} disabled={submitting || index === 0}>
            <ChevronLeftIcon size={16} />
            Anterior
          </button>
          <button type="button" className="btn-secondary" onClick={() => setIndex((i) => i + 1)} disabled={submitting || isLast}>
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
              {submitting ? "Enviando..." : confirmLabel}
            </button>
          )}
          {isLast && (
            <button type="button" className="btn-primary" disabled={submitting} onClick={onComplete ?? (() => setFinished(true))}>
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
  const skipped = values.filter((o) => o.state === "PULADA").length;
  const unanswered = values.filter((o) => o.state === "NAO_RESPONDIDA").length;
  const responded = values.filter((o) => o.state === "RESPONDIDA").length;
  const graded = correct + wrong;
  const hasGraded = graded > 0;
  const percent = hasGraded ? Math.round((correct / graded) * 100) : 0;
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
      <div style={{ display: "grid", gridTemplateColumns: hasGraded ? "repeat(4, minmax(0,1fr))" : "repeat(3, minmax(0,1fr))", gap: 12, fontSize: 13 }}>
        {hasGraded ? (
          <>
            <div>
              <div className="stat-help">Corretas</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{correct}</div>
            </div>
            <div>
              <div className="stat-help">Erradas</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--danger)" }}>{wrong}</div>
            </div>
          </>
        ) : (
          <div>
            <div className="stat-help">Respondidas</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{responded}</div>
          </div>
        )}
        <div>
          <div className="stat-help">Puladas</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{skipped}</div>
        </div>
        <div>
          <div className="stat-help">Não respondidas</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{unanswered}</div>
        </div>
      </div>
      {hasGraded && (
        <div className="notice" style={{ marginTop: 14 }}>
          <strong>
            Desempenho: {percent}% ({tier.label})
          </strong>
          <p style={{ margin: "4px 0 0" }}>Recomendação: {tier.recommendation}.</p>
        </div>
      )}
      {!hasGraded && responded > 0 && (
        <div className="notice" style={{ marginTop: 14 }}>
          <strong>Simulado sem correção.</strong>
          <p style={{ margin: "4px 0 0" }}>
            Estas questões não têm gabarito no material de origem. Suas respostas ficam registradas nesta rodada, mas não há acerto, erro ou desempenho para calcular.
          </p>
        </div>
      )}
      <button type="button" className="btn-secondary" style={{ marginTop: 14 }} onClick={onReview}>
        Rever questões
      </button>
      {summaryAction}
    </div>
  );
}
