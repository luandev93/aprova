"use client";

import { useEffect, useId, useRef, useState } from "react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Excluir",
  cancelLabel = "Cancelar",
  confirmationText,
  confirmationLabel,
  intent = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmationText?: string;
  confirmationLabel?: string;
  intent?: "danger" | "warning";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setTyped("");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const confirmationMatches = !confirmationText || typed.trim() === confirmationText;
  const confirmClass = intent === "warning"
    ? "rounded border border-amber-600 bg-amber-600 px-3 py-1 text-sm text-white disabled:opacity-50"
    : "rounded border border-red-600 bg-red-600 px-3 py-1 text-sm text-white disabled:opacity-50";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="rounded-lg border border-black/10 p-0 backdrop:bg-black/40 dark:border-white/20"
    >
      <div className="w-full max-w-sm space-y-4 p-5">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        <p id={descriptionId} className="text-sm opacity-80">
          {description}
        </p>

        {confirmationText && (
          <label htmlFor={inputId} className="grid gap-1 text-xs font-semibold">
            <span>{confirmationLabel ?? `Digite “${confirmationText}” para confirmar`}</span>
            <input
              id={inputId}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
              className="rounded border border-black/10 bg-transparent px-3 py-2 text-sm dark:border-white/20"
            />
          </label>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded border border-black/10 px-3 py-1 text-sm disabled:opacity-50 dark:border-white/20"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy || !confirmationMatches}
            className={confirmClass}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
