"use client";

import React from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { programData, type ProgramDataItem } from "../data/programs";
import PageHeader from "../components/PageHeader";
import SectionHeading from "../components/SectionHeading";
import ProgramCard from "../components/ProgramCard";
import SEO from "../components/SEO";
import { hasProgramAccess } from "../lib/access";

interface ProgramGroup {
  key: keyof typeof programData;
  title: { it: string; en: string };
  description: { it: string; en: string };
}

const PROGRAM_GROUPS: ProgramGroup[] = [
  {
    key: "workout",
    title: { it: "Basi", en: "Foundations" },
    description: {
      it: "Attivazione, core e movimenti fondamentali. Gratuiti.",
      en: "Activation, core and fundamental movements. Free.",
    },
  },
  {
    key: "frontLever",
    title: { it: "Front lever", en: "Front lever" },
    description: {
      it: "Dal controllo delle scapole al full, una variante alla volta.",
      en: "From shoulder blade control to the full lever, one variation at a time.",
    },
  },
  {
    key: "planche",
    title: { it: "Planche", en: "Planche" },
    description: {
      it: "Dai polsi e dal planche lean alla full, con il volume di spinta che serve.",
      en: "From wrists and planche lean to the full, with the pushing volume it takes.",
    },
  },
  {
    key: "skills",
    title: { it: "Altre skill", en: "Other skills" },
    description: {
      it: "Verticale, back lever, human flag, dragon flag, prevenzione e massa.",
      en: "Handstand, back lever, human flag, dragon flag, injury prevention and mass.",
    },
  },
];

function Programs() {
  const { addToCart, removeFromCart, cartItems } = useCart();
  const { addNotification, user } = useAuth();
  const { t } = useLanguage();

  const handleAddToCart = (program: ProgramDataItem) => {
    const isInCart = cartItems.some((item) => item.id === program.id.toString());

    if (isInCart) {
      removeFromCart(program.id.toString());
      addNotification(
        t("Programma rimosso dal carrello", "Program removed from cart"),
        "error"
      );
    } else {
      addToCart({
        id: program.id.toString(),
        title: program.title,
        price: program.price,
        image: program.image,
        stripePriceId: program.stripePriceId,
      });
      addNotification(
        t("Programma aggiunto al carrello", "Program added to cart"),
        "success"
      );
    }
  };

  return (
    <div className="page-shell px-6 lg:px-8">
      <SEO
        title={t("Programmi di allenamento", "Training programs")}
        description={t(
          "Sedici programmi di calisthenics settimana per settimana: basi, front lever, planche, anelli e altre skill. Tre sono gratuiti.",
          "Sixteen week-by-week calisthenics programs: foundations, front lever, planche, rings and other skills. Three are free."
        )}
      />

      <div className="container-max">
        <PageHeader
          title={t("Programmi di allenamento", "Training programs")}
          description={t(
            "I tre programmi base sono gratuiti. Gli altri si comprano una volta sola o si aprono tutti con un piano mensile.",
            "The three foundation programs are free. Buy the others once, or open them all with a monthly plan."
          )}
        />

        <div className="mt-16 space-y-20">
          {PROGRAM_GROUPS.map((group) => (
            <section key={group.key}>
              <SectionHeading title={t(group.title.it, group.title.en)} description={t(group.description.it, group.description.en)} className="mb-8" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {programData[group.key].map((program) => (
                  <ProgramCard
                    key={program.id}
                    program={program}
                    isInCart={cartItems.some((i) => i.id === program.id.toString())}
                    owned={hasProgramAccess(user, program)}
                    onToggle={handleAddToCart}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Programs;