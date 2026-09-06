"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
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
    const local = window.localStorage.getItem("aprova-theme") as Theme | null;
    if (local === "light" || local === "dark" || local === "system") {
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

  const setTheme = (next: Theme) => {
    setThemeState(next);
    window.localStorage.setItem("aprova-theme", next);
    applyTheme(next);
    getPreferences().then((current) => savePreferences({ ...current, theme: next })).catch(() => undefined);
  };

  const cycleTheme = () => setTheme(theme === "system" ? "light" : theme === "light" ? "dark" : "system");
  const value = useMemo(() => ({ theme, setTheme, cycleTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}
