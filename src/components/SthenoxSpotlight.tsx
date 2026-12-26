"use client";

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Button from "./Button";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";
import { useChatContext } from "../context/ChatContext";
import { QUICK_SUGGESTIONS } from "../lib/sthenox";

const SthenoxSpotlight = () => {
  const { t } = useLanguage();
  const { setIsChatOpen } = useChatContext();
  const answer = [
    [t("Chiave", "Key"), t("scapole depresse, corpo rigido come una tavola.", "depressed scapulas, body rigid like a board.")],
    [t("Errore comune", "Common mistake"), t("fianchi piegati.", "bent hips.")],
    [t("Parti da", "Start from"), t("rematore orizzontale 4x8, poi tuck front lever 5x10s.", "horizontal rows 4x8, then tuck front lever 5x10s.")],
  ];

  return (
    <section id="sthenox" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading title={t("Chiedi a Sthenox tra una serie e l'altra", "Ask Sthenox between sets")} />
          <div className="mt-6 max-w-xl space-y-4">
            <p>
              {t(
                "È il coach AI di Maxthenics. Risponde su tecnica, carico, varianti e mobilità, in breve: cosa fare, l'errore comune, il passo successivo.",
                "It's the Maxthenics AI coach. It answers on technique, load, variations and mobility, briefly: what to do, the common mistake, the next step."
              )}
            </p>
            <p>
              {t(
                "Tiene conto di livello, attrezzatura e obiettivo. Se segnali dolore, ti ferma e ti rimanda a un professionista.",
                "It takes your level, equipment and goal into account. If you report pain, it stops you and refers you to a professional."
              )}
            </p>
          </div>
          <Button to="/chat" size="lg" className="mt-8">
            {t("Prova Sthenox", "Try Sthenox")}
            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>

        <div className="card p-5 sm:p-6">
          <p className="border-b hairline pb-4 text-[15px] font-semibold text-zinc-900 dark:text-white">
            Sthenox <span className="font-normal text-zinc-600 dark:text-zinc-400">{t("coach AI", "AI coach")}</span>
          </p>
          <p className="ml-auto mt-5 w-fit max-w-[85%] rounded-xl bg-red-600 px-4 py-3 text-[15px] text-white dark:text-white">
            {t("Ho solo una sbarra. Come arrivo al front lever?", "I only have a pull-up bar. How do I get to the front lever?")}
          </p>
          <dl className="mt-5 space-y-3 text-[15px] leading-relaxed">
            {answer.map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold text-zinc-900 dark:text-white">{k}</dt>
                <dd className="text-zinc-600 dark:text-zinc-300">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-6 divide-y divide-zinc-200 border-t hairline dark:divide-white/8">
            {QUICK_SUGGESTIONS.slice(0, 3).map(([it, en]) => (
              <li key={it}>
                <Link to="/chat" onClick={() => setIsChatOpen(false)} className="flex items-center justify-between gap-3 py-3 text-[15px] text-zinc-600 transition-smooth hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                  {t(it, en)}
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default SthenoxSpotlight;
