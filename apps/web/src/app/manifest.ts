import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APROVA — Preparação para concursos",
    short_name: "APROVA",
    description: "Estudo orientado, metas, progresso e questões em um único lugar.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f8fc",
    theme_color: "#0b4f9c",
    icons: [
      { src: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
  };
}
