import { LogoMark } from "@/components/logo";

/**
 * Branded loading state — the complete monogram pulses while the checkmark
 * pops off the A and settles back, on loop. `inline` renders compact for
 * use inside an already-rendered shell; the default fills the viewport for
 * the auth/session gate every page starts with.
 */
export function LoadingScreen({ label = "Carregando...", inline = false }: { label?: string; inline?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        minHeight: inline ? undefined : "100dvh",
        padding: inline ? "32px 0" : 0,
      }}
    >
      <span className="aprova-loading-mark">
        <LogoMark size={inline ? 32 : 44} checkPop />
      </span>
      <span style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
    </div>
  );
}
