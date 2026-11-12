"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "aprova-sound-effects";
const CHANGE_EVENT = "aprova-sound-preference-changed";

export function soundEffectsEnabled() {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    // Storage may be blocked (for example, strict private browsing). Sound
    // remains enabled for the current session rather than breaking study UI.
    return true;
  }
}

export function setSoundEffectsEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Persistence is best-effort; the in-page event still updates every
    // subscriber in this tab even when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;

  const onPreferenceChange = () => onStoreChange();
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onStoreChange();
  };

  window.addEventListener(CHANGE_EVENT, onPreferenceChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onPreferenceChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSoundEffectsEnabled() {
  return useSyncExternalStore(subscribe, soundEffectsEnabled, () => true);
}
