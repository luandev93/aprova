import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APROVA — Preparação para concursos",
    short_name: "APROVA",
    description: "Estudo orientado, metas, progresso e questões em um único lugar.",
    start_url: "/",
    display: "standalone",
    background_color: "#08111f",
    theme_color: "#0b4f9c",
    icons: [
      { src: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any maskable" },
      { src: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" },
    ],
  };
}
