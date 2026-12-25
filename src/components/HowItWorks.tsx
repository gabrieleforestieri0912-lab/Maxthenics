import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Target,
  Zap,
  Trophy,
  ShieldCheck,
  Sparkles,
  Layout,
  Flame,
  Dumbbell,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from "../context/LanguageContext";

interface FeatureItem {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

interface Step {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  shortDesc: string;
  fullDesc: string;
  icon: React.ReactNode;
  badge: string;
  features: FeatureItem[];
}

const HowItWorks: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const { t } = useLanguage();

  const steps: Step[] = [
    {
      id: "profile",
      number: "01",
      title: t("Crea il tuo profilo", "Create your profile"),
      subtitle: t("Quattro domande", "Four questions"),
      shortDesc: t(
        "Obiettivo, livello, attrezzatura e giorni a disposizione.",
        "Goal, level, equipment and available days."
      ),
      fullDesc: t(
        "Bastano un paio di minuti. Le risposte precompilano il generatore e aiutano Sthenox a darti consigli adatti a te.",
        "It takes a couple of minutes. Your answers prefill the generator and help Sthenox give advice that fits you."
      ),
      icon: <UserPlus size={32} className="text-red-500" />,
      badge: t("Profilo", "Profile"),
      features: [
        {
          title: t("Obiettivo", "Goal"),
          desc: t(
            "Forza, massa, resistenza, skill, dimagrimento o mobilità.",
            "Strength, mass, endurance, skills, fat loss or mobility."
          ),
          icon: <Target className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Livello", "Level"),
          desc: t(
            "Parti da quante trazioni e dip fai oggi.",
            "Start from how many pull-ups and dips you can do today."
          ),
          icon: <ShieldCheck className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Attrezzatura e dolori", "Equipment and pains"),
          desc: t(
            "Dici cosa hai a disposizione e cosa ti dà fastidio.",
            "Say what you have available and what bothers you."
          ),
          icon: <Layout className="text-red-500 shrink-0" size={16} />
        }
      ]
    },
    {
      id: "protocols",
      number: "02",
      title: t("Scegli il programma", "Choose your program"),
      subtitle: t("Pronto o su misura", "Ready-made or tailored"),
      shortDesc: t(
        "Uno dei 15 programmi, oppure una scheda generata dall'AI.",
        "One of the 15 programs, or an AI-generated plan."
      ),
      fullDesc: t(
        "Tre programmi gratuiti coprono le basi, gli altri dodici lavorano su skill, massa e articolazioni. Se vuoi qualcosa di più vicino alla tua situazione, il generatore scrive una scheda a partire dai tuoi dati.",
        "Three free programs cover the basics, the other twelve work on skills, mass and joints. If you want something closer to your situation, the generator writes a plan from your data."
      ),
      icon: <Target size={32} className="text-red-500" />,
      badge: t("Programma", "Program"),
      features: [
        {
          title: t("Programmi pronti", "Ready-made programs"),
          desc: t(
            "Basi, Front Lever, Planche, verticale e massa.",
            "Basics, Front Lever, Planche, handstand and mass."
          ),
          icon: <Dumbbell className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Scheda AI", "AI plan"),
          desc: t(
            "Generata in pochi secondi su sette stili diversi.",
            "Generated in seconds across seven different styles."
          ),
          icon: <Zap className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Da portare con te", "Take it with you"),
          desc: t(
            "La scheda generata si scarica in PDF.",
            "Your generated plan downloads as a PDF."
          ),
          icon: <ArrowRight className="text-red-500 shrink-0" size={16} />
        }
      ]
    },
    {
      id: "ai-coach",
      number: "03",
      title: t("Allenati", "Train"),
      subtitle: t("Con un coach AI per i dubbi", "With an AI coach for questions"),
      shortDesc: t(
        "Segui le sedute e chiedi a Sthenox quando qualcosa non è chiaro.",
        "Follow the sessions and ask Sthenox when something isn't clear."
      ),
      fullDesc: t(
        "Sthenox è un'intelligenza artificiale che risponde per iscritto su tecnica, varianti, volume e mobilità. Non vede come ti muovi e non sostituisce un allenatore o un medico.",
        "Sthenox is an AI that answers in writing on technique, variations, volume and mobility. It can't see how you move and doesn't replace a trainer or a doctor."
      ),
      icon: <Zap size={32} className="text-red-500" />,
      badge: t("Sthenox AI", "Sthenox AI"),
      features: [
        {
          title: t("Tecnica", "Technique"),
          desc: t(
            "Come si esegue un esercizio e quali errori evitare.",
            "How to perform an exercise and which mistakes to avoid."
          ),
          icon: <Sparkles className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Volume", "Volume"),
          desc: t(
            "Serie, ripetizioni e recuperi in base al livello che dichiari.",
            "Sets, reps and rest based on the level you state."
          ),
          icon: <Flame className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Alternative", "Alternatives"),
          desc: t(
            "Una variante quando manca l'attrezzo o l'esercizio è troppo duro.",
            "A variation when you lack equipment or the exercise is too hard."
          ),
          icon: <CheckCircle2 className="text-red-500 shrink-0" size={16} />
        }
      ]
    },
    {
      id: "progress",
      number: "04",
      title: t("Vai avanti", "Move forward"),
      subtitle: t("Un passo alla volta", "One step at a time"),
      shortDesc: t(
        "Segna le lezioni fatte e passa alla variante successiva quando sei pronto.",
        "Tick off lessons and move to the next variation when you're ready."
      ),
      fullDesc: t(
        "Ogni programma ha un percorso di lezioni da completare. I segni restano salvati sul dispositivo che stai usando.",
        "Every program has a path of lessons to complete. Your ticks are saved on the device you're using."
      ),
      icon: <Trophy size={32} className="text-red-500" />,
      badge: t("Progressi", "Progress"),
      features: [
        {
          title: t("Lezioni completate", "Completed lessons"),
          desc: t(
            "Vedi a che punto sei del percorso.",
            "See how far along the path you are."
          ),
          icon: <CheckCircle2 className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Varianti più dure", "Harder variations"),
          desc: t(
            "Ogni esercizio indica il passo successivo.",
            "Every exercise shows the next step."
          ),
          icon: <Dumbbell className="text-red-500 shrink-0" size={16} />
        },
        {
          title: t("Il tuo parere", "Your feedback"),
          desc: t(
            "Dicci cosa manca dalla pagina Contattaci.",
            "Tell us what's missing from the Contact page."
          ),
          icon: <Sparkles className="text-red-500 shrink-0" size={16} />
        }
      ]
    }
  ];

  const active = steps[activeIndex];

  return (
    <section id="how-it-works" className="section-padding bg-white dark:bg-zinc-950 border-y border-zinc-200 dark:border-white/10">
      <div className="container-max">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-3">
              {t("01 — Il metodo", "01 — The method")}
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
              {t("Come funziona", "How it works")}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-base mt-4 leading-relaxed">
              {t(
                "Passa sopra una fase a sinistra — i dettagli compaiono nel riquadro a destra.",
                "Hover a phase on the left — details appear in the panel on the right."
              )}
            </p>
          </div>
          <p className="text-xs text-zinc-500 font-mono shrink-0">
            {t("[ 04 fasi / 01 metodo ]", "[ 04 phases / 01 method ]")}
          </p>
        </div>

        {/* Master-detail: lista a sinistra, dettagli a destra */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 items-start">
          {/* Lista fasi */}
          <div className="flex flex-col gap-3" role="tablist" aria-label={t("Fasi del metodo", "Method phases")}>
            {steps.map((step, index) => {
              const isActive = activeIndex === index;
              return (
                <motion.button
                  key={step.id}
                  role="tab"
                  aria-selected={isActive}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06, duration: 0.3 }}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full p-5 rounded-xl border text-left transition-colors duration-300 ease-out cursor-pointer flex items-start gap-4 ${
                    isActive
                      ? 'border-red-600/60 bg-zinc-100 dark:bg-zinc-900'
                      : 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-white/10 dark:bg-zinc-950 dark:hover:border-white/25'
                  }`}
                >
                  <span className="h-11 w-11 rounded-lg bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 flex items-center justify-center shrink-0">
                    {step.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-zinc-500 font-mono text-[11px] uppercase tracking-wider">
                        {step.subtitle}
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-600 font-mono text-xs shrink-0">{step.number}</span>
                    </span>
                    <span className="block text-base font-bold text-zinc-900 dark:text-white tracking-tight leading-snug">
                      {step.title}
                    </span>
                    <span className="block text-zinc-600 dark:text-zinc-400 text-[13px] leading-snug mt-1">
                      {step.shortDesc}
                    </span>
                  </span>
                  <ArrowRight
                    size={15}
                    className={`shrink-0 mt-1 transition-all ${isActive ? 'text-red-500 translate-x-0 opacity-100' : 'text-zinc-400 dark:text-zinc-600 -translate-x-1 opacity-0'}`}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Pannello dettagli laterale — mai sopra le card, sempre a fianco */}
          <div className="lg:sticky lg:top-24 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/60 min-h-[420px] flex flex-col overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="p-6 md:p-8 flex flex-col gap-5 grow"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 text-[11px] font-mono uppercase tracking-wider">
                    {active.badge}
                  </span>
                  <span className="text-zinc-500 font-mono text-xs">
                    {t("Fase", "Phase")} {active.number} / 04
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
                    {active.title}
                  </h3>
                  <p className="text-zinc-700 dark:text-zinc-300 text-[15px] leading-relaxed mt-3">
                    {active.fullDesc}
                  </p>
                </div>

                <ul className="grid sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-3 pt-2">
                  {active.features.map((feat, fIdx) => (
                    <li key={fIdx} className="rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-950 p-4 flex flex-col gap-2">
                      <span className="shrink-0">{feat.icon}</span>
                      <span className="block text-zinc-900 dark:text-white font-semibold text-sm leading-snug">
                        {feat.title}
                      </span>
                      <span className="block text-zinc-600 dark:text-zinc-400 text-[13px] leading-snug">
                        {feat.desc}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="pt-4 mt-auto border-t border-zinc-200 dark:border-white/10 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <CheckCircle2 size={13} className="text-red-600" /> {t("Cosa trovi", "What you get")}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
