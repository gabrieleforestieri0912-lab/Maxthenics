"use client";

import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";

const HowItWorks = () => {
  const { t } = useLanguage();
  const steps = [
    {
      title: t("Rispondi a quattro domande", "Answer four questions"),
      desc: t(
        "Obiettivo, livello, attrezzatura e giorni a disposizione. Per il livello bastano le trazioni e i dip che fai oggi.",
        "Goal, level, equipment and available days. For your level, the pull-ups and dips you can do today are enough."
      ),
    },
    {
      title: t("Scegli un programma o genera una scheda", "Pick a program or generate a plan"),
      desc: t(
        "Quindici programmi già scritti, oppure una scheda dell'AI su sette stili di allenamento.",
        "Fifteen ready-made programs, or an AI plan across seven training styles."
      ),
    },
    {
      title: t("Allenati e chiedi quando hai un dubbio", "Train, and ask when in doubt"),
      desc: t(
        "Sthenox è un coach AI che risponde per iscritto. Non vede come ti muovi e non sostituisce un allenatore o un medico.",
        "Sthenox is an AI coach that answers in writing. It can't see how you move and doesn't replace a trainer or a doctor."
      ),
    },
    {
      title: t("Passa alla variante più dura", "Move to the harder variation"),
      desc: t(
        "Segni le lezioni fatte e ogni esercizio ti indica il passo successivo. I segni restano sul dispositivo che usi.",
        "Tick off lessons and every exercise shows the next step. Your ticks stay on the device you use."
      ),
    },
  ];

  return (
    <section id="how-it-works" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max">
        <SectionHeading title={t("Come funziona", "How it works")} className="mb-12" />
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-zinc-900 pt-5 dark:border-zinc-200">
              <span className="text-4xl font-semibold tabular-nums text-zinc-900 dark:text-white" style={{ fontStretch: "116%" }}>{i + 1}</span>
              <h3 className="mt-6 text-lg leading-snug">{step.title}</h3>
              <p className="mt-2 text-[15px]">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
