"use client";

import { VolumeIcon, VolumeOffIcon } from "@/components/icons";
import { setSoundEffectsEnabled, useSoundEffectsEnabled } from "@/lib/sound-preference";

export function SoundPreferenceToggle({ variant = "hero" }: { variant?: "hero" | "surface" }) {
  const enabled = useSoundEffectsEnabled();
  const surface = variant === "surface";

  return (
    <button
      type="button"
      onClick={() => setSoundEffectsEnabled(!enabled)}
      aria-pressed={enabled}
      aria-label={enabled ? "Desativar sons de feedback" : "Ativar sons de feedback"}
      title={enabled ? "Desativar sons" : "Ativar sons"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        minHeight: 34,
        padding: "7px 10px",
        borderRadius: 999,
        border: surface ? "1px solid var(--line)" : "1px solid rgba(255,255,255,.28)",
        background: surface ? "var(--surface)" : "rgba(255,255,255,.12)",
        color: surface ? "var(--foreground)" : "#fff",
        fontSize: 11.5,
        fontWeight: 750,
        backdropFilter: surface ? undefined : "blur(8px)",
        boxShadow: surface ? "var(--shadow-sm)" : undefined,
      }}
    >
      {enabled ? <VolumeIcon size={16} /> : <VolumeOffIcon size={16} />}
      <span>{enabled ? "Sons" : "Sons desligados"}</span>
      <span
        aria-hidden="true"
        style={{
          width: 28,
          height: 16,
          borderRadius: 999,
          background: enabled ? "var(--primary)" : "var(--line)",
          position: "relative",
          transition: "background 160ms ease",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: enabled ? 14 : 2,
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(15,35,65,.22)",
            transition: "left 160ms ease",
          }}
        />
      </span>
    </button>
  );
}
