import { useId, type SVGProps } from "react";
import { FoxArtwork } from "@/components/fox-artwork";
import { FOX_LOGIN_DATA_URI } from "@/lib/fox-login-reference";

type Props = SVGProps<SVGSVGElement> & { size?: number };

export function FoxRunningMark({ size = 210, ...props }: Props) {
  return <FoxArtwork variant="running" size={size} {...props} />;
}

export function FoxSupportMark({ size = 42, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M14 19 11 8l9 7c3-2 7-3 10-2l7-5-2 10c4 4 6 8 5 13-3 6-9 9-16 9S12 37 9 31c-1-4 1-8 5-12Z" />
      <path d="M17 27c2-2 4-3 7-3s5 1 7 3M22 31c1 1 3 1 4 0" />
      <path d="M17 22h.1M31 22h.1" />
      <path d="M8 21v8M40 21v8M8 21c0-7 6-13 16-13s16 6 16 13" />
      <path d="M8 29c0 3 2 5 5 5M40 29c0 3-2 5-5 5M35 34h-5" />
    </svg>
  );
}

/**
 * Exact user-approved fox silhouette. The source raster contains light paper/
 * compression residue, so use a hard luminance mask before recoloring. This
 * keeps only the dark ink and prevents horizontal scan-like artifacts.
 */
export function FoxLoginWatermark({ ...props }: SVGProps<SVGSVGElement>) {
  const filterId = `aprova-login-fox-${useId().replaceAll(":", "")}`;

  return (
    <svg viewBox="0 0 309 284" aria-hidden="true" {...props}>
      <defs>
        <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    -1.333 -1.333 -1.333 0 3.2"
            result="ink-mask"
          />
          <feComponentTransfer in="ink-mask" result="ink-clean">
            <feFuncA type="gamma" amplitude="1" exponent="1.6" offset="0" />
          </feComponentTransfer>
          <feFlood floodColor="currentColor" result="color" />
          <feComposite in="color" in2="ink-clean" operator="in" />
        </filter>
      </defs>
      <image
        href={FOX_LOGIN_DATA_URI}
        x="0"
        y="0"
        width="309"
        height="284"
        preserveAspectRatio="xMidYMid meet"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
}
