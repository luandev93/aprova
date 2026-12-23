"use client";

import { useState, type ReactNode } from "react";
import { AwardIcon } from "@/components/icons";
import { LessonMarkdown } from "@/components/lesson-markdown";
import { describeSource } from "@/components/question-carousel";
import { playFeedbackSound } from "@/lib/audio-feedback";
import { toUserMessage } from "@/lib/errors";
import { submitStudyAnswer, type StudyAnswer, type StudyQuestion } from "@/lib/student-api";

/**
 * Questão no meio do texto da aula, interativa: o aluno escolhe e toca em
 * "Ver gabarito e comentário"; só então o servidor devolve a resposta certa e o
 * comentário. A resposta fica guardada como em qualquer outra questão do curso.
 */
export function InlineQuestionCard({
  courseId,
  question,
  onAnswerSaved,
  context,
}: {
  courseId: string;
  question: StudyQuestion;
  onAnswerSaved: (questionId: string, answer: StudyAnswer) => void;
  /** Onde a questão está (ex.: "Direito Penal › Culpabilidade"), mostrado acima do enunciado. */
  context?: ReactNode;
}) {
  const [pending, setPending] = useState<number | null>(null);
  const [local, setLocal] = useState<StudyAnswer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const answer = question.answer ?? local;
  const selected = answer ? answer.selected_position : pending;
  const source = describeSource(question.source);

  async function confirm() {
    if (!pending || answer || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await submitStudyAnswer(courseId, question.id, pending);
      setLocal(result);
      onAnswerSaved(question.id, result);
      playFeedbackSound(result.correct ? "correct" : "wrong");
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="iq" data-hl-skip aria-label="Questão">
      <header className="iq__head">
        <span className="iq__tag">Questão</span>
        {source && (
          <span className={`iq__source${source.official ? " is-official" : ""}`}>
            <AwardIcon size={12} />
            {source.label}
          </span>
        )}
      </header>
      {context && <p className="iq__context">{context}</p>}
      <p className="iq__statement">{question.statement}</p>
      <fieldset className="iq__options" disabled={submitting}>
        <legend className="sr-only">Alternativas</legend>
        {question.options.map((option, _i, options) => {
          const trueFalse = options.length === 2 && options.every((o) => /^(certo|errado)$/i.test(o.body.trim()));
          const isSelected = selected === option.position;
          const isCorrect = Boolean(answer) && answer?.correct_option_position === option.position;
          const isWrong = Boolean(answer) && isSelected && !isCorrect;
          return (
            <label key={option.id} className={`iq__option${isCorrect ? " is-correct" : ""}${isWrong ? " is-wrong" : ""}${isSelected && !answer ? " is-selected" : ""}`}>
              <input type="radio" name={`iq-${question.id}`} checked={isSelected} disabled={Boolean(answer)} onChange={() => setPending(option.position)} />
              <span>{trueFalse ? option.body : `${String.fromCharCode(64 + option.position)}. ${option.body}`}</span>
            </label>
          );
        })}
      </fieldset>
      {error && <p className="iq__error" role="alert">{error}</p>}
      {!answer && (
        <div className="iq__actions">
          <button type="button" className="btn-primary" onClick={confirm} disabled={!pending || submitting}>
            {submitting ? "Enviando..." : "Ver gabarito e comentário"}
          </button>
        </div>
      )}
      {answer && (
        <div className={`iq__result ${answer.correct ? "is-ok" : "is-bad"}`} role="status">
          <strong>{answer.correct ? "Você acertou." : "Você errou."}</strong>
          {answer.explanation.trim() && (
            <div className="iq__comment">
              <span className="eyebrow">Comentário</span>
              <LessonMarkdown content={answer.explanation} fontScale={0.8} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
