"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useHydrated } from "../lib/useHydrated";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "maxthenics-theme";

function detectInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* ignore */
  }
  return "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [saved, setThemeState] = useState<Theme>(() => detectInitialTheme());
  const theme = useHydrated() ? saved : "dark";

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, saved);
    } catch {
      /* ignore */
    }
    const root = document.documentElement;
    root.classList.toggle("dark", saved === "dark");
    root.style.colorScheme = saved;
  }, [saved]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(
    () => setThemeState((t) => (t === "dark" ? "light" : "dark")),
    []
  );

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
