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
      { src: "/brand/icon-app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
