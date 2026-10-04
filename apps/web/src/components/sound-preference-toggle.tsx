"use client";

import { VolumeIcon, VolumeOffIcon } from "@/components/icons";
import { setSoundEffectsEnabled, useSoundEffectsEnabled } from "@/lib/sound-preference";

export function SoundPreferenceToggle() {
  const enabled = useSoundEffectsEnabled();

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
        border: "1px solid rgba(255,255,255,.28)",
        background: "rgba(255,255,255,.12)",
        color: "#fff",
        fontSize: 11.5,
        fontWeight: 750,
        backdropFilter: "blur(8px)",
      }}
    >
      {enabled ? <VolumeIcon size={16} /> : <VolumeOffIcon size={16} />}
      <span>{enabled ? "Sons ativados" : "Sons desativados"}</span>
    </button>
  );
}
