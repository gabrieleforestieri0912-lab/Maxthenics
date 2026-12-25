"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Download,
  Dumbbell,
  MessageSquare,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const Features = () => {
  const { t } = useLanguage();

  const FEATURES = [
    {
      num: "01",
      title: t("Tre programmi gratuiti", "Three free programs"),
      desc: t(
        "Attivazione, core e movimenti base. Settimana per settimana, con serie, ripetizioni e recuperi.",
        "Activation, core and basic movements. Week by week, with sets, reps and rest."
      ),
      icon: <Dumbbell size={18} className="text-red-600" />,
    },
    {
      num: "02",
      title: t("Scheda generata dall'AI", "AI-generated plan"),
      desc: t(
        "Dici livello, obiettivo, attrezzatura, giorni e infortuni. L'AI scrive la scheda.",
        "Tell it your level, goal, equipment, days and injuries. The AI writes the plan."
      ),
      icon: <Zap size={18} className="text-red-600" />,
    },
    {
      num: "03",
      title: t("Coach AI in chat", "AI coach in chat"),
      desc: t(
        "Sthenox risponde su tecnica, varianti, volume e mobilità, in italiano o in inglese.",
        "Sthenox answers on technique, variations, volume and mobility, in Italian or English."
      ),
      icon: <MessageSquare size={18} className="text-red-600" />,
    },
    {
      num: "04",
      title: t("Esercizi spiegati", "Exercises explained"),
      desc: t(
        "Per ogni esercizio: muscoli coinvolti, una versione più facile e una più difficile.",
        "For every exercise: muscles involved, an easier version and a harder one."
      ),
      icon: <Activity size={18} className="text-red-600" />,
    },
    {
      num: "05",
      title: t("Riscaldamento incluso", "Warm-up included"),
      desc: t(
        "Ogni programma ha il suo riscaldamento e il suo defaticamento.",
        "Every program has its own warm-up and cool-down."
      ),
      icon: <ShieldCheck size={18} className="text-red-600" />,
    },
    {
      num: "06",
      title: t("Scheda da portare via", "Take your plan with you"),
      desc: t(
        "Scarichi la scheda generata in PDF e la usi anche senza connessione.",
        "Download your generated plan as a PDF and use it offline."
      ),
      icon: <Download size={18} className="text-red-600" />,
    },
  ];

  return (
    <section id="features" className="section-padding bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-white/10 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-3">
              {t("02 — Cosa include", "02 — What's included")}
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
              {t("Quello che ti serve,", "What you need,")}
              <br />
              {t("niente fumo.", "no fluff.")}
            </h2>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 text-base max-w-sm leading-relaxed">
            {t(
              "Sei funzioni, ognuna con un lavoro preciso. Se una non ti serve, la ignori.",
              "Six features, each with a precise job. If you don't need one, skip it."
            )}
          </p>
        </div>

        <div className="border-t border-zinc-200 dark:border-white/10">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
              className="group grid grid-cols-[auto_1fr] md:grid-cols-[64px_48px_1fr_1.5fr] gap-4 md:gap-6 items-start py-7 border-b border-zinc-200 dark:border-white/10 hover:bg-zinc-900/5 dark:hover:bg-zinc-900/60 transition-colors duration-300 ease-out px-2 md:px-4 -mx-2 md:-mx-4"
            >
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-600 pt-1">{feature.num}</span>
              <div className="hidden md:flex w-11 h-11 rounded-lg bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 items-center justify-center shrink-0">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight leading-snug">
                {feature.title}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-[15px] leading-relaxed col-span-2 md:col-span-1">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
