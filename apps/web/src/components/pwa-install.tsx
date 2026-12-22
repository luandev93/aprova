"use client";

import { useEffect, useState } from "react";
import { DownloadIcon } from "@/components/icons";

export function PWAInstall() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => { setInstalled(true); setPromptEvent(null); };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    // matchMedia/navigator don't exist during SSR, so this can only be read
    // client-side; a lazy useState initializer would read the real value on
    // the client's first render and mismatch the server's HTML.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    return () => { window.removeEventListener("beforeinstallprompt", onBeforeInstall); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed || !promptEvent) return null;
  return (
    <button type="button" onClick={async () => { await promptEvent.prompt(); await promptEvent.userChoice; setPromptEvent(null); }} className="icon-action" title="Instalar O APROVADO">
      <DownloadIcon size={18} /><span>Instalar</span>
    </button>
  );
}

declare global {
  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
  }
}
