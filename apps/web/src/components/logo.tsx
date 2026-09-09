type LogoProps = { size?: number; className?: string };

/**
 * The "A" monogram — favicon, PWA icon, collapsed nav, loading screen,
 * default avatar. Geometry mirrors the static icon files exactly
 * (src/app/icon.svg, apple-icon.svg, public/icon-192.svg, icon-512.svg) —
 * keep them in sync if this changes.
 *
 * `checkPop` animates the checkmark detaching from the A and popping back
 * in (loading state only — the static icon files and the topbar/login
 * lockup stay still).
 */
export function LogoMark({ size = 32, className, checkPop = false }: LogoProps & { checkPop?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 192 192"
      role="img"
      aria-label="APROVA"
      className={className}
      style={checkPop ? { overflow: "visible" } : undefined}
    >
      <defs>
        <linearGradient id="aprova-bg" x1="14" y1="6" x2="176" y2="188">
          <stop offset="0" stopColor="#4facf7" />
          <stop offset="0.45" stopColor="#1565d8" />
          <stop offset="1" stopColor="#072a5c" />
        </linearGradient>
        <radialGradient id="aprova-sheen" cx="0.3" cy="0.14" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="aprova-leg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#dcecfb" />
        </linearGradient>
        <linearGradient id="aprova-check" x1="54" y1="132" x2="160" y2="70">
          <stop offset="0" stopColor="#d3f3ff" />
          <stop offset="0.5" stopColor="#5cc2f7" />
          <stop offset="1" stopColor="#1f7fe0" />
        </linearGradient>
        <clipPath id="aprova-squircle">
          <rect width="192" height="192" rx="46" />
        </clipPath>
        <filter id="aprova-shadow-a" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#03162f" floodOpacity="0.4" />
        </filter>
        <filter id="aprova-shadow-check" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#03162f" floodOpacity="0.4" />
        </filter>
      </defs>

      <g clipPath="url(#aprova-squircle)">
        <rect width="192" height="192" fill="url(#aprova-bg)" />
        <rect width="192" height="192" fill="url(#aprova-sheen)" />
      </g>

      <path
        d="M96 40 44 152M96 40 148 152"
        fill="none"
        stroke="url(#aprova-leg)"
        strokeWidth="25"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#aprova-shadow-a)"
      />

      <path
        d="M58 114 88 138 158 72"
        fill="none"
        stroke="url(#aprova-check)"
        strokeWidth="21"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#aprova-shadow-check)"
        className={checkPop ? "aprova-check-pop" : undefined}
      />
    </svg>
  );
}

/** Horizontal lockup — monogram + wordmark. Login, open sidebar, headers. */
export function Logo({ size = 30, className }: LogoProps) {
  return (
    <span className={`aprova-wordmark${className ? ` ${className}` : ""}`} style={{ gap: Math.round(size * 0.32) }}>
      <LogoMark size={size} />
      <span style={{ fontSize: Math.round(size * 0.62) }}>APROVA</span>
    </span>
  );
}
