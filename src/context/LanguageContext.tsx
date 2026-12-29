"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Locale } from "../data/programs";
import { useHydrated } from "../lib/useHydrated";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (it: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "it",
  setLocale: () => {},
  t: (it) => it,
});

const STORAGE_KEY = "maxthenics-locale";

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "it";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "it" || stored === "en") return stored;
  } catch {
    /* ignore */
  }
  // Default sempre italiano: l'inglese si attiva solo dalle impostazioni.
  return "it";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [saved, setLocaleState] = useState<Locale>(() => detectInitialLocale());
  // Il server scrive in italiano: la lingua salvata entra appena finita l'idratazione
  const locale = useHydrated() ? saved : "it";

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, saved);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = saved;
  }, [saved]);

  const setLocale = useCallback((l: Locale) => setLocaleState(l), []);
  const t = useCallback((it: string, en: string) => (locale === "en" ? en : it), [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
