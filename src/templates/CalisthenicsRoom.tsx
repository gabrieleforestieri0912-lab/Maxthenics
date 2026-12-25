"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Brain, Check, Dumbbell, MessageCircle, Sparkles, Target, Users, Video } from "lucide-react";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import SectionHeading from "../components/SectionHeading";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { roomPlans } from "../data/room";
import { roomAccessUntil } from "../lib/access";

const CalisthenicsRoom: React.FC = () => {
  const { user } = useAuth();
  const { locale, t } = useLanguage();
  const navigate = useNavigate();
  const [buying, setBuying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const until = roomAccessUntil(user);

  const buy = async (planId: string) => {
    if (!user) {
      navigate("/login?redirect=/calisthenics-room");
      return;
    }
    setError(null);
    setBuying(planId);
    try {
      const response = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems: [{ id: planId }] }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.url) {
        window.location.assign(data.url);
        return;
      }
      setError(data?.message || t("Checkout non riuscito. Riprova.", "Checkout failed. Try again."));
    } catch {
      setError(t("Errore di connessione. Riprova.", "Connection error. Try again."));
    }
    setBuying(null);
  };

  const seo = (
    <SEO
      title={t("Calisthenics Room - Coaching 1:1", "Calisthenics Room - 1:1 Coaching")}
      description={t(
        "Coaching di calisthenics con una videochiamata 1:1 a settimana, una di gruppo e un programma scritto per te.",
        "Calisthenics coaching with a weekly 1:1 video call, a weekly group call and a program written for you."
      )}
    />
  );

  if (until) {
    const end = new Date(until).toLocaleDateString(locale === "en" ? "en-GB" : "it-IT", { day: "numeric", month: "long", year: "numeric" });
    const actions = [
      {
        icon: Video,
        title: t("Fissa la videochiamata", "Book your video call"),
        desc: t("Scrivici i tuoi orari: rispondiamo per email con la data della prima chiamata.", "Send us your availability: we'll reply by email with the date of your first call."),
        to: "/feedback",
        cta: t("Scrivici", "Write to us"),
      },
      {
        icon: Dumbbell,
        title: t("Apri i programmi", "Open the programs"),
        desc: t("Con la Room hai aperti tutti i 15 programmi.", "Your Room access opens all 15 programs."),
        to: "/programs",
        cta: t("Vedi i programmi", "See the programs"),
      },
      {
        icon: BookOpen,
        title: t("Leggi la guida", "Read the guide"),
        desc: t("Intensità, volume, recupero e programmazione, da ripassare prima della chiamata.", "Intensity, volume, recovery and programming, to review before the call."),
        to: "/guide",
        cta: t("Apri la guida", "Open the guide"),
      },
    ];
    return (
      <div className="page-shell px-6 lg:px-8">
        {seo}
        <div className="container-max">
          <PageHeader
            eyebrow={t("Area riservata", "Members area")}
            title="Calisthenics Room"
            description={t(`Il tuo accesso è attivo fino al ${end}. Non si rinnova da solo.`, `Your access is active until ${end}. It does not renew automatically.`)}
          />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {actions.map((action) => (
              <div key={action.to} className="card p-7 flex flex-col">
                <action.icon className="text-red-500 mb-4" size={22} aria-hidden />
                <h2 className="text-base font-bold text-zinc-900 dark:text-white">{action.title}</h2>
                <p className="prose-block text-sm mt-2 mb-6">{action.desc}</p>
                <Button to={action.to} variant="secondary" className="mt-auto w-full">{action.cta}</Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const included = [
    { icon: Video, title: t("Videochiamata 1:1 ogni settimana", "Weekly 1:1 video call"), desc: t("Guardiamo insieme la tecnica, i progressi e cosa cambiare.", "We go over technique, progress and what to change.") },
    { icon: Users, title: t("Videochiamata di gruppo ogni settimana", "Weekly group video call"), desc: t("Le chiamate passate restano registrate.", "Past calls stay available as recordings.") },
    { icon: Target, title: t("Programma scritto per te", "A program written for you"), desc: t("Su livello, obiettivo, attrezzatura e tempo che hai.", "Based on your level, goal, equipment and time.") },
    { icon: MessageCircle, title: t("Community riservata", "Private community"), desc: t("Per confrontarti con chi segue lo stesso percorso.", "To compare notes with people on the same path.") },
    { icon: Brain, title: t("Mentalità e abitudini", "Mindset and habits"), desc: t("Corsi su calisthenics e mentalità, con un anno di MIND PROJECT incluso.", "Courses on calisthenics and mindset, with a year of MIND PROJECT included.") },
    { icon: Dumbbell, title: t("Tutti i programmi del sito", "Every program on the site"), desc: t("Aperti finché dura il tuo accesso.", "Open for as long as your access lasts.") },
  ];

  const steps = [
    { title: t("Ci conosciamo", "We get to know you"), desc: t("Livello, obiettivi, infortuni passati, attrezzatura e abitudini.", "Level, goals, past injuries, equipment and habits.") },
    { title: t("Scriviamo il programma", "We write the program"), desc: t("Skill, forza, volume e recupero, settimana per settimana.", "Skills, strength, volume and recovery, week by week.") },
    { title: t("Lo correggiamo insieme", "We adjust it together"), desc: t("Ogni settimana in videochiamata, in base a com'è andata.", "Every week on a video call, based on how it went.") },
  ];

  return (
    <div className="page-shell px-6 lg:px-8">
      {seo}
      <div className="container-max space-y-24">
        <PageHeader
          align="center"
          eyebrow={t("Coaching 1:1", "1:1 Coaching")}
          title={<>Calisthenics <span className="text-red-500">Room</span></>}
          description={t(
            "Un coach che ti segue ogni settimana, con un programma scritto per te e un gruppo con cui confrontarti.",
            "A coach who follows you every week, with a program written for you and a group to share it with."
          )}
        >
          <a href="#offers" className="btn-primary-lg">
            {t("Vedi i prezzi", "See the prices")}
            <ArrowRight size={16} aria-hidden />
          </a>
        </PageHeader>

        <section>
          <SectionHeading align="center" eyebrow={t("Il metodo", "The method")} title={t("Come funziona", "How it works")} />
          <ol className="grid md:grid-cols-3 gap-6 mt-10">
            {steps.map((step, i) => (
              <li key={step.title} className="card p-7">
                <span className="meta-mono text-red-500">{i + 1}</span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white mt-3">{step.title}</h3>
                <p className="prose-block text-sm mt-2">{step.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionHeading align="center" eyebrow={t("Cosa è incluso", "What's included")} title={t("Dentro la Room", "Inside the Room")} />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {included.map((item) => (
              <li key={item.title} className="card p-6">
                <item.icon className="text-red-500 mb-4" size={20} aria-hidden />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{item.title}</h3>
                <p className="prose-block text-sm mt-2">{item.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="offers" className="scroll-mt-28">
          <SectionHeading
            align="center"
            eyebrow={t("Prezzi", "Prices")}
            title={t("Scegli la durata", "Choose how long")}
            description={t("Si paga una volta sola. L'accesso non si rinnova da solo.", "You pay once. Access does not renew automatically.")}
          />
          {error && <p role="alert" className="mt-6 text-center text-sm font-medium text-red-500">{error}</p>}
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {roomPlans.map((plan) => {
              const monthly = Math.round(plan.price / plan.months);
              const label = plan.months === 12 ? t("1 anno", "1 year") : plan.months === 1 ? t("1 mese", "1 month") : t(`${plan.months} mesi`, `${plan.months} months`);
              return (
                <div key={plan.id} className={`card p-8 flex flex-col ${plan.months === 6 ? "border-red-500/50" : ""}`}>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{label}</h3>
                  <p className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mt-4">€{plan.price}</p>
                  <p className="meta-mono mt-2">{plan.months === 1 ? t("Pagamento unico", "One-time payment") : t(`Circa €${monthly} al mese`, `About €${monthly} a month`)}</p>
                  <ul className="space-y-2.5 my-7 text-sm text-zinc-600 dark:text-zinc-400">
                    {[t("Tutto quello che trovi qui sopra", "Everything listed above"), t(`Accesso per ${label}`, `Access for ${label}`)].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check size={15} className="text-red-500 mt-0.5 shrink-0" aria-hidden />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <Button
                    size="lg"
                    variant={plan.months === 6 ? "primary" : "secondary"}
                    onClick={() => buy(plan.id)}
                    loading={buying === plan.id}
                    disabled={buying !== null}
                    className="mt-auto w-full"
                  >
                    {t("Entra nella Room", "Join the Room")}
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="prose-block text-sm text-center mt-8">
            <Sparkles size={14} className="inline-block mr-1.5 -mt-0.5 text-red-500" aria-hidden />
            {t(
              "Dopo il pagamento ti scriviamo per fissare la prima chiamata. Nessuno può garantirti una skill entro una data: dipende da dove parti e da quanto ti alleni.",
              "After payment we write to you to book the first call. Nobody can guarantee a skill by a given date: it depends on where you start and how much you train."
            )}
          </p>
        </section>
      </div>
    </div>
  );
};

export default CalisthenicsRoom;
