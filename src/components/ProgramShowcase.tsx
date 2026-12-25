"use client";

import { ArrowRight } from "lucide-react";
import Button from "./Button";
import ProgramCard from "./ProgramCard";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";
import { programData } from "../data/programs";

const ProgramShowcase = () => {
  const { t } = useLanguage();
  return (
    <section className="section-padding border-t hairline">
      <div className="container-max">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            title={t("Parti da uno di questi tre", "Start from one of these three")}
            description={t(
              "Sono gratuiti e costruiscono le basi: attivazione, core, trazioni, piegamenti e dip.",
              "They are free and build your foundations: activation, core, pull-ups, push-ups and dips."
            )}
          />
          <Button to="/programs" variant="secondary" size="lg" className="shrink-0">
            {t("Tutti e 15 i programmi", "All 15 programs")}
            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programData.workout.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgramShowcase;
