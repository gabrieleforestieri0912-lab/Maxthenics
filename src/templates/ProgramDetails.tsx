/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import Curriculum from "../components/Curriculum";
import SectionHeading from "../components/SectionHeading";
import ShareButton from "../components/ShareButton";
import Button from "../components/Button";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";
import { getCurriculum } from "../data/curriculum";
import { getProgramByIdList, localizeProgram } from "../data/programs";
import { hasProgramAccess } from "../lib/access";

const FAQ_ITEMS = [
  {
    question: "Quanto dura l'accesso al programma?",
    questionEn: "How long do I keep access to the program?",
    answer:
      "I programmi gratuiti e quelli che compri restano nel tuo account. Con un piano mensile o con la Room li apri tutti finché l'accesso è attivo.",
    answerEn:
      "Free programs and the ones you buy stay in your account. With a monthly plan or the Room you can open all of them while your access is active.",
  },
  {
    question: "Ho bisogno di attrezzatura specifica?",
    questionEn: "Do I need specific equipment?",
    answer:
      "La maggior parte dei nostri programmi richiede attrezzatura base da Calisthenics: sbarra per trazioni, parallele e anelli. Per programmi avanzati potrebbero essere utili bande elastiche o zavorre.",
    answerEn:
      "Most of our programs require basic Calisthenics equipment: pull-up bar, parallettes and rings. For advanced programs, resistance bands or weights can help.",
  },
  {
    question: "E se il programma è troppo difficile per me?",
    questionEn: "What if the program is too hard for me?",
    answer:
      "Ogni programma è strutturato con propedeutiche graduali. Inoltre, forniamo alternative scalabili per ogni esercizio per adattarsi al tuo livello di partenza.",
    answerEn:
      "Every program is structured with gradual progressions. We also provide scalable alternatives for each exercise to match your starting level.",
  },
];

const TARGET_AUDIENCE = [
  {
    it: "Chi è fermo sugli stessi numeri e vuole una progressione chiara",
    en: "Anyone stuck on the same numbers who wants a clear progression",
  },
  {
    it: "Chi si allena a corpo libero e vuole sapere cosa fare in ogni seduta",
    en: "Anyone training with bodyweight who wants to know what to do each session",
  },
  {
    it: "Chi vuole imparare una skill preparando prima tendini e articolazioni",
    en: "Anyone who wants to learn a skill after preparing tendons and joints",
  },
];

const PHASES = [
  {
    title: { it: "Accumulo", en: "Accumulation" },
    body: {
      it: "Più serie, sforzo moderato (2-3 ripetizioni di riserva). Costruisci volume, tecnica e tolleranza di tendini e articolazioni.",
      en: "More sets, moderate effort (2-3 reps in reserve). You build volume, technique and tendon and joint tolerance.",
    },
  },
  {
    title: { it: "Intensificazione", en: "Intensification" },
    body: {
      it: "Meno ripetizioni, varianti più difficili e recuperi più lunghi. Il volume scende mentre sale lo sforzo.",
      en: "Fewer reps, harder variations and longer rest. Volume goes down as effort goes up.",
    },
  },
  {
    title: { it: "Scarico e picco", en: "Deload and peak" },
    body: {
      it: "Ogni blocco si chiude con una settimana leggera per recuperare. Nei programmi più lunghi un picco finale mette alla prova la skill con poche serie, fresche.",
      en: "Each block ends with a light week to recover. In longer programs a final peak tests the skill with a few fresh sets.",
    },
  },
];

const ProgramDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, removeFromCart, cartItems } = useCart();
  const { user, addNotification } = useAuth();
  const navigate = useNavigate();
  const { locale, t } = useLanguage();

  const programId = parseInt(id || "0", 10);

  const rawProgram = getProgramByIdList(programId);
  const program = rawProgram ? localizeProgram(rawProgram, locale) : undefined;
  const curriculum = getCurriculum(programId);

  if (!program) {
    return (
      <div className="page-shell flex flex-col items-center justify-center px-6 text-center">
        <SEO title={t("Programma non trovato", "Program not found")} />
        <p className="eyebrow">404</p>
        <h1 className="page-title mt-3">{t("Programma non trovato", "Program not found")}</h1>
        <Button to="/programs" size="lg" className="mt-8">
          <ArrowLeft className="w-4 h-4" aria-hidden />
          {t("Torna ai programmi", "Back to programs")}
        </Button>
      </div>
    );
  }

  const handleUnlockFree = async () => {
    if (!user) {
      addNotification(t("Accedi per sbloccare il programma gratuitamente!", "Log in to unlock the program for free!"), "error");
      navigate(`/login?redirect=/program/${program.id}`);
      return;
    }

    try {
      const response = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: program.id.toString() }),
      });

      if (response.ok) {
        addNotification(
          t(
            "Programma sbloccato! Ora è nella tua libreria.",
            "Program unlocked! Now in your library."
          ),
          "success"
        );
        navigate(`/program/${program.id}/content`);
      } else {
        addNotification(t("Sblocco non riuscito. Riprova.", "Unlock failed. Try again."), "error");
      }
    } catch (error) {
      console.error("Unlock error:", error);
      addNotification(t("Sblocco non riuscito. Riprova.", "Unlock failed. Try again."), "error");
    }
  };

  const isInCart = cartItems.some((item: any) => item.id === programId.toString());
  const isFree = program.price === 0;
  const owned = hasProgramAccess(user, program);

  return (
    <div className="page-shell px-6 lg:px-8">
      <SEO
        title={`${program.localizedTitle} | ${t("Programma", "Program")}`}
        description={program.localizedDescription}
        keywords={`calisthenics, ${program.localizedTitle}, ${t("allenamento", "training")}, skills, ${program.localizedLevel}`}
        image={program.image}
      />

      <div className="container-max">
        <div className="flex items-center justify-between gap-4 mb-10">
          <Link
            to="/programs"
            className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out font-bold text-sm group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300 ease-out" aria-hidden />
            {t("Tutti i programmi", "All programs")}
          </Link>
          <div className="flex items-center gap-2">
            <ShareButton
              compact
              url={
                typeof window !== "undefined"
                  ? `${window.location.origin}/program/${program.id}`
                  : undefined
              }
              title={program.localizedTitle}
              text={program.localizedDescription}
            />
          </div>
        </div>

        {/* HERO */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <h1 className="page-title">{program.localizedTitle}</h1>

            <p className="body-copy mt-5">{program.localizedDescription}</p>

            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {[
                [t("Durata", "Duration"), program.localizedDuration],
                [t("Livello", "Level"), program.localizedLevel],
                [t("Intensità", "Intensity"), program.localizedIntensity],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="meta-mono">{label}</dt>
                  <dd className="text-lg font-semibold text-zinc-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="pt-6 mt-8 border-t border-zinc-200 dark:border-white/10">
              {isFree ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex flex-col mr-auto">
                    <span className="text-4xl font-semibold tabular-nums text-zinc-900 dark:text-white">
                      {t("Gratuito", "Free")}
                    </span>
                    <span className="meta-mono mt-1.5">
                      {t("Si apre subito", "Opens right away")}
                    </span>
                  </div>
                  <Button size="lg" onClick={handleUnlockFree}>
                    {t("Inizia ora", "Start now")}
                    <ArrowRight className="w-4 h-4" aria-hidden />
                  </Button>
                </div>
              ) : owned ? (
                <Button to={`/program/${program.id}/content`} size="lg">
                  {t("Apri il programma", "Open the program")}
                  <ArrowRight className="w-4 h-4" aria-hidden />
                </Button>
              ) : !PAYMENTS_ENABLED ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex flex-col mr-auto">
                    <span className="text-4xl font-semibold tabular-nums text-zinc-900 dark:text-white">
                      {t("In arrivo", "Coming soon")}
                    </span>
                    <span className="meta-mono mt-1.5">
                      {t("Non ancora acquistabile", "Not on sale yet")}
                    </span>
                  </div>
                  <Button to="/programs" size="lg">
                    {t("Vedi i programmi gratuiti", "See the free programs")}
                    <ArrowRight className="w-4 h-4" aria-hidden />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex flex-col mr-auto">
                    <span className="text-4xl font-semibold tabular-nums text-zinc-900 dark:text-white">
                      €{program.price}
                    </span>
                    <span className="meta-mono mt-1.5">
                      {t("Pagamento unico", "One-time payment")}
                    </span>
                    <Link to="/#pricing" className="mt-2 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900 dark:hover:text-white transition-smooth">
                      {t("Oppure aprili tutti con un piano mensile", "Or open them all with a monthly plan")}
                    </Link>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {isInCart ? (
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={() => {
                          removeFromCart(program.id.toString());
                          addNotification(t("Programma rimosso", "Program removed"), "error");
                        }}
                      >
                        {t("Nel carrello", "In cart")}
                        <Check className="w-4 h-4" aria-hidden />
                      </Button>
                    ) : (
                      <Button
                        size="lg"
                        onClick={() => {
                          addToCart({
                            id: program.id.toString(),
                            title: program.localizedTitle,
                            price: program.price,
                            image: program.image,
                            level: program.localizedLevel,
                          });
                          addNotification(
                            t("Aggiunto al carrello", "Added to cart"),
                            "success"
                          );
                        }}
                      >
                        {t("Aggiungi", "Add")}
                        <ShoppingCart className="w-4 h-4" aria-hidden />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative rounded-2xl overflow-hidden aspect-4/3">
              <Image
                src={program.image}
                alt={program.localizedTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <ul className="mt-16 grid gap-6 sm:grid-cols-3">
          {curriculum.highlights.map((h) => (
            <li key={h.text} className="border-t-2 border-zinc-900 pt-4 text-lg font-semibold leading-snug text-zinc-900 dark:border-zinc-200 dark:text-white">
              {locale === "en" ? h.textEn : h.text}
            </li>
          ))}
        </ul>

        {/* BODY + SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12 mt-20">
          <div className="lg:col-span-2 space-y-16">
            <section>
              <SectionHeading
                title={t("Le fasi", "The phases")}
              />
              <p className="body-copy mt-4 mb-8">
                {t(
                  "Le fasi che incontri nel programma. Quelli più brevi ne usano solo una parte.",
                  "The phases you go through. Shorter programs use only some of them."
                )}
              </p>

              <ol>
                {PHASES.map((phase, i) => (
                  <li key={phase.title.it} className="grid grid-cols-[2.5rem_1fr] border-t hairline py-5">
                    <span className="text-lg font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">{i + 1}</span>
                    <div>
                      <h3 className="text-lg">{t(phase.title.it, phase.title.en)}</h3>
                      <p className="mt-1.5">{t(phase.body.it, phase.body.en)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <SectionHeading
                title={t("Le lezioni", "The lessons")}
              />
              <p className="body-copy mt-4 mb-8">
                {t(
                  "Un percorso a lezioni: teoria, biomeccanica, tecnica, piani di allenamento e consigli pratici.",
                  "A lesson-based path: theory, biomechanics, technique, workout plans and practical tips."
                )}
              </p>
              <Curriculum curriculum={curriculum} preview />
            </section>

            <section>
              <SectionHeading
                title={t("Per chi è pensato", "Who it is for")}
              />
              <ul className="mt-6">
                {TARGET_AUDIENCE.map((item) => (
                  <li key={item.it} className="border-t hairline py-4 text-base text-zinc-600 dark:text-zinc-300">
                    {locale === "en" ? item.en : item.it}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading
                title={t("Domande frequenti", "Frequently asked questions")}
              />
              <div className="mt-6">
                {FAQ_ITEMS.map((faq) => (
                  <div key={faq.question} className="border-t hairline py-5">
                    <h3 className="text-lg">{locale === "en" ? faq.questionEn : faq.question}</h3>
                    <p className="mt-1.5">{locale === "en" ? faq.answerEn : faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="lg:col-span-1">
            <div className="card p-7 lg:sticky lg:top-28">
              <h3 className="text-lg">
                {t("Cosa è incluso", "What's included")}
              </h3>

              <ul className="mt-6 space-y-4">
                {program.localizedFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check size={16} className="mt-1 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden />
                    <span className="text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>

              <hr className="border-zinc-200 dark:border-white/10 my-7" />

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-zinc-500 shrink-0" aria-hidden />
                <div>
                  <h4 className="text-[15px] font-semibold text-zinc-900 dark:text-white">
                    {t("Allenati in sicurezza", "Train safely")}
                  </h4>
                  <p className="mt-1 text-sm">
                    {t(
                      "Se senti dolore, fermati. In caso di infortuni o patologie, chiedi prima a un medico.",
                      "If you feel pain, stop. If you have injuries or medical conditions, ask a doctor first."
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-zinc-200 dark:border-white/10 flex flex-col gap-2">
                {isFree ? (
                  <Button size="md" onClick={handleUnlockFree} className="w-full">
                    {t("Inizia ora", "Start now")}
                    <ArrowRight className="w-4 h-4" aria-hidden />
                  </Button>
                ) : owned ? null : !PAYMENTS_ENABLED ? (
                  <Button size="md" to="/create" className="w-full">
                    {t("Genera una scheda gratis", "Generate a free plan")}
                    <ArrowRight className="w-4 h-4" aria-hidden />
                  </Button>
                ) : (
                  <Button
                    size="md"
                    onClick={() =>
                      isInCart
                        ? removeFromCart(program.id.toString())
                        : addToCart({
                            id: program.id.toString(),
                            title: program.localizedTitle,
                            price: program.price,
                            image: program.image,
                            level: program.localizedLevel,
                          })
                    }
                    className="w-full"
                  >
                    {isInCart ? (
                      <>
                        {t("Nel carrello", "In cart")}
                        <Check className="w-4 h-4" aria-hidden />
                      </>
                    ) : (
                      <>
                        {t("Aggiungi", "Add")}
                        <ShoppingCart className="w-4 h-4" aria-hidden />
                      </>
                    )}
                  </Button>
                )}
                {(isFree || owned) && (
                  <Button
                    to={`/program/${program.id}/content`}
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden />
                    {t("Vedi il programma", "View the program")}
                  </Button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ProgramDetails;