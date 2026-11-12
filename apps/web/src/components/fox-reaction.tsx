type Reaction = "correct" | "wrong" | "retry" | "celebration";

type Props = {
  reaction: Reaction;
  size?: number;
};

/**
 * Kept under the original component name to avoid touching study flows,
 * but the visual is intentionally no longer a fox reaction. Repeated
 * question feedback uses universal symbols to keep the experience mature.
 */
export function FoxReaction({ reaction, size = 86 }: Props) {
  const correct = reaction === "correct";
  const wrong = reaction === "wrong";
  const celebration = reaction === "celebration";
  const accent = correct || celebration ? "var(--success)" : wrong ? "var(--danger)" : "var(--primary)";
  const label = correct
    ? "Resposta correta"
    : wrong
      ? "Resposta incorreta"
      : celebration
        ? "Aula concluída"
        : "Questão adiada";

  return (
    <div
      role="img"
      aria-label={label}
      style={{
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        borderRadius: "50%",
        color: accent,
        background: `color-mix(in srgb, ${accent} 9%, var(--surface))`,
        border: `1px solid color-mix(in srgb, ${accent} 25%, var(--line))`,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 48 48"
        width={size * 0.62}
        height={size * 0.62}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {correct && <path d="m11 25 8 8 18-19" />}
        {wrong && <><path d="m15 15 18 18" /><path d="m33 15-18 18" /></>}
        {reaction === "retry" && <><path d="M36 18a14 14 0 1 0 1 13" /><path d="M36 10v8h-8" /></>}
        {celebration && <><circle cx="24" cy="20" r="10" /><path d="m18 29-2 12 8-5 8 5-2-12" /><path d="m20 20 3 3 6-7" /></>}
      </svg>
    </div>
  );
}
