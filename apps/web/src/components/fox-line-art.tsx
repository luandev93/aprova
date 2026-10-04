import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { size?: number };

export function FoxRunningMark({ size = 210, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 240 120"
      width={size}
      height={size * 0.5}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M25 33c18 2 31 9 43 20 11-17 32-25 57-25 20 0 35 5 48 15 8-8 15-11 24-11l-4 13 17 8-15 8c-3 7-9 11-18 12-9 1-17 0-25-3-10 6-18 13-24 22l-16-2 5-22c-16 7-30 19-41 35l-18-2 8-29C52 58 37 51 20 49l13-7-8-9Z" />
      <path d="M74 55c10 5 18 10 24 16M121 31c-7 9-11 21-10 36M150 43l12 8M181 45l6 2" />
      <path d="M54 77c-15 4-27 11-37 22 17-4 32-5 45-2" />
    </svg>
  );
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

export function FoxLoginWatermark({ ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 520 520" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M117 298c48-24 77-62 89-116l16-83 56 74 72-62-5 93c33 26 52 59 58 99-26 39-72 61-128 64-46 2-91-12-126-39-20-15-31-25-32-30Z" />
      <path d="M222 99c8 38 27 63 57 75M350 111c-8 37-23 65-45 84" />
      <path d="M187 274c28-16 54-21 79-13M353 264c-21-9-43-10-65-2" />
      <path d="M228 285c9-5 19-5 28 0" />
      <path d="M122 298c6 29 25 47 57 55" />
    </svg>
  );
}
