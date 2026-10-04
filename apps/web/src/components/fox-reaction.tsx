type Reaction = "correct" | "wrong" | "retry" | "celebration";

type Props = {
  reaction: Reaction;
  size?: number;
};

export function FoxReaction({ reaction, size = 86 }: Props) {
  const positive = reaction === "correct" || reaction === "celebration";
  const wrong = reaction === "wrong";
  const accent = positive ? "var(--success)" : wrong ? "var(--danger)" : "var(--primary)";

  return (
    <div
      role="img"
      aria-label={
        reaction === "correct"
          ? "Raposa comemorando resposta correta"
          : reaction === "wrong"
            ? "Raposa indicando resposta incorreta"
            : reaction === "celebration"
              ? "Raposa comemorando conquista"
              : "Raposa pensando"
      }
      style={{
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        borderRadius: "50%",
        color: accent,
        background: `color-mix(in srgb, ${accent} 9%, var(--surface))`,
        border: `1px solid color-mix(in srgb, ${accent} 24%, var(--line))`,
        pointerEvents: "none",
      }}
    >
      <svg viewBox="0 0 96 96" width={size * 0.82} height={size * 0.82} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m27 36-8-20 22 13c5-2 9-3 14-3s10 1 14 3l22-13-8 20c5 8 7 16 5 25-6 14-19 22-33 22S28 75 22 61c-2-9 0-17 5-25Z" />
        <path d="M36 56c3-2 6-3 9-3s6 1 9 3M42 63c4 3 8 3 12 0" />
        {positive ? (
          <>
            <path d="M31 47c4-4 8-4 12 0M58 47c4-4 8-4 12 0" />
            <path d="M36 68c8 8 16 8 24 0" />
          </>
        ) : wrong ? (
          <>
            <path d="M31 48c3-3 7-3 10 0M59 48c3-3 7-3 10 0" />
            <path d="M39 72c6-5 12-5 18 0" />
          </>
        ) : (
          <>
            <circle cx="36" cy="47" r="2" fill="currentColor" stroke="none" />
            <circle cx="64" cy="47" r="2" fill="currentColor" stroke="none" />
            <path d="M43 70c4-2 8-2 12 0" />
          </>
        )}
        <path d="M46 58c2-2 5-2 7 0-1 3-2 4-3.5 4S47 61 46 58Z" fill="currentColor" stroke="none" />
        {reaction === "celebration" && <path d="M17 30l-6-5M79 30l6-5M18 70l-7 4M78 70l7 4M48 15v-8" />}
      </svg>
    </div>
  );
}
