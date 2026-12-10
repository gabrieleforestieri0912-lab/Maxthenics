"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Check,
  Dumbbell,
  Flame,
  Loader2,
  MessageSquare,
  Sparkles,
  Target,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Button from "../components/Button";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { localizeProgram } from "../data/programs";
import {
  DEFAULT_ANSWERS,
  completeOnboarding,
  loadPrefs,
  recommendProgram,
  safeNextPath,
  skipOnboarding,
  type OnboardingAnswers,
  type OnboardingEquipment,
  type OnboardingGoal,
  type OnboardingLevel,
} from "../lib/onboarding";

type L = { it: string; en: string };

const GOALS: { val: OnboardingGoal; icon: LucideIcon; label: L; desc: L }[] = [
  { val: "skills", icon: Target, label: { it: "Skill", en: "Skills" }, desc: { it: "Front lever, planche, handstand, muscle-up", en: "Front lever, planche, handstand, muscle-up" } },
  { val: "forza", icon: Zap, label: { it: "Forza", en: "Strength" }, desc: { it: "Più trazioni, dip e push-up, anche zavorrati", en: "More pull-ups, dips and push-ups, weighted too" } },
  { val: "ipertrofia", icon: Dumbbell, label: { it: "Massa muscolare", en: "Muscle" }, desc: { it: "Volume a corpo libero per crescere", en: "Bodyweight volume to build size" } },
  { val: "dimagrimento", icon: Flame, label: { it: "Dimagrimento", en: "Fat loss" }, desc: { it: "Circuiti densi, poco recupero", en: "Dense circuits, short rest" } },
  { val: "resistenza", icon: Activity, label: { it: "Resistenza", en: "Endurance" }, desc: { it: "Serie lunghe e capacità di lavoro", en: "Long sets and work capacity" } },
  { val: "mobilita", icon: Wind, label: { it: "Mobilità", en: "Mobility" }, desc: { it: "Spalle, polsi e anche più libere", en: "Freer shoulders, wrists and hips" } },
];

// Riferimenti concreti: l'utente si riconosce in un numero, non in un'etichetta
const LEVELS: { val: OnboardingLevel; label: L; benchmark: L }[] = [
  { val: "principiante", label: { it: "Principiante", en: "Beginner" }, benchmark: { it: "Meno di 5 trazioni pulite, dip ancora difficili", en: "Fewer than 5 clean pull-ups, dips still hard" } },
  { val: "intermedio", label: { it: "Intermedio", en: "Intermediate" }, benchmark: { it: "5–12 trazioni, 10+ dip, L-sit di qualche secondo", en: "5–12 pull-ups, 10+ dips, a few seconds of L-sit" } },
  { val: "avanzato", label: { it: "Avanzato", en: "Advanced" }, benchmark: { it: "Muscle-up fatto, skill statiche in progressione", en: "Muscle-up done, static skills in progress" } },
];

const EQUIPMENT: { val: OnboardingEquipment; label: L; desc: L }[] = [
  { val: "nessuna", label: { it: "Niente", en: "Nothing" }, desc: { it: "Solo pavimento e muro", en: "Just floor and wall" } },
  { val: "sbarra", label: { it: "Sbarra", en: "Pull-up bar" }, desc: { it: "A casa o al parco", en: "At home or in the park" } },
  { val: "base", label: { it: "Sbarra e parallele", en: "Bar and parallettes" }, desc: { it: "Il set da street workout", en: "The street workout set" } },
  { val: "completo", label: { it: "Tutto", en: "Everything" }, desc: { it: "Anelli, elastici, zavorra", en: "Rings, bands, weights" } },
];

const STEPS: L[] = [
  { it: "Obiettivo", en: "Goal" },
  { it: "Livello", en: "Level" },
  { it: "Contesto", en: "Setup" },
  { it: "Il tuo piano", en: "Your plan" },
];

const Welcome: React.FC = () => {
  const { t, locale } = useLanguage();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = safeNextPath(new URLSearchParams(location.search).get("next"));
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>(() => loadPrefs() ?? DEFAULT_ANSWERS);
  const pick = (l: L) => (locale === "en" ? l.en : l.it);

  useEffect(() => {
    if (!loading && !user) navigate("/login?redirect=/welcome", { replace: true });
  }, [loading, user, navigate]);

  const program = useMemo(() => recommendProgram(answers), [answers]);
  const set = <K extends keyof OnboardingAnswers>(key: K, value: OnboardingAnswers[K]) =>
    setAnswers((a) => ({ ...a, [key]: value }));

  const finish = (to: string) => {
    if (user) completeOnboarding(user.email, answers);
    navigate(to, { replace: true });
  };

  const skip = () => {
    if (user) skipOnboarding(user.email);
    navigate(next, { replace: true });
  };

  if (loading || !user) {
    return (
      <div className="page-shell flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-red-500 animate-spin" aria-label={t("Caricamento", "Loading")} />
      </div>
    );
  }

  const firstName = user.name?.split(" ")[0] || "";
  const goal = GOALS.find((g) => g.val === answers.goal)!;
  const level = LEVELS.find((l) => l.val === answers.level)!;
  const equipment = EQUIPMENT.find((e) => e.val === answers.equipment)!;
  const localized = program ? localizeProgram(program, locale) : null;

  return (
    <div className="page-shell pt-10 px-6 lg:px-8">
      <SEO title={t("Benvenuto", "Welcome")} description={t("Configura Maxthenics in un minuto.", "Set up Maxthenics in a minute.")} />

      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4 mb-10">
          <Link to="/" className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white" style={{ fontFamily: "var(--font-display)" }}>
            Maxthenics
          </Link>
          <button type="button" onClick={skip} className="btn-ghost text-sm px-3 py-2">
            {t("Salta per ora", "Skip for now")}
          </button>
        </div>

        {/* Progresso: 4 segmenti, come le serie di un esercizio */}
        <ol className="grid grid-cols-4 gap-2 mb-10" aria-label={t("Passaggi", "Steps")}>
          {STEPS.map((s, i) => (
            <li key={s.it} aria-current={i === step ? "step" : undefined}>
              <div className={`h-1.5 rounded-full transition-smooth ${i <= step ? "bg-red-500" : "bg-zinc-300 dark:bg-zinc-800"}`} />
              <span className={`mt-2 block text-xs font-bold transition-smooth ${i === step ? "text-zinc-900 dark:text-white" : "text-zinc-500"}`}>
                {i + 1}. {pick(s)}
              </span>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {step === 0 && (
              <>
                <h1 className="page-title">
                  {firstName ? `${t("Ciao", "Hi")} ${firstName}. ` : ""}
                  {t("Cosa vuoi allenare?", "What do you want to train?")}
                </h1>
                <p className="body-copy mt-3 max-w-xl">
                  {t(
                    "Scegli un obiettivo principale. Lo usiamo per il programma consigliato, il generatore AI e il coach Sthenox.",
                    "Pick one main goal. We use it for your recommended program, the AI generator and the Sthenox coach."
                  )}
                </p>
                <div className="grid sm:grid-cols-2 gap-3 mt-8" role="radiogroup">
                  {GOALS.map((g) => {
                    const active = answers.goal === g.val;
                    return (
                      <button key={g.val} type="button" role="radio" aria-checked={active} onClick={() => set("goal", g.val)} className={`choice flex items-start gap-3 p-4 text-left ${active ? "choice-active" : ""}`}>
                        <g.icon size={20} className={`mt-0.5 shrink-0 ${active ? "text-red-500" : "text-zinc-500"}`} aria-hidden />
                        <span>
                          <span className="block text-sm font-bold text-zinc-900 dark:text-white">{pick(g.label)}</span>
                          <span className="block text-sm text-zinc-500 mt-0.5">{pick(g.desc)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h1 className="page-title">{t("Dove sei oggi?", "Where are you today?")}</h1>
                <p className="body-copy mt-3 max-w-xl">
                  {t(
                    "Scegli la riga che ti descrive meglio. Se sei a metà, prendi il livello più basso: progredire è più veloce che recuperare da un infortunio.",
                    "Pick the line that fits best. If you're in between, take the lower one: progressing is faster than recovering from an injury."
                  )}
                </p>
                <div className="flex flex-col gap-3 mt-8" role="radiogroup">
                  {LEVELS.map((l) => {
                    const active = answers.level === l.val;
                    return (
                      <button key={l.val} type="button" role="radio" aria-checked={active} onClick={() => set("level", l.val)} className={`choice flex items-center gap-3 p-4 text-left ${active ? "choice-active" : ""}`}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-smooth ${active ? "border-red-500 bg-red-500 text-white" : "border-zinc-300 dark:border-white/20"}`}>
                          {active && <Check size={12} strokeWidth={3} aria-hidden />}
                        </span>
                        <span>
                          <span className="block text-sm font-bold text-zinc-900 dark:text-white">{pick(l.label)}</span>
                          <span className="block text-sm text-zinc-500 mt-0.5">{pick(l.benchmark)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h1 className="page-title">{t("Con cosa e quanto ti alleni?", "What do you train with, and how often?")}</h1>
                <fieldset className="mt-8">
                  <legend className="text-sm font-bold text-zinc-900 dark:text-white mb-3">{t("Attrezzatura disponibile", "Available equipment")}</legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="radiogroup">
                    {EQUIPMENT.map((e) => {
                      const active = answers.equipment === e.val;
                      return (
                        <button key={e.val} type="button" role="radio" aria-checked={active} onClick={() => set("equipment", e.val)} className={`choice flex flex-col items-start gap-1 p-4 text-left ${active ? "choice-active" : ""}`}>
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">{pick(e.label)}</span>
                          <span className="text-xs text-zinc-500">{pick(e.desc)}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="mt-8">
                  <legend className="text-sm font-bold text-zinc-900 dark:text-white mb-3">{t("Giorni a settimana", "Days per week")}</legend>
                  <div className="flex gap-2" role="radiogroup">
                    {[2, 3, 4, 5, 6].map((d) => {
                      const active = answers.daysPerWeek === d;
                      return (
                        <button key={d} type="button" role="radio" aria-checked={active} aria-label={`${d} ${t("giorni", "days")}`} onClick={() => set("daysPerWeek", d)} className={`choice flex h-12 w-12 items-center justify-center text-base font-bold text-zinc-900 dark:text-white ${active ? "choice-active" : ""}`}>
                          {d}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-sm text-zinc-500 mt-3">
                    {answers.daysPerWeek >= 5
                      ? t("Con 5+ giorni alterniamo spinta, tirata e gambe per lasciarti recuperare.", "With 5+ days we alternate push, pull and legs so you can recover.")
                      : t("3–4 giorni full body sono il punto di partenza più solido.", "3–4 full-body days are the most solid starting point.")}
                  </p>
                </fieldset>

                <div className="mt-8">
                  <label htmlFor="injuries" className="text-sm font-bold text-zinc-900 dark:text-white">
                    {t("Dolori o infortuni da considerare", "Pain or injuries to consider")}
                    <span className="font-normal text-zinc-500"> ({t("facoltativo", "optional")})</span>
                  </label>
                  <input
                    id="injuries"
                    value={answers.injuries}
                    maxLength={120}
                    onChange={(e) => set("injuries", e.target.value)}
                    placeholder={t("Es. polso destro, spalla in recupero", "E.g. right wrist, recovering shoulder")}
                    className="input-field mt-2"
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h1 className="page-title">{t("Ecco da dove partire", "Here's where to start")}</h1>
                <p className="body-copy mt-3 max-w-xl">
                  {pick(goal.label)}, {pick(level.label).toLowerCase()}, {answers.daysPerWeek} {t("giorni a settimana", "days a week")}, {pick(equipment.label).toLowerCase()}.{" "}
                  {t("Puoi cambiare queste scelte quando vuoi dalla dashboard.", "You can change these anytime from the dashboard.")}
                </p>

                <div className="card p-6 mt-8 flex flex-col sm:flex-row gap-5 sm:items-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-red-600 to-orange-500 text-white">
                    <Sparkles size={22} aria-hidden />
                  </span>
                  <div className="flex-1">
                    <p className="text-base font-bold text-zinc-900 dark:text-white">{t("Programma su misura con l'AI", "Custom program with AI")}</p>
                    <p className="text-sm text-zinc-500 mt-1">
                      {t("Il generatore parte già con le tue risposte: controlli e generi.", "The generator starts with your answers filled in: review and generate.")}
                    </p>
                  </div>
                  <Button size="md" onClick={() => finish("/create")}>{t("Genera il programma", "Generate program")}</Button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 mt-3">
                  {localized && (
                    <button type="button" onClick={() => finish(`/program/${localized.id}`)} className="card card-hover p-5 text-left">
                      <span className="meta-mono">{localized.localizedLevel}</span>
                      <span className="block text-sm font-bold text-zinc-900 dark:text-white mt-2">{localized.localizedTitle}</span>
                      <span className="block text-sm text-zinc-500 mt-1">{localized.localizedDuration}</span>
                    </button>
                  )}
                  <button type="button" onClick={() => finish("/chat")} className="card card-hover p-5 text-left">
                    <MessageSquare size={18} className="text-red-500" aria-hidden />
                    <span className="block text-sm font-bold text-zinc-900 dark:text-white mt-2">{t("Chiedi a Sthenox", "Ask Sthenox")}</span>
                    <span className="block text-sm text-zinc-500 mt-1">{t("Il coach AI conosce già il tuo livello.", "The AI coach already knows your level.")}</span>
                  </button>
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-4 mt-10 pt-6 border-t hairline">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-ghost text-sm px-3 py-2">
              <ArrowLeft size={16} aria-hidden />
              {t("Indietro", "Back")}
            </button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button size="lg" onClick={() => setStep((s) => s + 1)}>{t("Continua", "Continue")}</Button>
          ) : (
            <Button variant="secondary" size="lg" onClick={() => finish(next)}>
              {next === "/dashboard" ? t("Vai alla dashboard", "Go to dashboard") : t("Continua dove eri", "Continue where you were")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Welcome;
