import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Pricing from "../components/Pricing";
import HowItWorks from "../components/HowItWorks";
import SEO from "../components/SEO";
import FAQ from "../components/FAQ";
import Features from "../components/Features";
import ProgramShowcase from "../components/ProgramShowcase";
import RigScroll from "../components/RigScroll";
import SkillDrum from "../components/SkillDrum";
import ChalkText from "../components/ChalkText";
import SthenoxSpotlight from "../components/SthenoxSpotlight";
import SectionHeading from "../components/SectionHeading";
import Button from "../components/Button";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";

/** Un attrezzo della struttura: cosa ci alleni e i programmi che lo usano. */
function Station({ title, text, links }: { title: React.ReactNode; text: string; links: { to: string; label: string }[] }) {
  return (
    <>
      <h2 className="page-title">{title}</h2>
      <p className="body-copy mt-4 max-w-lg text-zinc-300">{text}</p>
      <ul className="mt-6 max-w-lg border-b border-white/15">
        {links.map(({ to, label }) => (
          <li key={to} className="border-t border-white/15">
            <Link to={to} className="group flex min-h-12 items-center justify-between gap-4 font-semibold text-white transition-smooth hover:text-zinc-300">
              {label}
              <ArrowRight size={16} aria-hidden className="shrink-0 text-red-500 transition-smooth group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

const Home: React.FC = () => {
  const { t } = useLanguage();

  return (
    <>
      <SEO
        title="Home"
        description={t(
          "Programmi di calisthenics settimana per settimana, generatore di schede con AI e coach in chat. Tre programmi sono gratuiti.",
          "Week-by-week calisthenics programs, an AI plan generator and a chat coach. Three programs are free."
        )}
      />

      <RigScroll
        label={t("Gli attrezzi e cosa ci alleni", "The equipment and what you train on it")}
        steps={[t("Struttura", "Rig"), t("Sbarra", "Bar"), t("Leve", "Levers"), t("Anelli", "Rings"), t("Parallele", "Parallettes"), t("Panca", "Bench"), t("Zavorra", "Weight")]}
        blocks={[
          <React.Fragment key="hero">
            <h1 className="page-title sm:text-5xl lg:text-6xl">
              {t("Dalla prima trazione al", "From your first pull\u2011up to the")} <ChalkText>front lever</ChalkText>
            </h1>
            <p className="body-copy mt-5 max-w-xl text-zinc-300">
              {t(
                "Sedici programmi di calisthenics settimana per settimana, una scheda generata dall'AI e un coach in chat per i dubbi. Inizi gratis.",
                "Sixteen week-by-week calisthenics programs, an AI-generated plan and a chat coach for your questions. You start for free."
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
          <Station
            key="bar"
            title={t("Trazioni e muscle-up", "Pull-ups and muscle-ups")}
            text={t(
              "Da appeso porti le spalle lontano dalle orecchie: ogni trazione comincia così. Poi arrivi con il mento sopra la sbarra, e un giorno con tutto il busto.",
              "From a hang, pull your shoulders away from your ears: every pull-up starts here. Then your chin clears the bar, and one day your whole chest does."
            )}
            links={[
              { to: "/program/103", label: t("Trazioni, piegamenti e dip, gratis", "Pull-ups, push-ups and dips, free") },
              { to: "/program/202", label: t("Prime ripetizioni di muscle-up", "First muscle-up reps") },
            ]}
          />,
          <Station
            key="levers"
            title={t("Front lever e back lever", "Front lever and back lever")}
            text={t(
              "Più allontani le gambe dalle spalle, più la leva si allunga. Tuck, advanced tuck, straddle, full: passi alla successiva quando tieni bene quella che hai.",
              "The further your legs move from your shoulders, the longer the lever. Tuck, advanced tuck, straddle, full: you move on when you hold the current one well."
            )}
            links={[
              { to: "/program/201", label: t("Fino all'advanced tuck", "Up to the advanced tuck") },
              { to: "/program/203", label: "Full front lever" },
              { to: "/program/402", label: "Back lever" },
            ]}
          />,
          <Station
            key="rings"
            title={<>{t("Dagli anelli fermi all'", "From still rings to the ")}<ChalkText>iron cross</ChalkText></>}
            text={t(
              "Gli anelli si muovono e sei tu a tenerli fermi. Si comincia dal support a braccia tese, poi L-sit, dip, muscle-up e le prime croci con l'elastico.",
              "The rings move and it's your job to keep them still. You start with a straight-arm support, then L-sit, dips, muscle-ups and your first band-assisted crosses."
            )}
            links={[{ to: "/program/407", label: t("Il corso completo sugli anelli", "The full rings course") }]}
          />,
          <Station
            key="parallettes"
            title={<>{t("L-sit, planche e", "L-sit, planche and")} <ChalkText>handstand</ChalkText></>}
            text={t(
              "Braccia tese e spalle che spingono. Cambia solo dove porti il corpo: davanti, in orizzontale, sopra la testa.",
              "Straight arms and shoulders that push. All that changes is where you take your body: in front, horizontal, overhead."
            )}
            links={[
              { to: "/program/401", label: t("Dal muro alla verticale libera", "From the wall to a free handstand") },
              { to: "/program/301", label: t("Polsi, planche lean e tuck", "Wrists, planche lean and tuck") },
            ]}
          />,
          <Station
            key="bench"
            title={<ChalkText>Dragon flag</ChalkText>}
            text={t(
              "Il corpo resta teso e appoggi solo la parte alta della schiena. Le mani tengono la panca dietro la testa.",
              "Your body stays tight and only your upper back touches the bench. Your hands hold on behind your head."
            )}
            links={[
              { to: "/program/404", label: t("Dalla tuck alla dragon flag completa", "From tuck to the full dragon flag") },
              { to: "/program/102", label: t("Le basi del core, gratis", "Core foundations, free") },
            ]}
          />,
          <Station
            key="weight"
            title={t("Forza e ipertrofia", "Strength and hypertrophy")}
            text={t(
              "Il carico sale un po' alla volta: più ripetizioni, una variante più dura o un disco in più.",
              "The load goes up a little at a time: more reps, a harder variation or one more plate."
            )}
            links={[
              { to: "/program/406", label: t("Cinque sedute a settimana per la massa", "Five sessions a week for size") },
              { to: "/program/203", label: t("Trazioni zavorrate e in leva", "Weighted and lever pull-ups") },
            ]}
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

      <section className="section-padding border-t hairline">
        <div className="container-max grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading title={t("Una scheda scritta sul tuo punto di partenza", "A plan written from where you start")} />
            <p className="body-copy mt-6 max-w-xl">
              {t(
                "Dici età, peso, altezza ed esperienza. Se tieni un L-sit la scheda parte da lì, se non lo tieni parte da prima.",
                "Tell it your age, weight, height and experience. If you can hold an L-sit the plan starts there, if you can't it starts earlier."
              )}
            </p>
            <Button to="/create" size="lg" className="mt-8">
              {t("Genera la tua scheda", "Generate your plan")}
              <ArrowRight size={16} aria-hidden />
            </Button>
          </div>
          <dl>
            {[
              [t("Con l'attrezzatura che hai", "With the equipment you have"), t("Otto attrezzature tra cui scegliere, dal solo corpo libero agli anelli.", "Eight equipment options, from bodyweight only to rings.")],
              [t("Sette stili, sei obiettivi", "Seven styles, six goals"), t("Lo stile decide il tipo di sedute, l'obiettivo decide volume e recuperi.", "The style sets the kind of sessions, the goal sets volume and rest.")],
              [t("Pronta in meno di un minuto", "Ready in under a minute"), t("La ritrovi nella tua area, la scarichi in PDF e puoi chiedere a Sthenox di spiegarti ogni esercizio.", "Find it in your account, download it as a PDF and ask Sthenox to explain any exercise.")],
              [t("Un punto di partenza, non un allenatore", "A starting point, not a trainer"), t("La scheda è generata in automatico. Se qualcosa ti fa male, fermati e senti un professionista.", "The plan is generated automatically. If something hurts, stop and see a professional.")],
            ].map(([term, desc]) => (
              <div key={term} className="border-t hairline py-5 first:border-t-0 first:pt-0">
                <dt className="text-lg font-semibold text-zinc-900 dark:text-white">{term}</dt>
                <dd className="mt-1 text-base text-zinc-600 dark:text-zinc-400">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SkillDrum />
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
