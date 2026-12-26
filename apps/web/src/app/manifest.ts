import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "O APROVADO — Questões comentadas para concursos",
    short_name: "O APROVADO",
    description: "Estudo orientado, metas, progresso e questões em um único lugar.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // Mesmo azul do ícone e do primeiro quadro de components/app-splash.
    background_color: "#0b4ecb",
    theme_color: "#0055ed",
    icons: [
      { src: "/brand/icon-app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
