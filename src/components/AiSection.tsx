"use client";

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Button from "./Button";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";
import { useChatContext } from "../context/ChatContext";
import { QUICK_SUGGESTIONS } from "../lib/sthenox";

const AiSection = () => {
  const { t } = useLanguage();
  const { setIsChatOpen } = useChatContext();
  const answer = [
    [t("Chiave", "Key"), t("scapole depresse, corpo rigido come una tavola.", "depressed scapulas, body rigid like a board.")],
    [t("Errore comune", "Common mistake"), t("fianchi piegati.", "bent hips.")],
    [t("Parti da", "Start from"), t("rematore orizzontale 4x8, poi tuck front lever 5x10s.", "horizontal rows 4x8, then tuck front lever 5x10s.")],
  ];

  return (
    <section id="ai" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading title={t("L'AI scrive la scheda, Sthenox risponde ai dubbi", "AI writes your plan, Sthenox answers your questions")} />
          <dl className="mt-8 max-w-xl">
            {[
              [t("La tua scheda", "Your plan"), t("Dici livello, obiettivo, attrezzatura, giorni e infortuni. È pronta in meno di un minuto e la scarichi in PDF.", "Tell it your level, goal, equipment, days and injuries. It's ready in under a minute and you can download it as a PDF.")],
              [t("Il coach in chat", "The chat coach"), t("Sthenox risponde su tecnica, carico, varianti e mobilità: cosa fare, l'errore comune, il passo successivo.", "Sthenox answers on technique, load, variations and mobility: what to do, the common mistake, the next step.")],
              [t("I limiti", "The limits"), t("È tutto generato in automatico e non vede come ti muovi. Se qualcosa ti fa male, fermati e senti un professionista.", "It's all generated automatically and can't see how you move. If something hurts, stop and see a professional.")],
            ].map(([term, desc]) => (
              <div key={term} className="border-t hairline py-5 first:border-t-0 first:pt-0">
                <dt className="text-lg font-semibold text-zinc-900 dark:text-white">{term}</dt>
                <dd className="mt-1 text-base text-zinc-600 dark:text-zinc-400">{desc}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button to="/create" size="lg">
              {t("Genera la tua scheda", "Generate your plan")}
              <ArrowRight size={16} aria-hidden />
            </Button>
            <Button to="/chat" variant="secondary" size="lg">
              {t("Prova Sthenox", "Try Sthenox")}
            </Button>
          </div>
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

export default AiSection;
