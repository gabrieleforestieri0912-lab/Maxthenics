import React from "react";
import { motion } from "framer-motion";
import Pricing from "../components/Pricing";
import HowItWorks from "../components/HowItWorks";
import SEO from "../components/SEO";
import FAQ from "../components/FAQ";
import Features from "../components/Features";
import ProgramShowcase from "../components/ProgramShowcase";
import SthenoxSpotlight from "../components/SthenoxSpotlight";
import Button from "../components/Button";
import {
  Zap,
  Crown,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";

const Home: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="overflow-hidden relative bg-zinc-100 dark:bg-black">
      <SEO
        title="Home"
        description={t(
          "Programmi di calisthenics gratuiti, generatore di schede con AI e coach in chat. In beta gratuita.",
          "Free calisthenics programs, an AI plan generator and a chat coach. In free beta."
        )}
      />

      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
          className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[120px]"
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 0.5 }}
          className="absolute bottom-[10%] right-[-10%] w-[700px] h-[700px] bg-orange-600/5 rounded-full blur-[120px]"
        />
      </div>

      {/* Restructured Vertical High-Tech Hero Section (No Images) */}
      <section className="relative flex flex-col items-center justify-center px-6 pt-32 pb-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-white/10 text-left md:text-center">
        <div className="container-max relative max-w-6xl mx-auto flex flex-col items-start md:items-center">

          {/* Top Pill / Badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 text-xs font-mono uppercase tracking-wider mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-600" /> {t("Beta gratuita", "Free beta")}
          </motion.div>

          {/* Main H1 Title (Max 2 Lines, Balanced Size) */}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] text-zinc-900 dark:text-white mb-6 max-w-4xl"
          >
            {t("Diventa forte a corpo libero, con un metodo chiaro.", "Get strong with bodyweight, with a clear method.")}
          </motion.h1>

          {/* Subtitle Copy */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed mb-10"
          >
            {t(
              "Tre programmi base pronti, una scheda generata dall'AI su livello, attrezzatura e tempo, e un coach in chat per i dubbi. Tutto gratis durante la beta.",
              "Three ready-made foundation programs, an AI plan built on your level, equipment and time, and a chat coach for your questions. All free during the beta."
            )}
          </motion.p>

          {/* Action Buttons (Centered Row) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start md:justify-center gap-3 w-full sm:w-auto mb-12"
          >
            <Button to="/programs" size="lg">
              {t("Vedi i programmi", "See the programs")}
              <ArrowRight size={17} aria-hidden />
            </Button>

            <Button to="/create" variant="secondary" size="lg">
              {t("Genera la tua scheda", "Generate your plan")}
              <Zap size={17} className="text-zinc-500 dark:text-zinc-400" aria-hidden />
            </Button>
          </motion.div>

          {/* Stats Grid - Matching Calisthenics Room Section Style */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full max-w-4xl"
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-300 dark:bg-white/10 rounded-lg overflow-hidden border border-zinc-200 dark:border-white/10 max-w-4xl mx-auto text-left">
              {[
                { label: t("3 programmi gratuiti", "3 free programs"), sub: t("Attivazione, core e movimenti base.", "Activation, core and basic movements.") },
                { label: t("Scheda AI", "AI plan"), sub: t("Su livello, attrezzatura e giorni.", "From your level, equipment and days.") },
                { label: t("7 stili", "7 styles"), sub: t("Street, Skill, Rings, Power e altri.", "Street, Skill, Rings, Power and more.") },
                { label: "Sthenox", sub: t("Coach AI per tecnica e progressioni.", "AI coach for technique and progressions.") },
              ].map((item, i) => (
                <div key={i} className="p-5 bg-zinc-50 dark:bg-zinc-950 text-left">
                  <p className="text-[15px] font-bold text-zinc-900 dark:text-white mb-1">{item.label}</p>
                  <p className="text-[13px] text-zinc-500 leading-snug">{item.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </section>

      {/* About Section - Full Text */}
      <section
        id="about"
        className="section-padding scroll-mt-24"
      >
        <div className="container-max max-w-4xl mx-auto text-center">
          <div className="eyebrow-pill mb-8">
            <Zap size={12} fill="currentColor" /> {t("Filosofia", "Philosophy")}
          </div>
          <h2 className="page-title mb-10 text-4xl md:text-5xl">
            {t("Oltre il semplice", "Beyond mere")} <span className="text-red-500">{t("allenamento", "training")}</span>
          </h2>
          <div className="space-y-6 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-left md:text-center max-w-3xl mx-auto">
            <p>
              {t(
                "Maxthenics ti aiuta ad allenarti a corpo libero con un piano, invece che a caso. Scegli un programma già pronto oppure rispondi a poche domande e l'AI ne scrive uno per te.",
                "Maxthenics helps you train with your bodyweight following a plan instead of guessing. Pick a ready-made program, or answer a few questions and the AI writes one for you."
              )}
            </p>
            <p>
              {t(
                "Il generatore usa quello che gli dici: età, peso, altezza, esperienza, obiettivi, attrezzatura e infortuni. Più sei preciso, più la scheda ti somiglia.",
                "The generator uses what you tell it: age, weight, height, experience, goals, equipment and injuries. The more precise you are, the better the plan fits you."
              )}
            </p>
            <p>
              {t(
                "Siamo in beta: alcune parti mancano ancora e il tuo parere serve a decidere cosa costruire dopo.",
                "We're in beta: some parts are still missing, and your feedback helps decide what we build next."
              )}
            </p>
          </div>
          <div className="mt-12">
            <p className="meta-mono mb-6">{t("Cosa ottieni", "What you get")}</p>
            <div className="grid sm:grid-cols-3 gap-4 text-left">
              {[
                { title: t("Progressioni passo dopo passo", "Step-by-step progressions"), desc: t("Ogni esercizio indica la variante più facile e quella più difficile, così sai da dove partire.", "Every exercise lists an easier and a harder variation, so you know where to start.") },
                { title: t("Piani settimana per settimana", "Week-by-week plans"), desc: t("Quattro sedute a settimana con serie, ripetizioni, recuperi, riscaldamento e defaticamento.", "Four sessions a week with sets, reps, rest, warm-up and cool-down.") },
                { title: t("Coach AI in chat", "AI coach in chat"), desc: t("Sthenox risponde ai dubbi su tecnica, varianti, volume e mobilità.", "Sthenox answers questions about technique, variations, volume and mobility.") },
              ].map((item) => (
                <div key={item.title} className="group card card-hover relative overflow-hidden p-6">
                  <div className="card-lift" aria-hidden />
                  <div className="relative">
                    <p className="text-base font-bold text-zinc-900 dark:text-white mb-2">{item.title}</p>
                    <p className="prose-block text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Features Section */}
      <Features />

      {/* Personalized Program Section - Full Text */}
      <section className="section-padding relative">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-2xl p-8 md:p-12 lg:p-16 border border-zinc-200 dark:border-white/10 overflow-hidden bg-white dark:bg-zinc-900/40"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(220,38,38,0.15)_0%,transparent_60%)] pointer-events-none" />
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="relative z-10 max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="eyebrow-pill mb-8"
              >
                <Zap size={12} fill="currentColor" /> {t("Generatore AI", "AI Generator")}
              </motion.div>

              <h2 className="page-title mb-8 text-4xl md:text-5xl">
                {t("Programma", "Personalized")} <span className="text-red-500">{t("personalizzato", "program")}</span>
              </h2>

              <div className="space-y-6 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-left md:text-center max-w-3xl mx-auto mb-12">
                <p>
                  {t(
                    "Inserisci età, peso, altezza, esperienza e obiettivi. Scegli tra sette stili di allenamento e indica l'attrezzatura che hai davvero.",
                    "Enter your age, weight, height, experience and goals. Choose from seven training styles and list the equipment you actually have."
                  )}
                </p>
                <p>
                  {t(
                    "L'AI scrive la scheda in pochi secondi. La ritrovi nella tua area, puoi scaricarla in PDF e chiedere a Sthenox di spiegarti ogni esercizio.",
                    "The AI writes the plan in seconds. You'll find it in your account, can download it as a PDF and ask Sthenox to explain any exercise."
                  )}
                </p>
                <p>
                  {t(
                    "È un punto di partenza generato in automatico, non il lavoro di un allenatore: se qualcosa ti fa male, fermati e senti un professionista.",
                    "It's an automatically generated starting point, not a trainer's work: if something hurts, stop and see a professional."
                  )}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-300 dark:bg-white/10 rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 mb-12 max-w-3xl mx-auto">
                {[
                  { val: "6", label: t("Obiettivi", "Goals") },
                  { val: "7", label: t("Stili di training", "Training styles") },
                  { val: "8", label: t("Attrezzature supportate", "Supported equipment") },
                  { val: "24/7", label: t("Coach AI in chat", "AI coach in chat") },
                ].map((item) => (
                  <div key={item.label} className="p-5 bg-zinc-50 dark:bg-zinc-950">
                    <p className="text-2xl font-bold text-red-500">{item.val}</p>
                    <p className="meta-mono mt-1">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button to="/create" size="lg">
                  {t("Genera il tuo protocollo", "Generate your protocol")}
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform duration-300 ease-out"
                    aria-hidden
                  />
                </Button>
                <Button to="/programs" variant="secondary" size="lg">
                  {t("Vedi programmi esempio", "See example programs")}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* General Programs Showcase */}
      <ProgramShowcase />

      {/* Sthenox AI Coach */}
      <SthenoxSpotlight />

      {/* Calisthenics Room Section - Full Text */}
      {PAYMENTS_ENABLED && (
      <section id="coaching" className="section-padding relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="container-max">
          <div className="card relative overflow-hidden p-8 md:p-12 lg:p-16">
            <div className="absolute inset-0 opacity-[0.03] bg-grid pointer-events-none" />

            <div className="relative z-10 max-w-4xl mx-auto text-center">
              <div className="eyebrow-pill mb-8">
                <Crown size={12} /> {t("Servizio di Coaching Élite", "Elite Coaching Service")}
              </div>
              <h2 className="page-title mb-8 text-4xl md:text-5xl">
                Calisthenics <span className="text-red-500">Room</span>
              </h2>

              <div className="space-y-6 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-left md:text-center max-w-3xl mx-auto mb-12">
                <p>
                  {t(
                    "La Calisthenics Room è il nostro servizio di coaching 1:1 premium. Non un corso registrato né una serie di video generici: è un percorso individuale dove ogni seduta viene progettata, monitorata e corretta in tempo reale da un coach dedicato. Il programma non esiste fino a quando non iniziamo a lavorare insieme.",
                    "The Calisthenics Room is our premium 1:1 coaching service. Not a recorded course or a set of generic videos: an individual path where every session is designed, monitored and corrected in real time by a dedicated coach. The program doesn't exist until we start working together."
                  )}
                </p>
                <p>
                  {t(
                    "Il processo inizia con un'analisi approfondita: video-analisi della tua tecnica attuale, valutazione dei punti di forza e delle debolezze, identificazione degli squilibri muscolari e definizione degli obiettivi a breve, medio e lungo termine. Da qui costruiamo un protocollo che evolve di settimana in settimana, mai uguale a sé stesso, sempre calibrato sul tuo recupero e sui tuoi progressi reali.",
                    "The process starts with an in-depth analysis: video analysis of your current technique, assessment of strengths and weaknesses, identification of muscle imbalances and definition of short, medium and long-term goals. From there we build a protocol that evolves week by week, never the same, always calibrated on your recovery and real progress."
                  )}
                </p>
                <p>
                  {t(
                    "Ogni sessione prevede correzioni in diretta via video, varianti istantanee quando un esercizio non risponde come previsto e un piano di lavoro che integra tecnica, condizionamento e mobilità. Il coach è disponibile su WhatsApp per dubbi, dubbi dell'ultimo minuto e aggiustamenti fuori orario. L'accesso è su richiesta perché ogni atleta merita attenzione totale, niente schede preconfezionate.",
                    "Each session includes live video corrections, instant variations when an exercise doesn't respond as expected, and a work plan that integrates technique, conditioning and mobility. The coach is available on WhatsApp for questions, last-minute doubts and off-hours adjustments. Access is by request because every athlete deserves total attention, no pre-made plans."
                  )}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 max-w-3xl mx-auto text-left">
                {[
                  { label: t("Live Coaching", "Live Coaching"), sub: t("Ogni sessione è in diretta con video-analisi frame-by-frame della tua tecnica. Correggiamo l'esecuzione in tempo reale, non a posteriori.", "Every session is live with frame-by-frame video analysis of your technique. We correct execution in real time, not afterwards.") },
                  { label: t("Supporto H24", "24/7 Support"), sub: t("Accesso diretto via WhatsApp per qualsiasi necessità: variazioni dell'ultimo minuto, dubbi sul recupero, ripensamenti sul programma.", "Direct WhatsApp access for any need: last-minute variations, recovery questions, program rethinks.") },
                  { label: t("Protocolli Live", "Live Protocols"), sub: t("Il piano si modifica seduta dopo seduta in base alla tua risposta. Se un esercizio non funziona, lo sostituiamo subito.", "The plan changes session by session based on your response. If an exercise doesn't work, we replace it immediately.") },
                  { label: t("Attenzione esclusiva", "Exclusive attention"), sub: t("Ogni coaching riceve attenzione dedicata e continuità nel tempo.", "Every coaching receives dedicated attention and continuity over time.") },
                ].map((item) => (
                  <div key={item.label} className="group card card-hover relative overflow-hidden p-5">
                    <div className="card-lift" aria-hidden />
                    <div className="relative">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white mb-1.5">{item.label}</p>
                      <p className="text-xs text-zinc-500 leading-relaxed">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button to="/calisthenics-room" size="lg">
                {t("Richiedi accesso", "Request access")}
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform duration-300 ease-out"
                  aria-hidden
                />
              </Button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Pricing Section */}
      {PAYMENTS_ENABLED && <Pricing />}

      {/* FAQ Section */}
      <FAQ />

    </div>
  );
};

export default Home;
