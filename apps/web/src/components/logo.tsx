type LogoProps = { size?: number; className?: string };

/**
 * The "A" monogram — favicon, PWA icon, collapsed nav, loading screen,
 * default avatar. Rounded strokes (not filled shapes) on purpose: it reads
 * cleanly from 16px favicons up to a hero-sized mark without redrawing.
 */
export function LogoMark({ size = 32, className }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="APROVA" className={className}>
      <rect width="48" height="48" rx="12" fill="url(#aprova-mark-grad)" />
      <path
        d="M24 12 14 36M24 12l10 24M18.3 27h11.4"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="aprova-mark-grad" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--primary-strong)" />
        </linearGradient>
      </defs>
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
