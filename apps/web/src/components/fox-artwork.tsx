import type { SVGProps } from "react";

export type FoxVariant = "running" | "standing";

type Props = SVGProps<SVGSVGElement> & {
  size?: number;
  variant?: FoxVariant;
  /** "white" redraws the blue line art in white, for blue backgrounds. */
  tone?: "blue" | "white";
};

export function FoxArtwork({
  size = 210,
  variant = "running",
  tone = "blue",
  style,
  ...props
}: Props) {
  const running = variant === "running";

  return (
    <svg
      width={size}
      height={size * (running ? 310 : 420) / 512}
      viewBox={running ? "0 100 512 310" : "0 50 512 420"}
      fill="none"
      aria-hidden="true"
      style={tone === "white" ? { ...style, filter: "brightness(0) invert(1)" } : style}
      {...props}
    >
      <image
        href={`/mascot/reference/fox-${variant}-transparent.png`}
        x="0"
        y="0"
        width="512"
        height="512"
      />
    </svg>
  );
}
