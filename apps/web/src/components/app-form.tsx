"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef } from "react";

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function message(field: Field) {
  const label = field.labels?.[0]?.textContent?.trim() || field.getAttribute("aria-label") || "Este campo";
  const validity = field.validity;
  if (validity.valueMissing) return `Preencha ${label}.`;
  if (validity.typeMismatch) return `Confira o formato de ${label}.`;
  if (validity.tooShort) return `${label}: use pelo menos ${field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field.minLength : 0} caracteres.`;
  if (validity.rangeUnderflow || validity.rangeOverflow || validity.stepMismatch || validity.badInput) return `Confira o valor de ${label}.`;
  return `Confira ${label} antes de continuar.`;
}

// One validation owner for existing product forms: keeps native constraints,
// replaces browser bubbles with localized inline guidance, and focuses errors.
export function AppForm({ children, onSubmit, onInput, ...props }: ComponentPropsWithoutRef<"form">) {
  const ref = useRef<HTMLFormElement>(null);
  const id = useId();
  const [errors, setErrors] = useState<string[]>([]);
  const invalidFields = useRef<Field[]>([]);
  function clear() {
    invalidFields.current.forEach((field) => {
      field.removeAttribute("aria-invalid");
      const describedBy = (field.getAttribute("aria-describedby") ?? "").split(" ").filter((value) => value && value !== id);
      if (describedBy.length) field.setAttribute("aria-describedby", describedBy.join(" "));
      else field.removeAttribute("aria-describedby");
    });
    invalidFields.current = [];
    setErrors([]);
  }
  function submit(event: Parameters<NonNullable<ComponentPropsWithoutRef<"form">["onSubmit"]>>[0]) {
    const fields = Array.from(event.currentTarget.elements).filter(
      (field): field is Field => (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) && field.willValidate,
    );
    const invalid = fields.filter((field) => !field.validity.valid);
    clear();
    if (invalid.length) {
      event.preventDefault();
      invalidFields.current = invalid;
      setErrors(invalid.map(message));
      invalid.forEach((field) => {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), id].filter(Boolean).join(" "));
      });
      invalid[0].focus();
      return;
    }
    onSubmit?.(event);
  }
  return <form {...props} ref={ref} noValidate onSubmit={submit} onInput={(event) => { if (errors.length) clear(); onInput?.(event); }}>
    {errors.length > 0 && <div id={id} className="form-validation" role="alert"><strong>Confira os campos para continuar.</strong><ul>{errors.map((error, index) => <li key={index}>{error}</li>)}</ul></div>}
    {children}
  </form>;
}
