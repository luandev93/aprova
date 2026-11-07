"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Figure = { id: string; source_id: string; alt_text: string };
type Loaded = Figure & { blobUrl: string };

export function HarrisonQuestionFigures({ courseId, questionId }: { courseId: string; questionId: string }) {
  const [items, setItems] = useState<Loaded[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    const endpoint = "/api/courses/" + encodeURIComponent(courseId) + "/questions/" +
      encodeURIComponent(questionId) + "/figures";
    async function load() {
      setItems([]);
      setError("");
      try {
        const index = await apiFetch(endpoint);
        // A question without a figure and a not-yet-released question both
        // fail closed. No anonymous image URL is ever generated.
        if (index.status === 404) return;
        if (!index.ok) throw new Error("figuras temporariamente indisponíveis");
        const data = await index.json() as { figures: Figure[] };
        if (!Array.isArray(data.figures) || data.figures.length > 2) {
          throw new Error("referências de figura inválidas");
        }
        const loaded: Loaded[] = [];
        for (const f of data.figures) {
          if (!/^[IVX]+-[1-9][0-9]*[AB]?$/.test(f.id)) throw new Error("figura inválida");
          const response = await apiFetch(endpoint + "/" + encodeURIComponent(f.id));
          if (!response.ok) throw new Error("imagem indisponível");
          const blob = await response.blob();
          if (blob.type !== "image/png" || blob.size === 0 || blob.size > 8 * 1024 * 1024) {
            throw new Error("formato de imagem inválido");
          }
          const blobUrl = URL.createObjectURL(blob);
          created.push(blobUrl);
          loaded.push({ ...f, blobUrl });
        }
        if (!cancelled) setItems(loaded);
        else created.forEach((url) => URL.revokeObjectURL(url));
      } catch {
        if (!cancelled) setError("Figura indisponível no momento.");
      }
    }
    void load();
    return () => {
      cancelled = true;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [courseId, questionId]);

  if (!items.length && !error) return null;
  return (
    <div aria-label="Figuras relacionadas à questão" style={{ margin: "12px 0" }}>
      {items.map((f) => (
        <figure key={f.id} style={{ margin: "12px 0", padding: 10, border: "1px solid var(--line)", borderRadius: 10 }}>
          <img
            src={f.blobUrl}
            alt={f.alt_text}
            loading="lazy"
            style={{ display: "block", maxWidth: "100%", width: "auto", height: "auto", margin: "0 auto" }}
          />
          <figcaption style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>Figura {f.id}</figcaption>
        </figure>
      ))}
      {error && <p role="status" style={{ fontSize: 12, color: "var(--muted)" }}>{error}</p>}
    </div>
  );
}
