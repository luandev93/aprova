"use client";

import { useMemo, useState } from "react";

const presets = [
  { id: "classica", name: "Clássica", bg: "#dcecff", fur: "#f47b25", accent: "#165fae", glasses: "#1c2f4c" },
  { id: "oceano", name: "Oceano", bg: "#dff7ff", fur: "#ef6e1c", accent: "#0f7d9d", glasses: "#17465b" },
  { id: "dourada", name: "Dourada", bg: "#fff2cc", fur: "#f28a28", accent: "#b97800", glasses: "#9c6a12" },
  { id: "floresta", name: "Floresta", bg: "#e7f5e6", fur: "#e86f24", accent: "#3e7f52", glasses: "#2f543b" },
  { id: "aurora", name: "Aurora", bg: "#fae8f3", fur: "#f37d37", accent: "#a34d82", glasses: "#6e3159" },
  { id: "noturna", name: "Noturna", bg: "#dfe5f3", fur: "#df6a1e", accent: "#34466d", glasses: "#121a2b" },
  { id: "cobalto", name: "Cobalto", bg: "#e7ecff", fur: "#f07a24", accent: "#334db5", glasses: "#253061" },
  { id: "menta", name: "Menta", bg: "#dff7ef", fur: "#ed7627", accent: "#23846d", glasses: "#215649" },
] as const;

type Preset = (typeof presets)[number];

type Props = {
  onPick: (file: File) => Promise<void> | void;
  disabled?: boolean;
};

function foxSvg(preset: Preset) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="256" fill="${preset.bg}"/>
  <circle cx="256" cy="270" r="166" fill="${preset.fur}"/>
  <path d="M120 188 91 69l115 73M392 188l29-119-115 73" fill="${preset.fur}" stroke="#8f3c16" stroke-width="14" stroke-linejoin="round"/>
  <path d="m121 151-14-58 54 35M391 151l14-58-54 35" fill="#ffd9ca"/>
  <path d="M126 279c25-67 75-91 130-52 55-39 105-15 130 52-8 90-70 146-130 146s-122-56-130-146Z" fill="#fff8f2"/>
  <ellipse cx="195" cy="256" rx="49" ry="55" fill="#fff"/>
  <ellipse cx="317" cy="256" rx="49" ry="55" fill="#fff"/>
  <ellipse cx="199" cy="263" rx="24" ry="31" fill="#5c2f18"/>
  <ellipse cx="313" cy="263" rx="24" ry="31" fill="#5c2f18"/>
  <circle cx="207" cy="251" r="8" fill="#fff"/><circle cx="321" cy="251" r="8" fill="#fff"/>
  <path d="M224 306c13-13 51-13 64 0-8 18-22 27-32 27s-24-9-32-27Z" fill="#33211d"/>
  <path d="M217 350c13 15 26 22 39 22s26-7 39-22" fill="none" stroke="#6f341f" stroke-width="10" stroke-linecap="round"/>
  <g fill="none" stroke="${preset.glasses}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
    <rect x="135" y="205" width="112" height="91" rx="28"/><rect x="265" y="205" width="112" height="91" rx="28"/>
    <path d="M247 230h18M135 226l-35-14M377 226l35-14"/>
  </g>
  <path d="M145 411c27-39 64-57 111-57s84 18 111 57v101H145Z" fill="${preset.accent}"/>
  <path d="m228 401 28 35 28-35" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

function presetDataUrl(preset: Preset) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(foxSvg(preset))}`;
}

async function presetToPngFile(preset: Preset) {
  const svgBlob = new Blob([foxSvg(preset)], { type: "image/svg+xml;charset=utf-8" });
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
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Não foi possível gerar o avatar."))), "image/png", 0.92);
    });

    return new File([png], `avatar-raposa-${preset.id}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export function FoxAvatarPicker({ onPick, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const thumbnails = useMemo(() => presets.map((preset) => ({ preset, src: presetDataUrl(preset) })), []);

  async function choose(preset: Preset) {
    if (disabled || savingId) return;
    setSavingId(preset.id);
    try {
      const file = await presetToPngFile(preset);
      await onPick(file);
      setOpen(false);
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
        {open ? "Fechar avatares" : "Escolher avatar de raposa"}
      </button>

      {open && (
        <div style={{ marginTop: 12 }}>
          <p style={{ margin: "0 0 10px", fontSize: 11.5, lineHeight: 1.5, color: "var(--muted)" }}>
            Escolha uma raposa pronta sem enviar nenhuma foto pessoal. Os avatares são gerados localmente no seu navegador e salvos usando o mesmo perfil privado do APROVA.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(74px,1fr))", gap: 9 }}>
            {thumbnails.map(({ preset, src }) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => void choose(preset)}
                disabled={disabled || savingId !== null}
                aria-label={`Usar avatar ${preset.name}`}
                title={preset.name}
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--surface)",
                  borderRadius: 14,
                  padding: 7,
                  cursor: disabled ? "default" : "pointer",
                  display: "grid",
                  gap: 5,
                  placeItems: "center",
                  color: "var(--text)",
                }}
              >
                {/* data URI created from our own SVG preset; next/image cannot optimize it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" width={62} height={62} style={{ width: 62, height: 62, borderRadius: "50%", display: "block" }} />
                <span style={{ fontSize: 10.5, fontWeight: 700 }}>{savingId === preset.id ? "Salvando..." : preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
