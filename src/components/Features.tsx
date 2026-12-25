"use client";

import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";

const Features = () => {
  const { t } = useLanguage();
  const features = [
    [t("Tre programmi gratuiti", "Three free programs"), t("Attivazione, core e movimenti base. Settimana per settimana, con serie, ripetizioni e recuperi.", "Activation, core and basic movements. Week by week, with sets, reps and rest.")],
    [t("Scheda generata dall'AI", "AI-generated plan"), t("Dici livello, obiettivo, attrezzatura, giorni e infortuni. L'AI scrive la scheda.", "Tell it your level, goal, equipment, days and injuries. The AI writes the plan.")],
    [t("Coach AI in chat", "AI coach in chat"), t("Sthenox risponde su tecnica, varianti, volume e mobilità, in italiano o in inglese.", "Sthenox answers on technique, variations, volume and mobility, in Italian or English.")],
    [t("Esercizi spiegati", "Exercises explained"), t("Per ogni esercizio: muscoli coinvolti, una versione più facile e una più difficile.", "For every exercise: muscles involved, an easier version and a harder one.")],
    [t("Riscaldamento incluso", "Warm-up included"), t("Ogni programma ha il suo riscaldamento e il suo defaticamento.", "Every program has its own warm-up and cool-down.")],
    [t("Scheda da portare via", "Take your plan with you"), t("Scarichi la scheda generata in PDF e la usi anche senza connessione.", "Download your generated plan as a PDF and use it offline.")],
  ];

  return (
    <section id="features" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading
          className="lg:sticky lg:top-28 lg:self-start"
          title={t("Quello che trovi dentro", "What you find inside")}
          description={t("Sei cose, ognuna con un lavoro preciso.", "Six things, each with a precise job.")}
        />
        <dl>
          {features.map(([title, desc]) => (
            <div key={title} className="grid gap-1.5 border-t hairline py-6 first:border-t-0 first:pt-0 sm:grid-cols-[1fr_1.5fr] sm:gap-8">
              <dt className="text-lg font-semibold leading-snug text-zinc-900 dark:text-white">{title}</dt>
              <dd className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">{desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Features;
