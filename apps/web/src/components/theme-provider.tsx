"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getPreferences, savePreferences, type Preferences } from "@/lib/student-api";

type Theme = Preferences["theme"];
type ThemeContextValue = { theme: Theme; setTheme: (theme: Theme) => void; cycleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme === "system" ? "light dark" : theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");

  useEffect(() => {
    // localStorage doesn't exist during SSR, so theme always starts
    // "system" server-side; reading it here (rather than a lazy useState
    // initializer) is what keeps the client's first render matching that
    // instead of mismatching on hydration.
    const local = window.localStorage.getItem("aprova-theme") as Theme | null;
    if (local === "light" || local === "dark" || local === "system") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setThemeState(local);
      applyTheme(local);
    } else {
      applyTheme("system");
    }
    getPreferences().then((preferences) => {
      if (preferences?.theme) {
        setThemeState(preferences.theme);
        window.localStorage.setItem("aprova-theme", preferences.theme);
        applyTheme(preferences.theme);
      }
    }).catch(() => undefined);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    window.localStorage.setItem("aprova-theme", next);
    applyTheme(next);
    getPreferences().then((current) => savePreferences({ ...current, theme: next })).catch(() => undefined);
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme(theme === "system" ? "light" : theme === "light" ? "dark" : "system");
  }, [theme, setTheme]);

  const value = useMemo(() => ({ theme, setTheme, cycleTheme }), [theme, setTheme, cycleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}
