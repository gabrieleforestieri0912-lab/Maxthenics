"use client";

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUp } from "lucide-react";
import Button from "./Button";
import SectionHeading from "./SectionHeading";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";
import { CHAT_LIMITS } from "../lib/sthenox";

type Text = [it: string, en: string];

/** Esempi scritti da noi con la stessa forma delle risposte di Sthenox: chiave, esecuzione, errore, tappe. */
const EXAMPLES: { topic: Text; question: Text; parts: [Text, Text][]; path: Text; steps: Text[] }[] = [
  {
    topic: ["Imparare una skill", "Learning a skill"],
    question: ["Ho solo una sbarra. Come arrivo al front lever?", "I only have a pull-up bar. How do I get to the front lever?"],
    parts: [
      [["Chiave", "Key"], ["Scapole basse e braccia tese: il corpo resta rigido come una tavola.", "Shoulder blades down and arms straight: your body stays rigid like a board."]],
      [["Come", "How"], ["Due volte a settimana, tuck 5x10 secondi e rematore in tuck 4x6.", "Twice a week, tuck holds 5x10 seconds and tuck rows 4x6."]],
      [["Errore comune", "Common mistake"], ["Allungare le gambe troppo presto e piegare i fianchi.", "Extending your legs too early and bending at the hips."]],
    ],
    path: ["Le tappe", "The stages"],
    steps: [["Tuck", "Tuck"], ["Advanced tuck", "Advanced tuck"], ["Straddle", "Straddle"], ["Full", "Full"]],
  },
  {
    topic: ["Partire da zero", "Starting from zero"],
    question: ["Non riesco a fare una trazione. Da dove parto?", "I can't do a pull-up. Where do I start?"],
    parts: [
      [["Chiave", "Key"], ["Allena la discesa: in quella fase reggi più carico che in salita.", "Train the way down: you can handle more load there than on the way up."]],
      [["Come", "How"], ["Sali con un salto e scendi in 5 secondi, 4x3. Poi trazioni con l'elastico, 3x6.", "Jump up and lower yourself over 5 seconds, 4x3. Then band pull-ups, 3x6."]],
      [["Errore comune", "Common mistake"], ["Lasciarti cadere nell'ultimo tratto.", "Letting yourself drop at the bottom."]],
    ],
    path: ["Le tappe", "The stages"],
    steps: [["Appeso attivo", "Active hang"], ["Negative", "Negatives"], ["Con elastico", "With a band"], ["Prima trazione", "First pull-up"]],
  },
  {
    topic: ["Dosare il carico", "Getting the volume right"],
    question: ["Oggi ho 40 minuti per la spinta. Quanto faccio?", "I have 40 minutes for push today. How much should I do?"],
    parts: [
      [["Chiave", "Key"], ["Ferma ogni serie quando ti restano due ripetizioni.", "Stop every set with two reps left in the tank."]],
      [["Come", "How"], ["Undici serie in tutto, con 2 minuti di recupero sui dip e 90 secondi sul resto.", "Eleven sets in total, resting 2 minutes on dips and 90 seconds on the rest."]],
      [["Errore comune", "Common mistake"], ["Mettere i piegamenti all'inizio e arrivare stanco ai dip.", "Doing push-ups first and reaching the dips already tired."]],
    ],
    path: ["In quest'ordine", "In this order"],
    steps: [["Riscaldamento", "Warm-up"], ["Dip 4x6", "Dips 4x6"], ["Pseudo planche push-up 4x8", "Pseudo planche push-ups 4x8"], ["Piegamenti 3x12", "Push-ups 3x12"]],
  },
  {
    topic: ["Preparare i polsi", "Preparing your wrists"],
    question: ["Come scaldo i polsi prima della verticale?", "How do I warm up my wrists before handstands?"],
    parts: [
      [["Chiave", "Key"], ["Cinque minuti prima di ogni seduta, aumentando l'appoggio poco per volta.", "Five minutes before every session, adding weight a little at a time."]],
      [["Come", "How"], ["In ginocchio, mani a terra e braccia tese. Due giri dei quattro esercizi.", "Kneeling, hands on the floor and arms straight. Two rounds of the four exercises."]],
      [["Errore comune", "Common mistake"], ["Forzare l'angolo a freddo. Devi sentire tirare, non male.", "Forcing the angle while cold. You should feel a stretch, not pain."]],
    ],
    path: ["In quest'ordine", "In this order"],
    steps: [["Cerchi x10", "Circles x10"], ["Oscillazioni avanti x10", "Forward rocks x10"], ["Palmi su x10", "Palm lifts x10"], ["Dorso a terra 15 s", "Backs of hands 15 s"]],
  },
];

const AiSection = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sendMessage, isLoading } = useChatContext();
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [question, setQuestion] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  // La risposta comincia quando il riquadro e' sotto gli occhi
  useEffect(() => {
    if (!panel.current) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      watcher.disconnect();
    }, { threshold: 0.35 });
    watcher.observe(panel.current);
    return () => watcher.disconnect();
  }, []);

  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    const text = question.trim();
    if (!text || isLoading) return;
    // Stesso contatore della chat: anche questa domanda e' uno dei messaggi senza account
    if (!user) localStorage.setItem("guest_message_count", String(Number(localStorage.getItem("guest_message_count") ?? 0) + 1));
    navigate("/chat");
    sendMessage(text);
  };

  return (
    <section id="ai" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div className="flex flex-col">
            <SectionHeading
              title={t("Un dubbio a metà allenamento? Chiedi a Sthenox", "Stuck mid-workout? Ask Sthenox")}
              description={t(
                "È il coach AI di Maxthenics. Ti dice cosa fare, come farlo, l'errore da evitare e il passo dopo. Risponde a qualsiasi ora, gratis.",
                "It's the Maxthenics AI coach. It tells you what to do, how to do it, the mistake to avoid and the next step. It answers at any hour, for free."
              )}
            />
            <ul className="mt-8 border-t hairline lg:mt-auto" aria-label={t("Esempi di domande", "Example questions")}>
              {EXAMPLES.map(({ topic }, i) => (
                <li key={topic[0]} className="border-b hairline">
                  <button
                    type="button"
                    aria-pressed={active === i}
                    onClick={() => setActive(i)}
                    className={`group flex min-h-14 w-full items-center gap-4 text-left text-lg font-semibold transition-smooth ${active === i ? "text-zinc-900 dark:text-white" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"}`}
                  >
                    <span aria-hidden className={`h-6 w-1 rounded-full transition-smooth ${active === i ? "bg-red-600" : "bg-zinc-300 group-hover:bg-zinc-400 dark:bg-zinc-800 dark:group-hover:bg-zinc-600"}`} />
                    {t(...topic)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div ref={panel} className="card flex flex-col p-5 sm:p-8">
            {/* Tutti gli esempi stanno nella stessa cella: il riquadro ha sempre l'altezza del piu' lungo */}
            <div className="grid flex-1" aria-live="polite">
              {EXAMPLES.map(({ question, parts, path, steps, topic }, i) => {
                const on = seen && active === i;
                const enter = (order: number) => ({ className: on ? "rise-in" : "", style: { animationDelay: `${order}ms` } });
                return (
                  <div key={topic[0]} className={`[grid-area:1/1] ${on ? "" : "invisible"}`}>
                    <div {...enter(0)}>
                      <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-red-600 px-4 py-3 text-base text-white dark:text-white">{t(...question)}</p>
                    </div>
                    <p {...enter(450)} className={`${enter(0).className} mt-6 text-[15px] font-semibold text-zinc-900 dark:text-white`}>
                      Sthenox <span className="font-normal text-zinc-600 dark:text-zinc-400">{t("esempio di risposta", "sample answer")}</span>
                    </p>
                    <dl className="mt-4 space-y-4">
                      {parts.map(([label, text], k) => (
                        <div key={label[0]} {...enter(800 + k * 420)}>
                          <dt className="text-[15px] font-semibold text-zinc-900 dark:text-white">{t(...label)}</dt>
                          <dd className="mt-0.5 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">{t(...text)}</dd>
                        </div>
                      ))}
                    </dl>
                    <div {...enter(2060)}>
                      <p className="mt-6 text-[15px] font-semibold text-zinc-900 dark:text-white">{t(...path)}</p>
                    </div>
                    <ol className="mt-4 grid gap-3 sm:grid-cols-4 sm:gap-0">
                      {steps.map((step, k) => (
                        <li key={step[0]} className={`${enter(0).className} flex items-center gap-3 sm:block`} style={enter(2200 + k * 220).style}>
                          <span aria-hidden className="flex items-center">
                            <span className={`size-3 shrink-0 rounded-full border-2 border-red-600 ${k === 0 ? "bg-red-600" : ""}`} />
                            <span className={`hidden h-0.5 flex-1 sm:block ${k < steps.length - 1 ? "bg-red-600/40" : ""}`} />
                          </span>
                          <span className="block text-[15px] leading-snug text-zinc-600 sm:mt-2.5 sm:pr-3 dark:text-zinc-300">{t(...step)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>

            <form onSubmit={ask} className="mt-8 flex gap-2 border-t hairline pt-6">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={CHAT_LIMITS.MAX_MESSAGE_CHARS}
                aria-label={t("La tua domanda per Sthenox", "Your question for Sthenox")}
                placeholder={t("Scrivi la tua domanda", "Write your question")}
                className="input-field min-h-12 flex-1 text-base"
              />
              <button type="submit" className="btn-primary min-h-12 px-4" disabled={isLoading}>
                <span className="max-sm:sr-only">{t("Chiedi", "Ask")}</span>
                <ArrowUp size={18} aria-hidden />
              </button>
            </form>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t(
                "I primi 5 messaggi senza account. Le risposte sono generate e Sthenox non vede come ti muovi: se qualcosa ti fa male, fermati e senti un professionista.",
                "Your first 5 messages need no account. Answers are generated and Sthenox can't see how you move: if something hurts, stop and see a professional."
              )}
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t hairline pt-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-2xl">{t("Ti serve la scheda intera?", "Need the whole plan?")}</h3>
            <p className="body-copy mt-2 max-w-2xl">
              {t(
                "Dici livello, obiettivo, attrezzatura, giorni e infortuni. L'AI la scrive in meno di un minuto, tu la modifichi e la scarichi in PDF.",
                "Tell it your level, goal, equipment, days and injuries. AI writes it in under a minute, then you edit it and download the PDF."
              )}
            </p>
          </div>
          <Button to="/create" size="lg" variant="secondary" className="shrink-0">
            {t("Genera la tua scheda", "Generate your plan")}
            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default AiSection;
