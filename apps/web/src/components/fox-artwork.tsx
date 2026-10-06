import { useId, type SVGProps } from "react";

export type FoxVariant = "running" | "standing";
type Props = SVGProps<SVGSVGElement> & { size?: number; variant?: FoxVariant };

/**
 * Render the supplied original pixels, rather than trace/redraw the fox.
 * The green channel separates the burgundy ink from its white paper.
 * Near-white paper compression is suppressed by a small white-point threshold.
 * Only presentation changes: transparent paper and currentColor ink.
 */
export function FoxArtwork({ size = 210, variant = "running", ...props }: Props) {
  const filterId = `fox-ink-${useId().replaceAll(":", "")}`;
  const running = variant === "running";
  return <svg width={size} height={size * (running ? 310 : 420) / 512} viewBox={running ? "0 100 512 310" : "0 50 512 420"} fill="none" aria-hidden="true" {...props}>
    <defs>
      <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -1.1 0 0 1.05" result="ink" />
        <feFlood floodColor="currentColor" result="color" />
        <feComposite in="color" in2="ink" operator="in" />
      </filter>
    </defs>
    <image href={`/mascot/reference/fox-${variant}-original.png`} x="0" y="0" width="512" height="512" filter={`url(#${filterId})`} />
  </svg>;
}
