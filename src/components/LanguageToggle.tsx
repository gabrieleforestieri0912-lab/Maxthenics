"use client";

import React from "react";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLanguage();
  const base = compact
    ? "text-[13px] px-2 py-1"
    : "text-[13px] px-3 py-1.5";
  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-900/5 p-1 dark:border-white/10 dark:bg-white/5"
      role="group"
      aria-label="Language / Lingua"
    >
      {(["it", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={`${base} rounded-lg font-medium transition-smooth ${
            locale === l
              ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
          }`}
        >
          {l === "it" ? "IT" : "EN"}
        </button>
      ))}
    </div>
  );
}
