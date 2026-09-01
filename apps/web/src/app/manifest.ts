import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APROVA",
    short_name: "APROVA",
    description: "Plataforma de preparação para concursos",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#0f172a",
    // TODO: replace with real 192x192 / 512x512 PNG app icons before launch.
    icons: [{ src: "/next.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
