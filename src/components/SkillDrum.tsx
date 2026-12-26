"use client";

import React, { useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useScrollScene } from "./useScrollScene";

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

/** I nomi delle skill girano attorno a un bilanciere: quello davanti porta al suo programma. */
export default function SkillDrum() {
  const { t, locale } = useLanguage();
  const last = SKILLS.length - 1;
  const load = useCallback(
    () => import("../lib/drumScene").then((m) => m.buildDrum(SKILLS.map((s) => (locale === "en" ? s.en : s.it)))),
    [locale]
  );
  const { section, canvas, bar, step, state } = useScrollScene(last, load);

  /** Chi usa la tastiera arriva su un nome: la pagina scorre fino a portarlo davanti. */
  const reveal = (i: number) => {
    const el = section.current;
    if (!el || i === step) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * i) / last });
  };

  return (
    <section ref={section} aria-labelledby="skill-drum" className="dark relative bg-zinc-950 text-zinc-200" style={{ height: `${SKILLS.length * 42 + 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
        <h2 id="skill-drum" className="body-copy absolute inset-x-0 top-24 text-center font-normal tracking-normal" style={{ fontStretch: "100%" }}>
          {t("Cosa puoi allenare", "What you can train")}
        </h2>
        <ul className="absolute inset-0">
          {SKILLS.map((s, i) => (
            <li key={s.it} className={`transition-smooth absolute inset-0 flex flex-col items-center justify-end px-6 pb-[8svh] text-center max-lg:pb-[24svh] ${i === step ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <Link to={s.to} onFocus={() => reveal(i)} className="group inline-flex min-h-11 flex-col items-center gap-3 rounded-lg px-4 py-2">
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
        <div ref={bar} aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-red-500" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}
