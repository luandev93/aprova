type LogoProps = { size?: number; className?: string };

/** Canonical O APROVADO mark. Keep all shell/loading surfaces on this asset. */
export function LogoMark({ size = 32, className }: LogoProps & { checkPop?: boolean }) {
  const width = size;
  const height = Math.round(size * 0.828);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 858 710"
      role="img"
      aria-label="O APROVADO"
      className={className}
      style={{ display: "block", flex: "none" }}
    >
      <defs>
        <linearGradient id="aprova-right" x1="438" y1="0" x2="645" y2="568" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00b5f4" />
          <stop offset=".38" stopColor="#0058fa" />
          <stop offset="1" stopColor="#060c63" />
        </linearGradient>
        <linearGradient id="aprova-left" x1="428" y1="273" x2="0" y2="710" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0098ff" />
          <stop offset=".48" stopColor="#0047e8" />
          <stop offset="1" stopColor="#060a51" />
        </linearGradient>
        <linearGradient id="aprova-base" x1="257" y1="640" x2="858" y2="640" gradientUnits="userSpaceOnUse">
          <stop stopColor="#070e61" />
          <stop offset=".52" stopColor="#0046df" />
          <stop offset="1" stopColor="#009eff" />
        </linearGradient>
      </defs>
      <path d="M438 0 347 147 590 568H645L716 451Z" fill="url(#aprova-right)" />
      <path d="M266 273H428L171 710H0Z" fill="url(#aprova-left)" />
      <path d="M257 571 770 568 858 710H339Z" fill="url(#aprova-base)" />
    </svg>
  );
}

/** Horizontal lockup — canonical mark + wordmark. */
export function Logo({ size = 30, className }: LogoProps) {
  return (
    <span className={`aprova-wordmark${className ? ` ${className}` : ""}`} style={{ gap: Math.round(size * 0.32) }}>
      <LogoMark size={size} />
      <span style={{ fontSize: Math.round(size * 0.62) }}>O APROVADO</span>
    </span>
  );
}
