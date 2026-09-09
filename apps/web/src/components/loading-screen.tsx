import { LogoMark } from "@/components/logo";

/**
 * Branded loading state — a discrete pulse on the monogram, never a spinner
 * or a bare "Carregando...". `inline` renders compact for use inside an
 * already-rendered shell (e.g. an admin detail page waiting on one more
 * fetch); the default is full-viewport, for the auth/session gate every
 * page starts with.
 */
export function LoadingScreen({ label = "Carregando...", inline = false }: { label?: string; inline?: boolean }) {
  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        gap: 10,
        minHeight: inline ? undefined : "100dvh",
        padding: inline ? "32px 0" : 0,
      }}
    >
      <LogoMark size={inline ? 32 : 44} className="loading-pulse" />
      <span style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
    </div>
  );
}
