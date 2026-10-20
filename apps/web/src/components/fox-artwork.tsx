import type { SVGProps } from "react";

export type FoxVariant = "running" | "standing";

type Props = SVGProps<SVGSVGElement> & {
  size?: number;
  variant?: FoxVariant;
};

export function FoxArtwork({
  size = 210,
  variant = "running",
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
