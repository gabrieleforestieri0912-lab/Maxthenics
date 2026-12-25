import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Pricing from "../components/Pricing";
import HowItWorks from "../components/HowItWorks";
import SEO from "../components/SEO";
import FAQ from "../components/FAQ";
import Features from "../components/Features";
import ProgramShowcase from "../components/ProgramShowcase";
import SkillScroll from "../components/SkillScroll";
import SthenoxSpotlight from "../components/SthenoxSpotlight";
import SectionHeading from "../components/SectionHeading";
import Button from "../components/Button";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";

/** Un passo della progressione: nome della posa, cosa fare, criterio per avanzare. */
function Stage({ title, text, goal, goalLabel, link }: { title: string; text: string; goal?: string; goalLabel?: string; link?: { to: string; label: string } }) {
  return (
    <>
      <h2 className="page-title">{title}</h2>
      <p className="body-copy mt-4">{text}</p>
      {goal && (
        <p className="mt-6 border-t border-white/15 pt-4 text-base text-white">
          <span className="text-zinc-400">{goalLabel}</span> {goal}
        </p>
      )}
      {link && (
        <Link to={link.to} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-white underline decoration-red-500 decoration-2 underline-offset-8 transition-smooth hover:text-zinc-300">
          {link.label}
          <ArrowRight size={16} aria-hidden />
        </Link>
      )}
    </>
  );
}

const Home: React.FC = () => {
  const { t } = useLanguage();
  const nextStep = t("Avanzi con", "Move up at");

  return (
    <>
      <SEO
        title="Home"
        description={t(
          "Programmi di calisthenics settimana per settimana, generatore di schede con AI e coach in chat. Tre programmi sono gratuiti.",
          "Week-by-week calisthenics programs, an AI plan generator and a chat coach. Three programs are free."
        )}
      />

      <SkillScroll
        track="lever"
        label={t("Dalla sbarra al front lever", "From the bar to the front lever")}
        fallback="/Img/programs/203.jpg"
        steps={[t("Appeso", "Dead hang"), t("Scapole attive", "Active hang"), "Tuck", "Advanced tuck", "Straddle", "Full front lever"]}
        blocks={[
          <React.Fragment key="hero">
            <h1 className="page-title sm:text-5xl lg:text-6xl">
              {t("Dalla prima trazione al front lever", "From your first pull-up to the front lever")}
            </h1>
            <p className="body-copy mt-5 max-w-xl">
              {t(
                "Quindici programmi di calisthenics settimana per settimana, una scheda generata dall'AI e un coach in chat per i dubbi. Inizi gratis.",
                "Fifteen week-by-week calisthenics programs, an AI-generated plan and a chat coach for your questions. You start for free."
              )}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/programs" size="lg">
                {t("Vedi i programmi", "See the programs")}
                <ArrowRight size={16} aria-hidden />
              </Button>
              <Button to="/create" variant="secondary" size="lg">
                {t("Genera la tua scheda", "Generate your plan")}
              </Button>
            </div>
          </React.Fragment>,
          <Stage
            key="active"
            title={t("Prima le scapole", "Shoulder blades first")}
            text={t(
              "Da appeso, braccia tese, porti le spalle lontano dalle orecchie. È la partenza di ogni trazione e di ogni leva.",
              "From a hang, with straight arms, pull your shoulders away from your ears. Every pull-up and every lever starts here."
            )}
            link={{ to: "/program/101", label: t("Inizia dal programma gratuito", "Start with the free program") }}
          />,
          <Stage
            key="tuck"
            title="Tuck"
            text={t(
              "Ginocchia al petto e schiena parallela al suolo. Raccogliere le gambe avvicina il peso alle spalle e accorcia la leva.",
              "Knees to your chest, back parallel to the floor. Tucking your legs brings the weight closer to your shoulders and shortens the lever."
            )}
            goalLabel={nextStep}
            goal={t("3 serie pulite da 12 secondi", "3 clean sets of 12 seconds")}
          />,
          <Stage
            key="advanced"
            title="Advanced tuck"
            text={t(
              "Le cosce si allontanano dal petto e la schiena resta piatta. Conti solo i secondi in cui è davvero orizzontale.",
              "Your thighs move away from your chest and your back stays flat. Count only the seconds when it is truly horizontal."
            )}
            goalLabel={nextStep}
            goal={t("3 serie pulite da 10 secondi", "3 clean sets of 10 seconds")}
            link={{ to: "/program/201", label: t("Il programma che ti porta qui", "The program that gets you here") }}
          />,
          <Stage
            key="straddle"
            title="Straddle"
            text={t(
              "Gambe tese e aperte. Più le chiudi, più la leva si allunga: è così che regoli la difficoltà.",
              "Legs straight and apart. The more you close them, the longer the lever gets: that is how you set the difficulty."
            )}
            goalLabel={nextStep}
            goal={t("3 serie pulite da 6 secondi", "3 clean sets of 6 seconds")}
            link={{ to: "/program/202", label: t("Il programma per lo straddle", "The straddle program") }}
          />,
          <Stage
            key="full"
            title="Full front lever"
            text={t(
              "Corpo teso, gambe unite, braccia dritte. Ci arrivi una variante alla volta, ed è così che è scritto ogni programma.",
              "Body tight, legs together, arms straight. You get there one variation at a time, and that is how every program is written."
            )}
            link={{ to: "/program/203", label: t("Il programma per il full", "The full lever program") }}
          />,
        ]}
      />

      <section id="about" className="section-padding scroll-mt-16">
        <div className="container-max grid gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHeading title={t("Un piano da seguire, non esercizi a caso", "A plan to follow, not random exercises")} />
          <div className="space-y-5 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            <p>
              {t(
                "Scegli un programma già pronto, oppure rispondi a poche domande e l'AI ne scrive uno per te. Usa quello che le dici: età, peso, altezza, esperienza, obiettivi, attrezzatura e infortuni.",
                "Pick a ready-made program, or answer a few questions and the AI writes one for you. It uses what you tell it: age, weight, height, experience, goals, equipment and injuries."
              )}
            </p>
            <p>
              {t(
                "Ogni settimana trovi quattro o cinque sedute con serie, ripetizioni, recuperi, riscaldamento e defaticamento. Ogni esercizio ha una variante più facile e una più difficile, così sai da dove partire.",
                "Each week has four or five sessions with sets, reps, rest, warm-up and cool-down. Every exercise has an easier and a harder variation, so you know where to start."
              )}
            </p>
          </div>
        </div>
      </section>

      <HowItWorks />
      <Features />

      <SkillScroll
        track="press"
        figureSide="left"
        label={t("Il generatore di schede", "The plan generator")}
        fallback="/Img/programs/401.jpg"
        steps={["L-sit", "Tuck planche", "Straddle planche", "Full planche", t("Verticale", "Handstand")]}
        blocks={[
          <React.Fragment key="start">
            <h2 className="page-title">{t("Una scheda scritta sul tuo punto di partenza", "A plan written from where you start")}</h2>
            <p className="body-copy mt-4">
              {t(
                "Dici età, peso, altezza ed esperienza. Se tieni un L-sit la scheda parte da lì, se non lo tieni parte da prima.",
                "Tell it your age, weight, height and experience. If you can hold an L-sit the plan starts there, if you can't it starts earlier."
              )}
            </p>
            <Button to="/create" size="lg" className="mt-8">
              {t("Genera la tua scheda", "Generate your plan")}
              <ArrowRight size={16} aria-hidden />
            </Button>
          </React.Fragment>,
          <Stage
            key="gear"
            title={t("Con l'attrezzatura che hai", "With the equipment you have")}
            text={t(
              "Otto attrezzature tra cui scegliere, dal solo corpo libero agli anelli. Indica quelle che hai davvero e gli esercizi cambiano.",
              "Eight equipment options, from bodyweight only to rings. Pick the ones you really have and the exercises change."
            )}
          />,
          <Stage
            key="style"
            title={t("Sette stili, sei obiettivi", "Seven styles, six goals")}
            text={t(
              "Street, skill, anelli, forza e altri. Lo stile decide il tipo di sedute, l'obiettivo decide volume e recuperi.",
              "Street, skill, rings, power and more. The style sets the kind of sessions, the goal sets volume and rest."
            )}
          />,
          <Stage
            key="ready"
            title={t("Pronta in meno di un minuto", "Ready in under a minute")}
            text={t(
              "La ritrovi nella tua area, la scarichi in PDF e puoi chiedere a Sthenox di spiegarti ogni esercizio.",
              "Find it in your account, download it as a PDF and ask Sthenox to explain any exercise."
            )}
          />,
          <Stage
            key="limits"
            title={t("Un punto di partenza, non un allenatore", "A starting point, not a trainer")}
            text={t(
              "La scheda è generata in automatico. Se qualcosa ti fa male, fermati e senti un professionista.",
              "The plan is generated automatically. If something hurts, stop and see a professional."
            )}
            link={{ to: "/programs", label: t("Preferisci un programma già scritto?", "Prefer a ready-made program?") }}
          />,
        ]}
      />

      <ProgramShowcase />
      <SthenoxSpotlight />

      {PAYMENTS_ENABLED && (
        <section id="coaching" className="section-padding scroll-mt-16 border-t hairline">
          <div className="container-max grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading eyebrow="Calisthenics Room" title={t("Se vuoi una persona che ti segua", "If you want a person to follow you")} />
              <p className="body-copy mt-6 max-w-xl">
                {t(
                  "Il programma viene scritto per te dopo averti conosciuto: livello, obiettivi, infortuni passati, attrezzatura e tempo.",
                  "Your program is written after getting to know you: level, goals, past injuries, equipment and time."
                )}
              </p>
              <Button to="/calisthenics-room" size="lg" variant="secondary" className="mt-8">
                {t("Scopri la Room", "Discover the Room")}
                <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
            <dl>
              {[
                [t("Videochiamata 1:1", "1:1 video call"), t("Ogni settimana, per guardare tecnica e progressi e decidere cosa cambiare.", "Every week, to go over technique and progress and decide what to change.")],
                [t("Chiamata di gruppo", "Group call"), t("Ogni settimana, con chi segue lo stesso percorso. Resta registrata.", "Every week, with people on the same path. It stays recorded.")],
                [t("Programma su misura", "Tailored program"), t("Scritto per te e corretto nel tempo.", "Written for you and adjusted over time.")],
                [t("Community", "Community"), t("Un gruppo riservato agli iscritti.", "A group reserved for members.")],
              ].map(([term, desc]) => (
                <div key={term} className="border-t hairline py-5 first:border-t-0 first:pt-0">
                  <dt className="text-lg font-semibold text-zinc-900 dark:text-white">{term}</dt>
                  <dd className="mt-1 text-base text-zinc-600 dark:text-zinc-400">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {PAYMENTS_ENABLED && <Pricing />}
      <FAQ />
    </>
  );
};

export default Home;
