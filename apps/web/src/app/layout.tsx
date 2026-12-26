import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AppSplash } from "@/components/app-splash";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { ServiceWorker } from "@/components/service-worker";
import { StudyTimeTracker } from "@/components/study-time-tracker";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "O APROVADO — Questões comentadas para concursos",
  description: "Questões de provas anteriores com comentário em formato de aula, concursos previstos para 2027 e acompanhamento do seu progresso.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg?v=4", type: "image/svg+xml" },
      { url: "/brand/icon-app-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/brand/icon-app-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = { themeColor: "#0055ed", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body><a href="#main-content" className="skip-link">Ir para o conteúdo</a><AppSplash /><ThemeProvider><AuthProvider><ServiceWorker /><StudyTimeTracker />{children}</AuthProvider></ThemeProvider></body>
    </html>
  );
}
