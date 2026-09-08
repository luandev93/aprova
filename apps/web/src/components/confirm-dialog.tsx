"use client";

import { useEffect, useRef } from "react";

/**
 * Confirmation for a destructive action, built on the native <dialog>
 * element so focus trapping, Escape-to-cancel and modal semantics come
 * from the browser instead of being hand-rolled.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Excluir",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onCancel={(e) => {
        // The native "cancel" event (Escape) closes the dialog on its own;
        // prevent that and let the `open` prop drive it instead, so there's
        // one source of truth. Deliberately not also listening for "close"
        // here — it fires after *every* dismissal (cancel, confirm, or the
        // effect below calling dialog.close()), so wiring it to onCancel
        // would re-fire cancel right after a confirm.
        e.preventDefault();
        onCancel();
      }}
      className="rounded-lg border border-black/10 p-0 backdrop:bg-black/40 dark:border-white/20"
    >
      <div className="w-full max-w-sm space-y-4 p-5">
        <h2 id="confirm-dialog-title" className="text-base font-semibold">
          {title}
        </h2>
        <p id="confirm-dialog-description" className="text-sm opacity-80">
          {description}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded border border-black/10 px-3 py-1 text-sm dark:border-white/20">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded border border-red-600 bg-red-600 px-3 py-1 text-sm text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
