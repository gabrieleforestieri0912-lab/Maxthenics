"use client";

import React, { useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { presence, useScrollScene } from "./useScrollScene";

const SKILLS: { it: string; en: string; textIt: string; textEn: string; to: string }[] = [
  { it: "Front lever", en: "Front lever", textIt: "Dal tuck al full, in tre programmi", textEn: "From tuck to full, in three programs", to: "/program/201" },
  { it: "Back lever", en: "Back lever", textIt: "German hang, tuck, straddle e full", textEn: "German hang, tuck, straddle and full", to: "/program/402" },
  { it: "Dragon flag", en: "Dragon flag", textIt: "Dalla tuck alle prime complete", textEn: "From tuck to your first full reps", to: "/program/404" },
  { it: "Handstand", en: "Handstand", textIt: "Dal muro alla verticale libera", textEn: "From the wall to a freestanding hold", to: "/program/401" },
  { it: "L-sit", en: "L-sit", textIt: "Dal tuck a gambe tese, agli anelli", textEn: "From tuck to straight legs, on rings", to: "/program/407" },
  { it: "Planche", en: "Planche", textIt: "Dalla lean al full, in tre programmi", textEn: "From lean to full, in three programs", to: "/program/301" },
  { it: "Trazioni", en: "Pull-ups", textIt: "Dalla tecnica alle prime serie, gratis", textEn: "From technique to your first full sets, free", to: "/program/103" },
  { it: "Muscle-up", en: "Muscle-up", textIt: "Le prime ripetizioni, insieme allo straddle", textEn: "Your first reps, alongside the straddle", to: "/program/202" },
  { it: "Iron cross", en: "Iron cross", textIt: "Dal support alle prime croci con l'elastico", textEn: "From support to your first band crosses", to: "/program/407" },
  { it: "Forza", en: "Strength", textIt: "Trazioni zavorrate e in leva", textEn: "Weighted and lever pull-ups", to: "/program/203" },
  { it: "Ipertrofia", en: "Hypertrophy", textIt: "Cinque sedute a settimana a corpo libero", textEn: "Five bodyweight sessions a week", to: "/program/406" },
];

/** Il rullo nasce dal nero in cui finisce il volo, e gira un po' prima della prima parola e dopo l'ultima. */
const LEAD = 0.9;

/** I nomi delle skill girano attorno a un bilanciere: quello davanti porta al suo programma. */
export default function SkillDrum() {
  const { t, locale } = useLanguage();
  const last = SKILLS.length - 1;
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const load = useCallback(
    () => import("../lib/drumScene").then((m) => m.buildDrum(SKILLS.map((s) => (locale === "en" ? s.en : s.it)))),
    [locale]
  );
  const paint = useCallback((at: number) => {
    const shown = Math.min(Math.max((at + LEAD) / (LEAD * 0.8), 0), 1);
    if (stage.current) stage.current.style.opacity = shown.toFixed(3);
    items.current.forEach((el, i) => {
      if (!el) return;
      const seen = presence(at < 0 || at > last ? (at < 0 ? i : i - last) : at - i, 0.16, 0.5);
      el.style.opacity = seen.toFixed(3);
      el.style.transform = `translateY(${((i - at) * 28).toFixed(1)}px)`;
      const link = el.firstElementChild as HTMLElement;
      link.style.pointerEvents = seen > 0.5 && shown > 0.5 ? "auto" : "none";
    });
    return shown > 0;
  }, [last]);
  const { section, canvas, state, reveal } = useScrollScene({ from: -LEAD, to: last + 0.4, load, paint });

  return (
    <section ref={section} aria-labelledby="skill-drum" className="pointer-events-none relative -mt-[100svh]" style={{ height: `${(last + LEAD + 0.4) * 46 + 100}svh` }}>
      <div ref={stage} className="sticky top-0 h-svh overflow-clip opacity-0">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
        <h2 id="skill-drum" className="body-copy absolute inset-x-0 top-24 text-center font-normal tracking-normal" style={{ fontStretch: "100%" }}>
          {t("Cosa puoi allenare", "What you can train")}
        </h2>
        <ul className="absolute inset-0">
          {SKILLS.map((s, i) => (
            <li key={s.it} ref={(el) => { items.current[i] = el; }} className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-[8svh] text-center opacity-0 max-lg:pb-[24svh]">
              <Link to={s.to} onFocus={(e) => e.target.matches(":focus-visible") && reveal(i)} className="group inline-flex min-h-11 flex-col items-center gap-3 rounded-lg px-4 py-2">
                <span className={state === "ready" ? "sr-only" : "page-title mb-[14svh]"}>{t(s.it, s.en)}</span>
                <span className="text-lg text-zinc-200">{t(s.textIt, s.textEn)}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-white underline decoration-red-500 decoration-2 underline-offset-8 transition-smooth group-hover:text-zinc-300">
                  {t("Vedi il programma", "See the program")}
                  <ArrowRight size={16} aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
