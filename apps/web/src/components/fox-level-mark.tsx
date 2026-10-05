type Props = {
  level: number;
  size?: number;
};

const LEVEL_ACCENTS = ["#7f93aa", "#2f7fe0", "#176fc1", "#315b9d", "#c99320"] as const;

export function FoxLevelMark({ level, size = 96 }: Props) {
  const safeLevel = Math.min(5, Math.max(1, Math.trunc(level)));
  const accent = LEVEL_ACCENTS[safeLevel - 1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Raposa da patente atual"
      style={{ display: "block", flex: "0 0 auto" }}
    >
      <circle cx="60" cy="60" r="56" fill="var(--primary-soft)" stroke="var(--line)" strokeWidth="2" />

      <path d="M35 47 27 27l24 14M85 47l8-20-24 14" fill="#ef7628" stroke="#9a4318" strokeWidth="3" strokeLinejoin="round" />
      <path d="m35 40-4-10 12 7M85 40l4-10-12 7" fill="#ffd8c8" />
      <ellipse cx="60" cy="62" rx="36" ry="34" fill="#ef7628" stroke="#9a4318" strokeWidth="3" />
      <path d="M31 65c5-14 16-20 29-12 13-8 24-2 29 12-3 18-15 29-29 29S34 83 31 65Z" fill="#fff8f2" />
      <ellipse cx="47" cy="58" rx="8.5" ry="9.5" fill="#fff" />
      <ellipse cx="73" cy="58" rx="8.5" ry="9.5" fill="#fff" />
      <ellipse cx="48" cy="60" rx="3.8" ry="4.8" fill="#5c2f18" />
      <ellipse cx="72" cy="60" rx="3.8" ry="4.8" fill="#5c2f18" />
      <circle cx="49.5" cy="58.5" r="1.35" fill="#fff" />
      <circle cx="73.5" cy="58.5" r="1.35" fill="#fff" />
      <path d="M54 70c3-3 9-3 12 0-2 4-4 6-6 6s-4-2-6-6Z" fill="#33211d" />
      <path d="M52 81c3 3 5 4 8 4s5-1 8-4" fill="none" stroke="#6f341f" strokeWidth="2.5" strokeLinecap="round" />

      {safeLevel === 1 && (
        <>
          <path d="M42 96c5-6 11-9 18-9s13 3 18 9" fill="none" stroke="#c86a2c" strokeWidth="2" strokeLinecap="round" opacity=".55" />
          <circle cx="60" cy="101" r="3" fill={accent} opacity=".55" />
        </>
      )}

      {safeLevel === 2 && (
        <>
          <path d="M38 88c7 3 15 4 22 4s15-1 22-4l-5 11-17-4-17 4Z" fill={accent} />
          <path d="M60 92 64 101 60 108 56 101Z" fill="#fff" opacity=".95" />
        </>
      )}

      {safeLevel === 3 && (
        <>
          <path d="M37 91c6-7 14-10 23-10s17 3 23 10v22H37Z" fill={accent} />
          <path d="M44 88 39 78M76 88l5-10" fill="none" stroke="#263b56" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 87v21M51 95h18" fill="none" stroke="#dbe9fb" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {safeLevel === 4 && (
        <>
          <path d="M37 91c6-7 14-10 23-10s17 3 23 10v22H37Z" fill={accent} />
          <g fill="none" stroke="#20334d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="36" y="50" width="21" height="17" rx="6" />
            <rect x="63" y="50" width="21" height="17" rx="6" />
            <path d="M57 55h6M36 55l-7-3M84 55l7-3" />
          </g>
          <rect x="69" y="88" width="16" height="22" rx="2.5" fill="#253a57" transform="rotate(8 69 88)" />
          <rect x="72" y="91" width="10" height="14" rx="1" fill="#eaf2fd" transform="rotate(8 72 91)" />
        </>
      )}

      {safeLevel === 5 && (
        <>
          <path d="M34 91c7-8 16-12 26-12s19 4 26 12v24H34Z" fill="#173a73" />
          <path d="M38 90 49 111M82 90 71 111M43 86h34" fill="none" stroke="#d5a52f" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="92" r="8" fill="#d5a52f" stroke="#fff4c9" strokeWidth="2" />
          <path d="M57 93h6M60 90v6" stroke="#173a73" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M45 83c5-4 10-6 15-6s10 2 15 6" fill="none" stroke="#173a73" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
