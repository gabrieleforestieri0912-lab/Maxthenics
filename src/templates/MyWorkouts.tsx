/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Dumbbell, AlertCircle, Bot, Download, FileText, FileJson, Printer, Pencil, Trash2, Plus, Search, XCircle } from "lucide-react";
import { exportToTxt, downloadTxt, downloadJson, downloadPdf, downloadCsv, downloadWeeksTxt, downloadWeeksCsv, downloadWeeksPdf, downloadWeeksJson } from "../lib/exportProgram";
import type { ProgramForExport } from "../lib/exportProgram";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { safeJsonParse } from "../lib/safeJson";
import AgentHandoffDialog from "../components/AgentHandoffDialog";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import SEO from "../components/SEO";
import type { SavedProgram } from "../types/program";
import { savedToProgram } from "../types/program";


const LEVEL_CONFIG: Record<string, { label: { it: string; en: string } }> = {
  principiante: { label: { it: "Principiante", en: "Beginner" } },
  intermedio: { label: { it: "Intermedio", en: "Intermediate" } },
  avanzato: { label: { it: "Avanzato", en: "Advanced" } },
};

const MyWorkouts: React.FC = () => {
  const navigate = useNavigate();
  const { user, addNotification } = useAuth();
  const { locale, t } = useLanguage();

  const [programs, setPrograms] = useState<SavedProgram[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [exportOpenId, setExportOpenId] = useState<string | null>(null);
  const [viewMode] = useState<"grid" | "list">("grid");
  const [filterLevel, setFilterLevel] = useState<string | null>(null);
  const [lastEdited, setLastEdited] = useState<string | null>(null);
  const [handoff, setHandoff] = useState<SavedProgram | null>(null);
  const [agentCloudReady, setAgentCloudReady] = useState(false);

  useEffect(() => {
    const local: SavedProgram[] = safeJsonParse(localStorage.getItem("maxthenicsPrograms"), []);

    // Sessione via cookie httpOnly: basta sapere se l'utente è autenticato
    if (user) {
      // Senza la tabella del collegamento il pulsante non compare
      fetch("/api/agentcloud").then((res) => setAgentCloudReady(res.ok)).catch(() => {});
      fetch("/api/programs/user", { credentials: "include" })
        .then((res) => (res.ok ? res.json() : []))
        .then((serverPrograms: any[]) => {
          const server: SavedProgram[] = serverPrograms.map((p: any) => ({
            id: p._id || p.id,
            userId: p.userId || "",
            title: p.title || t("Programma", "Program"),
            description: p.description || "",
            level: p.level || "Intermediate",
            price: p.price || 0,
            exercises: p.exercises || [],
            date: p.createdAt
              ? new Date(p.createdAt).toLocaleDateString(locale === "en" ? "en-US" : "it-IT", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })
              : "",
            daysPerWeek: p.daysPerWeek || 3,
            goals: p.goals || "",
            age: p.age || "",
            weight: p.weight || "",
            height: p.height || "",
            experience: p.experience || "",
            equipment: p.equipment || "",
            focus: p.focus || "",
            injury: p.injury || "",
          }));
          const merged = [...server];
          const serverIds = new Set(server.map((s) => s.id));
          for (const l of local) {
            if (!serverIds.has(l.id)) merged.push(l);
          }
          setPrograms(merged);
        })
        .catch(() => {
          if (local.length) setPrograms(local);
        });
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (local.length) setPrograms(local);
    }
  }, [locale, user]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("maxthenicsPrograms", JSON.stringify(programs));
    }
  }, [programs]);

  useEffect(() => {
    const sub = localStorage.getItem("maxthenicsProgramsUpdated");
    if (sub) {
      const id = sub;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLastEdited(id);
      const t = setTimeout(() => setLastEdited(null), 3000);
      return () => clearTimeout(t);
    }
  }, []);

  // ─── FILTERED PROGRAMS ────────────────────────────────────────────────
  const filteredPrograms = programs.filter((p) => {
    if (filterLevel && p.level !== filterLevel) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.focus.toLowerCase().includes(q) ||
        (p.goals || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.equipment || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  // ─── ACTION HANDLERS ──────────────────────────────────────────────────
  const handleEdit = (id: string, index: number) => {
    navigate("/create", { state: { editId: id, editIndex: index } });
    addNotification(t("Modifica il programma direttamente nella pagina di creazione.", "Edit the program directly on the creation page."), "success");
  };

  const handleDelete = async (id: string, index: number) => {
    if (window.confirm(t("Eliminare definitivamente questo programma?", "Permanently delete this program?"))) {
      if (user) {
        try {
          const res = await fetch(`/api/programs/user?id=${id}`, {
            method: "DELETE",
            credentials: "include",
          });
          // 404: programma solo locale, mai sincronizzato -> si elimina comunque
          if (!res.ok && res.status !== 404) {
            addNotification(t("Eliminazione sul server non riuscita.", "Server deletion failed."), "error");
            return;
          }
        } catch {
          addNotification(t("Eliminazione sul server non riuscita.", "Server deletion failed."), "error");
          return;
        }
      }
      setPrograms(programs.filter((_, i) => i !== index));
      addNotification(t("Programma eliminato.", "Program deleted."), "success");
    }
  };

  const toExport = (program: SavedProgram): ProgramForExport => ({
    _id: program.id,
    title: program.title,
    description: program.description,
    level: program.level,
    price: program.price,
    exercises: (program.exercises || []).map((ex: any) => ({
      name: ex.exercise?.name || ex.name || t('Esercizio', 'Exercise'),
      sets: ex.sets ?? 3,
      reps: ex.reps ?? '10',
      rest: ex.rest ?? '60s',
      notes: ex.notes,
    })),
    date: program.date,
    daysPerWeek: program.daysPerWeek,
    goals: program.goals,
    equipment: program.equipment,
    focus: program.focus,
  });

  const handleExport = (
    format: "txt" | "json" | "pdf" | "csv" | "weeks-txt" | "weeks-csv" | "weeks-pdf" | "weeks-json",
    program: SavedProgram
  ) => {
    setExportOpenId(null);
    const p: ProgramForExport = {
      ...toExport(program),
      age: program.age,
      weight: program.weight,
      height: program.height,
      experience: program.experience,
      injury: program.injury,
    };
    if (format === "txt") downloadTxt(p);
    else if (format === "csv") downloadCsv(p);
    else if (format === "json") downloadJson(p);
    else if (format === "pdf") downloadPdf(p);
    else {
      const prog = savedToProgram(program);
      const weeks = prog.weeks || [];
      if (format === "weeks-txt") downloadWeeksTxt(prog, weeks);
      else if (format === "weeks-csv") downloadWeeksCsv(prog, weeks);
      else if (format === "weeks-pdf") downloadWeeksPdf(prog, weeks);
      else if (format === "weeks-json") downloadWeeksJson(prog);
    }
    const label: Record<string, string> = {
      txt: "TXT", csv: "CSV", json: "JSON", pdf: "PDF",
      "weeks-txt": t("TXT completo", "Full TXT"), "weeks-csv": t("CSV completo", "Full CSV"),
      "weeks-pdf": t("PDF completo", "Full PDF"), "weeks-json": t("JSON completo", "Full JSON"),
    };
    addNotification(t(`Programma esportato in ${label[format] || format}!`, `Program exported as ${label[format] || format}!`), "success");
  };

  const navigateToCreate = () => {
    navigate("/create");
  };

  const formatIntensity = (val?: string) => {
    if (!val) return null;
    const map: Record<string, string> = { baja: t("Bassa", "Low"), media: t("Media", "Medium"), alta: t("Alta", "High") };
    return map[val] || val;
  };

  // ─── AUTH GUARD ────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="page-shell flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <EmptyState
            icon={AlertCircle}
            title={t("Accesso richiesto", "Login required")}
            description={t("Accedi per vedere i tuoi programmi di allenamento.", "Log in to see your training programs.")}
          >
            <Button size="lg" className="w-full" onClick={() => navigate("/login")}>
              {t("Accedi", "Log in")}
            </Button>
          </EmptyState>
        </div>
      </div>
    );
  }

  // ─── COUNT STATS ───────────────────────────────────────────────────────
  const stats = {
    total: programs.length,
    beginner: programs.filter((p) => p.level === "principiante").length,
    intermediate: programs.filter((p) => p.level === "intermedio").length,
    advanced: programs.filter((p) => p.level === "avanzato").length,
  };

  return (
    <>
      <SEO title={t("I Miei Allenamenti", "My Workouts")} />
      {handoff && <AgentHandoffDialog title={handoff.title} text={exportToTxt(toExport(handoff))} onClose={() => setHandoff(null)} />}

      <div className="page-shell px-6 lg:px-8">
        {/* Background atmosphere */}

        <div className="container-max">
          {/* ── PAGE HEADER ─────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <h1 className="page-title">
                  {t("I miei workout", "My workouts")}
                </h1>
                <p className="mt-3 max-w-xl">
                  {stats.total > 0
                    ? t(`${stats.total} ${stats.total > 1 ? "programmi salvati" : "programma salvato"}. Puoi modificarli, esportarli o eliminarli.`, `${stats.total} saved program${stats.total > 1 ? "s" : ""}. You can edit, export or delete them.`)
                    : t("Le schede che generi restano qui.", "The plans you generate stay here.")}
                </p>
              </div>
              <Button
                size="lg"
                onClick={navigateToCreate}
                className="shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden />
                {t("Nuovo programma", "New program")}
              </Button>
            </div>
          </motion.div>

          {/* ── LIVE EDIT TOAST ───────────────────────────── */}
          <AnimatePresence>
            {lastEdited && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                role="status"
                className="mb-8 card p-4"
              >
                <p className="font-semibold text-zinc-900 dark:text-white">{t("Programma aggiornato e salvato", "Program updated and saved")}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── SEARCH & FILTERS ─────────────────────────── */}
          {stats.total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex flex-col sm:flex-row gap-3 mb-8"
            >
              {/* Search */}
              <div className="flex-1 relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none"
                  aria-hidden
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("Cerca per nome, focus, obiettivi...", "Search by name, focus, goals...")}
                  aria-label={t("Cerca programmi", "Search programs")}
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950/60 pl-11 pr-4 py-3 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500/30 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    aria-label={t("Cancella ricerca", "Clear search")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out"
                  >
                    <XCircle className="w-4 h-4" aria-hidden />
                  </button>
                )}
              </div>

              {/* Level filter */}
              <div className="flex flex-wrap gap-2">
                {[
                  { val: null, label: t("Tutti", "All") },
                  { val: "principiante", label: t("Principiante", "Beginner") },
                  { val: "intermedio", label: t("Intermedio", "Intermediate") },
                  { val: "avanzato", label: t("Avanzato", "Advanced") },
                ].map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    aria-pressed={filterLevel === f.val}
                    onClick={() => setFilterLevel(filterLevel === f.val ? null : f.val)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors duration-300 ease-out border ${
                      filterLevel === f.val
                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white"
                        : "bg-white dark:bg-zinc-950/60 text-zinc-500 border-zinc-200 dark:border-white/10 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── NO PROGRAMS ──────────────────────────────── */}
          {programs.length === 0 && (
            <div className="mt-10">
              <EmptyState
                icon={Dumbbell}
                title={t("Nessun programma ancora", "No programs yet")}
                description={t("Rispondi a cinque passaggi e il generatore scrive la prima scheda.", "Answer five steps and the generator writes your first plan.")}
              >
                <Button size="lg" className="w-full" onClick={navigateToCreate}>
                  <Plus className="w-4 h-4" aria-hidden />
                  {t("Crea il tuo primo programma", "Create your first program")}
                </Button>
              </EmptyState>
            </div>
          )}

          {/* ── NO MATCHES ───────────────────────────────── */}
          {programs.length > 0 && filteredPrograms.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <AlertCircle className="mx-auto text-zinc-700 mb-4" size={36} />
              <p className="text-zinc-500 text-sm">{t("Nessun programma corrisponde alla ricerca.", "No programs match your search.")}</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setFilterLevel(null);
                }}
                className="mt-4 text-red-500 text-xs font-bold hover:underline"
              >
                {t("Rimuovi filtri", "Clear filters")}
              </button>
            </motion.div>
          )}

          {/* ── PROGRAMS GRID ────────────────────────────── */}
          {filteredPrograms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className={`grid gap-4 ${
                viewMode === "grid"
                  ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1"
              }`}
            >
              {filteredPrograms.map((p, idx) => {
                const lvlCfg = LEVEL_CONFIG[p.level] || LEVEL_CONFIG.principiante;
                const isExpanded = expandedId === p.id;
                const isExportOpen = exportOpenId === p.id;
                const programIndex = programs.findIndex((x) => x.id === p.id);

                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    layout
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="card relative"
                  >
                    <div className="p-5 sm:p-6">
                      {/* Card header */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xl">{p.title}</h3>
                          <p className="text-[13px] text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                            {p.description || p.goals || t("Programma AI personalizzato", "Personalized AI program")}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-0.5 shrink-0">
                          <button
                            onClick={() => handleEdit(p.id, programIndex)}
                            className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-smooth"
                            title={t("Modifica", "Edit")}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, programIndex)}
                            className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-600/10 rounded-xl transition-smooth"
                            title={t("Elimina", "Delete")}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {agentCloudReady && (
                            <button
                              onClick={() => setHandoff(p)}
                              className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-smooth"
                              title={t("Passa a un agente", "Hand to an agent")}
                            >
                              <Bot className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <div className="relative">
                            <button
                              onClick={() => setExportOpenId(isExportOpen ? null : p.id)}
                              className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-smooth"
                              title={t("Esporta", "Export")}
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            {isExportOpen && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => setExportOpenId(null)} />
                                <div className="absolute right-0 top-full mt-1 z-50 w-52 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden">
                                  <div className="p-1.5">
                                    <p className="text-[13px] text-zinc-500 px-2 py-1 font-bold">{t("Esporta semplice", "Simple export")}</p>
                                    <button onClick={() => handleExport("txt", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileText size={13} className="text-zinc-500" /> TXT
                                    </button>
                                    <button onClick={() => handleExport("csv", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileText size={13} className="text-zinc-500" /> CSV
                                    </button>
                                    <button onClick={() => handleExport("json", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileJson size={13} className="text-zinc-500" /> JSON
                                    </button>
                                    <button onClick={() => handleExport("pdf", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <Printer size={13} className="text-zinc-500" /> {t("PDF / Stampa", "PDF / Print")}
                                    </button>
                                  </div>
                                  <div className="border-t border-zinc-200 dark:border-white/5 p-1.5">
                                    <p className="text-[13px] text-zinc-500 px-2 py-1 font-bold">{t("Completo (settimane)", "Full (weeks)")}</p>
                                    <button onClick={() => handleExport("weeks-txt", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileText size={13} className="text-zinc-500" /> TXT
                                    </button>
                                    <button onClick={() => handleExport("weeks-csv", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileText size={13} className="text-zinc-500" /> CSV
                                    </button>
                                    <button onClick={() => handleExport("weeks-json", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <FileJson size={13} className="text-zinc-500" /> JSON
                                    </button>
                                    <button onClick={() => handleExport("weeks-pdf", p)}
                                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white rounded-lg transition-colors duration-300 ease-out">
                                      <Printer size={13} className="text-zinc-500" /> {t("PDF / Stampa", "PDF / Print")}
                                    </button>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Meta chips */}
                      <p className="mb-4 text-[15px]">
                        {[
                          t(lvlCfg.label.it, lvlCfg.label.en),
                          p.focus,
                          formatIntensity(p.intensity),
                          t(`${p.daysPerWeek} giorni a settimana`, `${p.daysPerWeek} days a week`),
                          `${p.sessionDuration || 60} min`,
                          `${p.exercises?.length || 0} ${t("esercizi", "exercises")}`,
                          p.equipment,
                          p.date,
                        ].filter(Boolean).join(", ")}
                      </p>

                      {p.goals && <p className="mb-4 line-clamp-2 text-[15px]">{t("Obiettivi", "Goals")}: {p.goals}</p>}

                      
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="space-y-4 pt-3 mt-3 border-t border-zinc-200 dark:border-white/5">
                              {/* Body Focus */}
                              {p.bodyFocus && p.bodyFocus.length > 0 && (
                                <div>
                                  <p className="text-[13px] font-semibold text-zinc-600 mb-2">{t("Zone del corpo", "Body areas")}</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {p.bodyFocus.map((bf: string) => (
                                      <span key={bf} className="text-sm px-2.5 py-1 rounded-lg bg-zinc-900/5 dark:bg-white/5">
                                        {bf}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* User stats */}
                              <div className="grid grid-cols-3 gap-2">
                                {[
                                  { label: t("Età", "Age"), value: `${p.age || "—"} ${t("anni", "yrs")}` },
                                  { label: t("Peso", "Weight"), value: `${p.weight || "—"} kg` },
                                  { label: t("Altezza", "Height"), value: `${p.height || "—"} cm` },
                                ].map((s) => (
                                  <div key={s.label} className="text-center p-2.5 rounded-xl bg-white dark:bg-zinc-950/50 border border-zinc-200 dark:border-white/5">
                                    <p className="text-[13px] text-zinc-600 font-bold mb-0.5">{s.label}</p>
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{s.value}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Expand / Collapse */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : p.id)}
                        className="w-full mt-1 text-[13px] font-bold text-zinc-600 hover:text-zinc-400 transition-colors duration-300 ease-out flex items-center gap-1 pt-2"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronDown className="w-3 h-3 rotate-180" />
                            {t("Mostra meno", "Show less")}
                          </>
                        ) : (
                          <>
                                <span
                                  onClick={() => handleEdit(p.id, programIndex)}
                                  className="text-red-500 hover:text-red-400 text-sm font-bold transition-colors duration-300 ease-out mr-2"
                                  title={t("Modifica", "Edit")}
                                >
                                  {t("Modifica", "Edit")}
                                </span>
                            <ChevronDown className="w-3 h-3" />
                            {t("Dettagli", "Details")}
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {/* ── COUNT SUMMARY ────────────────────────────── */}
          {filteredPrograms.length > 0 && (
            <p className="text-center text-[13px] text-zinc-700 mt-8">
              {t(`${filteredPrograms.length} di ${programs.length} programmi visibili`, `${filteredPrograms.length} of ${programs.length} programs shown`)}
            </p>
          )}
        </div>
      </div>
    </>
  );

  // We need XCircle in the imports — it's already there from lucide-react
};

export default MyWorkouts;
