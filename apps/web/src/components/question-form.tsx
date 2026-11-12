"use client";

import { AppForm } from "@/components/app-form";
import { useState } from "react";

import type { QuestionOption } from "@/lib/admin-api";
import { toUserMessage } from "@/lib/errors";

type Props = {
  initialStatement?: string;
  initialExplanation?: string;
  initialOptions?: QuestionOption[];
  submitLabel: string;
  onSubmit: (input: { statement: string; explanation: string; options: QuestionOption[] }) => Promise<void>;
};

function emptyOptions(): QuestionOption[] {
  return Array.from({ length: 5 }, (_, index) => ({
    body: "",
    is_correct: false,
    position: index + 1,
  }));
}

function normalizeOptions(options?: QuestionOption[]): QuestionOption[] {
  if (!options?.length) return emptyOptions();
  return Array.from({ length: 5 }, (_, index) => ({
    body: options[index]?.body ?? "",
    is_correct: options[index]?.is_correct ?? false,
    position: index + 1,
  }));
}

export function QuestionForm({
  initialStatement = "",
  initialExplanation = "",
  initialOptions,
  submitLabel,
  onSubmit,
}: Props) {
  const [statement, setStatement] = useState(initialStatement);
  const [explanation, setExplanation] = useState(initialExplanation);
  const [options, setOptions] = useState<QuestionOption[]>(() => normalizeOptions(initialOptions));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateOption(index: number, body: string) {
    setOptions((current) =>
      current.map((option, optionIndex) => (optionIndex === index ? { ...option, body } : option)),
    );
  }

  function selectCorrectOption(index: number) {
    setOptions((current) =>
      current.map((option, optionIndex) => ({ ...option, is_correct: optionIndex === index })),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (options.some((option) => !option.body.trim())) {
      setError("Preencha as cinco alternativas.");
      return;
    }
    if (options.filter((option) => option.is_correct).length !== 1) {
      setError("Selecione exatamente uma alternativa correta.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        statement: statement.trim(),
        explanation: explanation.trim(),
        options: options.map((option, index) => ({ ...option, body: option.body.trim(), position: index + 1 })),
      });
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppForm
      onSubmit={handleSubmit}
      className="space-y-3 rounded border border-black/10 p-4 dark:border-white/20"
      aria-busy={submitting}
    >
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <label className="block space-y-1">
        <span className="text-xs font-medium">Enunciado</span>
        <textarea
          required
          value={statement}
          onChange={(event) => setStatement(event.target.value)}
          className="resize-none w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium">Explicação pedagógica</span>
        <textarea
          value={explanation}
          onChange={(event) => setExplanation(event.target.value)}
          className="resize-none w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
        />
      </label>

      <fieldset className="space-y-2">
        <legend className="text-xs font-medium">Alternativas — selecione o único gabarito correto</legend>
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="radio"
              name="correct-option"
              checked={option.is_correct}
              onChange={() => selectCorrectOption(index)}
              aria-label={`Marcar alternativa ${String.fromCharCode(65 + index)} como correta`}
            />
            <label className="flex flex-1 items-center gap-2">
              <span className="w-5 text-xs font-semibold" aria-hidden="true">
                {String.fromCharCode(65 + index)}
              </span>
              <input
                required
                value={option.body}
                onChange={(event) => updateOption(index, event.target.value)}
                aria-label={`Texto da alternativa ${String.fromCharCode(65 + index)}`}
                className="min-w-0 flex-1 rounded border border-black/10 px-2 py-1 dark:border-white/20"
              />
            </label>
          </div>
        ))}
      </fieldset>

      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-foreground px-3 py-1 text-background disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submitting ? "Salvando..." : submitLabel}
      </button>
    </AppForm>
  );
}

