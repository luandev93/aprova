import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/components/auth-provider";
import { LegalGate } from "@/components/legal-gate";
import { ThemeProvider } from "@/components/theme-provider";
import { ServiceWorker } from "@/components/service-worker";
import { StudyTimeTracker } from "@/components/study-time-tracker";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "APROVA — Preparação para concursos",
  description: "Plataforma de preparação para concursos com módulos, aulas, questões e acompanhamento de progresso.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#0b4f9c", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ServiceWorker />
            <LegalGate>
              <StudyTimeTracker />
              {children}
            </LegalGate>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
