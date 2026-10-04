type Props = {
  level: number;
  size?: number;
};

const LEVEL_ACCENTS = ["#6b8fb8", "#2f7fe0", "#14b8a6", "#8b5cf6", "#d99a14"] as const;

export function FoxLevelMark({ level, size = 96 }: Props) {
  const safeLevel = Math.min(5, Math.max(1, Math.trunc(level)));
  const accent = LEVEL_ACCENTS[safeLevel - 1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Raposa do Nível ${safeLevel}`}
      style={{ display: "block", flex: "0 0 auto" }}
    >
      <circle cx="60" cy="60" r="56" fill="var(--primary-soft)" stroke="var(--line)" strokeWidth="2" />

      {Array.from({ length: 5 }, (_, index) => {
        const x = 36 + index * 12;
        const unlocked = index < safeLevel;
        return (
          <circle
            key={index}
            cx={x}
            cy="18"
            r="3.2"
            fill={unlocked ? accent : "var(--surface)"}
            stroke={unlocked ? accent : "var(--line)"}
            strokeWidth="1.5"
          />
        );
      })}

      <path d="M35 47 27 27l24 14M85 47l8-20-24 14" fill="#ef7628" stroke="#9a4318" strokeWidth="3" strokeLinejoin="round" />
      <path d="m35 40-4-10 12 7M85 40l4-10-12 7" fill="#ffd8c8" />
      <ellipse cx="60" cy="62" rx="36" ry="34" fill="#ef7628" stroke="#9a4318" strokeWidth="3" />
      <path d="M31 65c5-14 16-20 29-12 13-8 24-2 29 12-3 18-15 29-29 29S34 83 31 65Z" fill="#fff8f2" />

      <ellipse cx="47" cy="58" rx="9" ry="10" fill="#fff" />
      <ellipse cx="73" cy="58" rx="9" ry="10" fill="#fff" />
      <ellipse cx="48" cy="60" rx="4" ry="5" fill="#5c2f18" />
      <ellipse cx="72" cy="60" rx="4" ry="5" fill="#5c2f18" />
      <circle cx="50" cy="58" r="1.5" fill="#fff" />
      <circle cx="74" cy="58" r="1.5" fill="#fff" />

      <g fill="none" stroke="#20334d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="36" y="50" width="21" height="17" rx="6" />
        <rect x="63" y="50" width="21" height="17" rx="6" />
        <path d="M57 55h6M36 55l-7-3M84 55l7-3" />
      </g>

      <path d="M54 70c3-3 9-3 12 0-2 4-4 6-6 6s-4-2-6-6Z" fill="#33211d" />
      <path d="M52 81c3 3 5 4 8 4s5-1 8-4" fill="none" stroke="#6f341f" strokeWidth="2.5" strokeLinecap="round" />

      <path d="M38 95c7-8 14-12 22-12s15 4 22 12v18H38Z" fill={accent} />
      <circle cx="60" cy="99" r="9" fill="#fff" stroke={accent} strokeWidth="2" />
      <text x="60" y="103" textAnchor="middle" fontSize="11" fontWeight="800" fill={accent}>
        {safeLevel}
      </text>
    </svg>
  );
}
