"use client";

import { useState } from "react";

import type { QuestionOption } from "@/lib/admin-api";

type Props = {
  initialStatement?: string;
  initialExplanation?: string;
  initialOptions?: QuestionOption[];
  submitLabel: string;
  onSubmit: (input: { statement: string; explanation: string; options: QuestionOption[] }) => Promise<void>;
};

const emptyOption: QuestionOption = { body: "", is_correct: false, position: 0 };

export function QuestionForm({
  initialStatement = "",
  initialExplanation = "",
  initialOptions,
  submitLabel,
  onSubmit,
}: Props) {
  const [statement, setStatement] = useState(initialStatement);
  const [explanation, setExplanation] = useState(initialExplanation);
  const [options, setOptions] = useState<QuestionOption[]>(initialOptions?.length ? initialOptions : [{ ...emptyOption }]);
  const [error, setError] = useState<string | null>(null);

  function updateOption(index: number, patch: Partial<QuestionOption>) {
    setOptions((prev) => prev.map((opt, i) => (i === index ? { ...opt, ...patch } : opt)));
  }

  function addOption() {
    setOptions((prev) => [...prev, { ...emptyOption, position: prev.length + 1 }]);
  }

  function removeOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await onSubmit({
        statement,
        explanation,
        options: options.map((opt, i) => ({ ...opt, position: i + 1 })),
      });
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded border border-black/10 p-4 dark:border-white/20">
      {error && <p className="text-sm text-red-600">{error}</p>}

      <textarea
        required
        value={statement}
        onChange={(e) => setStatement(e.target.value)}
        placeholder="Enunciado"
        className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
      />
      <textarea
        value={explanation}
        onChange={(e) => setExplanation(e.target.value)}
        placeholder="Explicação (opcional)"
        className="w-full rounded border border-black/10 px-2 py-1 dark:border-white/20"
      />

      <div className="space-y-2">
        <p className="text-xs opacity-70">Alternativas</p>
        {options.map((option, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              required
              value={option.body}
              onChange={(e) => updateOption(i, { body: e.target.value })}
              placeholder={`Alternativa ${i + 1}`}
              className="flex-1 rounded border border-black/10 px-2 py-1 dark:border-white/20"
            />
            <label className="flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={option.is_correct}
                onChange={(e) => updateOption(i, { is_correct: e.target.checked })}
              />
              correta
            </label>
            <button
              type="button"
              onClick={() => removeOption(i)}
              disabled={options.length <= 1}
              className="text-xs text-red-600 disabled:opacity-40"
            >
              remover
            </button>
          </div>
        ))}
        <button type="button" onClick={addOption} className="text-xs underline">
          + adicionar alternativa
        </button>
      </div>

      <button type="submit" className="rounded bg-foreground px-3 py-1 text-background">
        {submitLabel}
      </button>
    </form>
  );
}
