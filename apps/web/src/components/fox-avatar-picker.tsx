"use client";

import { useMemo, useState } from "react";

const DICEBEAR_BASE = "https://api.dicebear.com/9.x/notionists-neutral/svg";

const presets = [
  { id: "atlas", name: "Atlas", seed: "Aprova Atlas", bg: "dbeafe" },
  { id: "brisa", name: "Brisa", seed: "Aprova Brisa", bg: "ecfeff" },
  { id: "caio", name: "Caio", seed: "Aprova Caio", bg: "eff6ff" },
  { id: "dara", name: "Dara", seed: "Aprova Dara", bg: "f0fdf4" },
  { id: "elio", name: "Élio", seed: "Aprova Elio", bg: "f8fafc" },
  { id: "flora", name: "Flora", seed: "Aprova Flora", bg: "fdf2f8" },
  { id: "leo", name: "Léo", seed: "Aprova Leo", bg: "eef2ff" },
  { id: "maia", name: "Maia", seed: "Aprova Maia", bg: "fff7ed" },
  { id: "nilo", name: "Nilo", seed: "Aprova Nilo", bg: "f1f5f9" },
  { id: "sol", name: "Sol", seed: "Aprova Sol", bg: "fefce8" },
] as const;

type Preset = (typeof presets)[number];

type Props = {
  onPick: (file: File) => Promise<void> | void;
  disabled?: boolean;
};

function avatarUrl(preset: Preset) {
  const params = new URLSearchParams({
    seed: preset.seed,
    backgroundColor: preset.bg,
    radius: "50",
    size: "256",
  });
  return `${DICEBEAR_BASE}?${params.toString()}`;
}

async function presetToPngFile(preset: Preset) {
  const response = await fetch(avatarUrl(preset), { mode: "cors", cache: "force-cache" });
  if (!response.ok) throw new Error("Não foi possível preparar o avatar.");

  const svg = await response.text();
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Não foi possível preparar o avatar."));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Seu navegador não conseguiu preparar o avatar.");
    context.drawImage(image, 0, 0, 512, 512);

    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível gerar o avatar."))),
        "image/png",
        0.92,
      );
    });

    return new File([png], `avatar-${preset.id}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export function FoxAvatarPicker({ onPick, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const thumbnails = useMemo(() => presets.map((preset) => ({ preset, src: avatarUrl(preset) })), []);

  async function choose(preset: Preset) {
    if (disabled || savingId) return;
    const previous = selectedId;
    setSelectedId(preset.id);
    setSavingId(preset.id);
    setFeedback("");
    try {
      const file = await presetToPngFile(preset);
      await onPick(file);
      setFeedback(`Avatar ${preset.name} aplicado.`);
    } catch {
      setSelectedId(previous);
      setFeedback("Não foi possível aplicar esse avatar.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div style={{ marginTop: 10 }}>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setOpen((value) => !value)}
        disabled={disabled}
        aria-expanded={open}
      >
        {open ? "Fechar avatares" : "Escolher avatar"}
      </button>

      {open && (
        <div style={{ marginTop: 12 }}>
          <p style={{ margin: "0 0 10px", fontSize: 11.5, lineHeight: 1.5, color: "var(--muted)" }}>
            Escolha um avatar genérico sem enviar foto pessoal. A seleção é salva no mesmo perfil privado do APROVADO.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(80px,1fr))", gap: 9 }}>
            {thumbnails.map(({ preset, src }) => {
              const selected = selectedId === preset.id;
              const saving = savingId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void choose(preset)}
                  disabled={disabled || savingId !== null}
                  aria-label={`Usar avatar ${preset.name}`}
                  aria-pressed={selected}
                  title={preset.name}
                  style={{
                    border: selected ? "2px solid var(--primary)" : "1px solid var(--line)",
                    background: selected ? "var(--primary-soft)" : "var(--surface)",
                    borderRadius: 14,
                    padding: selected ? 7 : 8,
                    cursor: disabled ? "default" : "pointer",
                    display: "grid",
                    gap: 6,
                    placeItems: "center",
                    color: "var(--text)",
                    transform: selected ? "scale(1.04)" : "scale(1)",
                    boxShadow: selected ? "0 0 0 3px color-mix(in srgb, var(--primary) 14%, transparent)" : "none",
                    transition: "transform .16s ease, border-color .16s ease, background .16s ease, box-shadow .16s ease",
                  }}
                >
                  {/* DiceBear serves deterministic SVG previews; next/image is not needed for these small remote thumbnails. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    width={68}
                    height={68}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    style={{ width: 68, height: 68, borderRadius: "50%", display: "block" }}
                  />
                  <span style={{ fontSize: 10.5, fontWeight: 700 }}>
                    {saving ? "Salvando..." : selected ? `${preset.name} ✓` : preset.name}
                  </span>
                </button>
              );
            })}
          </div>
          {feedback && (
            <p role="status" style={{ margin: "10px 0 0", fontSize: 11.5, fontWeight: 700, color: "var(--primary)" }}>
              {feedback}
            </p>
          )}
          <p style={{ margin: "10px 0 0", fontSize: 10.5, lineHeight: 1.45, color: "var(--muted)" }}>
            Avatares gerados com DiceBear (Notionists Neutral).
          </p>
        </div>
      )}
    </div>
  );
}
