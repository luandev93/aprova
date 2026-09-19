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
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) {
      setTyped("");
      element.showModal();
    }
    if (!open && element.open) element.close();
  }, [open]);

  const confirmationMatches = !confirmationText || typed.trim() === confirmationText;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="confirm-dialog"
    >
      <div className="confirm-dialog-body">
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>

        {confirmationText && (
          <label className="confirm-dialog-field" htmlFor={inputId}>
            <span>{confirmationLabel ?? `Digite “${confirmationText}” para confirmar`}</span>
            <input
              id={inputId}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
            />
          </label>
        )}

        <div className="confirm-dialog-actions">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy} autoFocus>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={intent === "warning" ? "btn-warning" : "btn-danger"}
            onClick={onConfirm}
            disabled={busy || !confirmationMatches}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
