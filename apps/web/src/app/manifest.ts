import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "APROVA — Preparação para concursos",
    short_name: "APROVA",
    description: "Estudo orientado, metas, progresso e questões em um único lugar.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f8fc",
    theme_color: "#0055ed",
    icons: [
      { src: "/brand/aprova-mark.svg?v=3", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand/aprova-mark.svg?v=3", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
