import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Dumbbell, History, Languages, Loader2, Palette, ShieldCheck, SlidersHorizontal, Undo2 } from "lucide-react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import LanguageToggle from "../components/LanguageToggle";
import ThemeToggle from "../components/ThemeToggle";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import AgentCloudCard from "../components/AgentCloudCard";
import PlanCard from "../components/PlanCard";
import { programData } from "../data/programs";
import { hasActivePlan, hasProgramAccess, roomAccessUntil } from "../lib/access";
import { isOnboarded } from "../lib/onboarding";
import { safeJsonParse } from "../lib/safeJson";
import type { SavedProgram } from "@/types/program";

/* Programmi AI: server (cookie di sessione) + copie locali non ancora sincronizzate */
function useSavedPrograms(enabled: boolean) {
  const [programs, setPrograms] = useState<SavedProgram[] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const local: SavedProgram[] = safeJsonParse(localStorage.getItem("maxthenicsPrograms"), []);
    fetch("/api/programs/user", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : []))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((serverPrograms: any[]) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const server: SavedProgram[] = serverPrograms.map((p: any) => ({
          ...p,
          id: p._id || p.id,
          title: p.title || "Programma",
          level: p.level || "Intermediate",
          exercises: p.exercises || [],
          daysPerWeek: p.daysPerWeek || 3,
        }));
        const serverIds = new Set(server.map((s) => s.id));
        setPrograms([...server, ...local.filter((l) => !serverIds.has(l.id))]);
      })
      .catch(() => setPrograms(local));
  }, [enabled]);

  return programs;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, loading } = useAuth();
  const programs = useSavedPrograms(!!user);

  useEffect(() => {
    if (!loading && !user) navigate('/login?redirect=/dashboard', { replace: true });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="page-shell flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-red-500 animate-spin" aria-label={t("Caricamento", "Loading")} />
      </div>
    );
  }

  const tiers = { free: 'Free', base: 'Base', pro: 'Pro', elite: 'Elite' };
  const activePlan = hasActivePlan(user);
  const roomUntil = roomAccessUntil(user);
  const tier = activePlan ? tiers[user.subscriptionTier as keyof typeof tiers] : tiers.free;
  const needsOnboarding = !isOnboarded(user.email);
  const shown = programs?.slice(0, 3) ?? [];

  const stats = [
    { label: t("Programmi sbloccati", "Unlocked programs"), value: Object.values(programData).flat().filter((p) => hasProgramAccess(user, p)).length },
    { label: t("Programmi AI", "AI programs"), value: programs?.length ?? "–" },
    { label: t("Piano", "Plan"), value: tier },
  ];

  return (
    <div className="page-shell px-6 lg:px-8">
      <SEO title={t("Dashboard", "Dashboard")} />

      <div className="container-max space-y-10">
        <header>
          <h1 className="page-title">
            {user.name ? t(`Allenamento di ${user.name.split(" ")[0]}`, `${user.name.split(" ")[0]}'s training`) : "Dashboard"}
          </h1>
        </header>

        {needsOnboarding && (
          <div className="card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <p className="text-base font-bold text-zinc-900 dark:text-white">{t("Imposta il tuo profilo di allenamento", "Set up your training profile")}</p>
              <p className="text-sm text-zinc-500 mt-1">
                {t("Quattro domande: obiettivo, livello, attrezzatura, giorni. Servono al generatore AI e al coach.", "Four questions: goal, level, equipment, days. The AI generator and coach use them.")}
              </p>
            </div>
            <Button to="/welcome">{t("Inizia", "Start")}</Button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <dl className="grid grid-cols-3 gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end border-t-2 border-zinc-900 pt-3 dark:border-zinc-200">
                  <dt className="mt-1 text-[15px]">{stat.label}</dt>
                  <dd className="text-3xl font-semibold tabular-nums text-zinc-900 dark:text-white">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <section className="card p-6 md:p-8">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">{t("I miei programmi", "My programs")}</h2>
                <Link to="/my-workouts" className="inline-flex items-center gap-1 text-sm font-bold text-zinc-900 underline underline-offset-4 dark:text-white">
                  {t("Vedi tutti", "See all")}
                  <ChevronRight size={14} aria-hidden />
                </Link>
              </div>

              {programs === null ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-5 h-5 text-red-500 animate-spin" aria-label={t("Caricamento", "Loading")} />
                </div>
              ) : programs.length === 0 ? (
                <EmptyState
                  icon={Dumbbell}
                  compact
                  title={t("Nessun programma AI", "No AI programs yet")}
                  description={t("Generane uno a partire dal tuo livello e obiettivo.", "Generate one from your level and goal.")}
                >
                  <Button to="/create" className="w-full">{t("Crea il primo programma", "Create your first program")}</Button>
                </EmptyState>
              ) : (
                <ul>
                  {shown.map((p, i) => (
                    <li key={p.id + i}>
                      <Link
                        to="/my-workouts"
                        className="group flex items-center gap-4 border-t hairline py-4"
                      >
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-bold text-zinc-900 dark:text-white truncate">{p.title}</span>
                          <span className="block text-xs text-zinc-500 mt-0.5">
                            {p.level}, {p.daysPerWeek} {t("giorni/sett", "days/wk")}, {p.exercises?.length || 0} {t("esercizi", "exercises")}
                          </span>
                        </span>
                        <ChevronRight size={16} className="text-zinc-400 group-hover:text-red-500 transition-smooth" aria-hidden />
                      </Link>
                    </li>
                  ))}
                  {programs.length > 3 && (
                    <li className="text-center pt-1">
                      <Link to="/my-workouts" className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-smooth">
                        +{programs.length - 3} {t("altri programmi", "more programs")}
                      </Link>
                    </li>
                  )}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <div className="card p-6">
              <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Sthenox</h2>
              <p className="body-copy text-sm mt-2 mb-6">
                {t("Il coach AI: tecnica, progressioni, dubbi sul programma.", "The AI coach: technique, progressions, program questions.")}
              </p>
              <Button to="/chat" variant="secondary" className="w-full">
                {t("Parla con Sthenox", "Talk to Sthenox")}
              </Button>
            </div>

            <PlanCard name={tier} active={activePlan} />

            <AgentCloudCard />

            <nav className="card p-6" aria-label={t("Account", "Account")}>
              <h2 className="mb-3 text-lg">{t("Account", "Account")}</h2>
              <ul className="space-y-1">
                {[
                  { label: t("Preferenze di allenamento", "Training preferences"), icon: SlidersHorizontal, path: "/welcome?next=/dashboard" },
                  { label: t("I tuoi acquisti", "Your purchases"), icon: History, path: "/purchase-history" },
                  { label: t("Recedere dal contratto", "Withdraw from contract"), icon: Undo2, path: "/recesso" },
                  ...(roomUntil ? [{ label: "Calisthenics Room", icon: ShieldCheck, path: "/calisthenics-room" }] : []),
                ].map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-900/5 dark:hover:bg-white/5 transition-smooth group">
                      <span className="flex items-center gap-3">
                        <item.icon size={16} className="text-zinc-500 group-hover:text-red-500 transition-smooth" aria-hidden />
                        <span className="text-sm font-bold text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-smooth">
                          {item.label}
                        </span>
                      </span>
                      <ChevronRight size={14} className="text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-900 dark:group-hover:text-white transition-smooth" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
              {[
                { label: t("Lingua", "Language"), icon: Languages, control: <LanguageToggle compact /> },
                { label: t("Tema", "Theme"), icon: Palette, control: <ThemeToggle compact /> },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 p-3 mt-1 rounded-lg border hairline">
                  <span className="flex items-center gap-3">
                    <row.icon size={16} className="text-zinc-500" aria-hidden />
                    <span className="text-sm font-bold text-zinc-600 dark:text-zinc-300">{row.label}</span>
                  </span>
                  {row.control}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
