/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { loadPrefs } from "../lib/onboarding";
import { useLanguage } from "../context/LanguageContext";
import { User, Target, ChevronRight, ChevronLeft, Download, FileText, FileJson, Printer, Pencil, Trash2, Dumbbell, AlertTriangle, CheckCircle2, Shield, Ruler, Scale, Calendar, Lock } from "lucide-react";
import { downloadTxt, downloadJson, downloadPdf } from "../lib/exportProgram";
import type { ProgramForExport } from "../lib/exportProgram";
import { safeJsonParse } from "../lib/safeJson";
import SEO from "../components/SEO";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import Button from "../components/Button";
import type { SavedProgram } from "../types/program";

interface LocalizedText {
  it: string;
  en: string;
}

interface ExperienceOption {
  val: string;
  label: LocalizedText;
  desc: LocalizedText;
}

interface WorkoutIntensity {
  value: string;
  label: LocalizedText;
  desc: LocalizedText;
}

interface FocusOption {
  val: string;
  label: LocalizedText;
  desc: LocalizedText;
}

interface GenderOption {
  val: string;
  label: LocalizedText;
}

const FOCUS_OPTIONS: FocusOption[] = [
  { val: "ipertrofia", label: { it: "Ipertrofia", en: "Hypertrophy" }, desc: { it: "Aumenta la massa muscolare e definizione", en: "Build muscle mass and definition" } },
  { val: "forza", label: { it: "Forza Pura", en: "Pure Strength" }, desc: { it: "Rafforza il sistema neuromuscolare e la potenza", en: "Strengthen the neuromuscular system and power" } },
  { val: "resistenza", label: { it: "Resistenza", en: "Endurance" }, desc: { it: "Migliora la resistenza cardiovascolare e muscolare", en: "Improve cardiovascular and muscular endurance" } },
  { val: "skills", label: { it: "Skills & Moves", en: "Skills & Moves" }, desc: { it: "Padroneggia le mosse avanzate", en: "Master advanced moves" } },
  { val: "dimagrimento", label: { it: "Dimagrimento", en: "Fat Loss" }, desc: { it: "Riduci la massa grassa con allenamenti intensi", en: "Reduce body fat with intense training" } },
  { val: "mobilita", label: { it: "Mobilità & Recupero", en: "Mobility & Recovery" }, desc: { it: "Aumenta la flessibilità articolare e previeni infortuni", en: "Increase joint mobility and prevent injuries" } },
];

const INTENSITY_OPTIONS: WorkoutIntensity[] = [
  { value: "baja", label: { it: "Bassa", en: "Low" }, desc: { it: "Sessione leggera, ideale per recupero o principianti", en: "Light session, ideal for recovery or beginners" } },
  { value: "media", label: { it: "Media", en: "Medium" }, desc: { it: "Allenamento bilanciato: adatto alla maggior parte", en: "Balanced training: suitable for most people" } },
  { value: "alta", label: { it: "Alta", en: "High" }, desc: { it: "Massimo impegno: richiede esperienza", en: "Maximum effort: requires experience" } },
];

const EXPERIENCE_OPTIONS: ExperienceOption[] = [
  { val: "0-1", label: { it: "0-1 anni", en: "0-1 years" }, desc: { it: "Inizio del percorso", en: "Start of the journey" } },
  { val: "1-3", label: { it: "1-3 anni", en: "1-3 years" }, desc: { it: "Fondamenti solidi", en: "Solid foundations" } },
  { val: "3-5", label: { it: "3-5 anni", en: "3-5 years" }, desc: { it: "Consolidamento", en: "Consolidation" } },
  { val: "5+", label: { it: "5+ anni", en: "5+ years" }, desc: { it: "Livello esperto", en: "Expert level" } },
];

const BODY_FOCUS_OPTIONS: { label: LocalizedText; group: string }[] = [
  { label: { it: "Petto", en: "Chest" }, group: "Upper" },
  { label: { it: "Schiena", en: "Back" }, group: "Upper" },
  { label: { it: "Spalle", en: "Shoulders" }, group: "Upper" },
  { label: { it: "Bicipiti", en: "Biceps" }, group: "Upper" },
  { label: { it: "Tricipiti", en: "Triceps" }, group: "Upper" },
  { label: { it: "Addominali", en: "Abs" }, group: "Core" },
  { label: { it: "Core", en: "Core" }, group: "Core" },
  { label: { it: "Quadricipiti", en: "Quadriceps" }, group: "Lower" },
  { label: { it: "Femorali", en: "Hamstrings" }, group: "Lower" },
  { label: { it: "Glutei", en: "Glutes" }, group: "Lower" },
  { label: { it: "Polpacci", en: "Calves" }, group: "Lower" },
  { label: { it: "Gambe Completo", en: "Full Legs" }, group: "Lower" },
];

const GENDER_OPTIONS: GenderOption[] = [
  { val: "male", label: { it: "Maschile", en: "Male" } },
  { val: "female", label: { it: "Femminile", en: "Female" } },
  { val: "other", label: { it: "Altro", en: "Other" } },
  { val: "prefer-not-say", label: { it: "Preferisco non dire", en: "Prefer not to say" } },
];

const DURATION_OPTIONS: { val: string; label: string; sub: LocalizedText }[] = [
  { val: "30", label: "30 min", sub: { it: "Breve & intenso", en: "Short & intense" } },
  { val: "45", label: "45 min", sub: { it: "Standard equilibrato", en: "Balanced standard" } },
  { val: "60", label: "60 min", sub: { it: "Sessione completa", en: "Full session" } },
  { val: "75", label: "75 min", sub: { it: "Allenamento lungo", en: "Long workout" } },
  { val: "90", label: "90 min", sub: { it: "Massimale su tutto", en: "Maximum on everything" } },
];

const TRAINING_TYPES: { val: string; label: LocalizedText; desc: LocalizedText }[] = [
  { val: "street-workout", label: { it: "Street Workout", en: "Street Workout" }, desc: { it: "Esplosività, tricking, muscle-up, movimenti dinamici", en: "Explosiveness, tricking, muscle-ups, dynamic moves" } },
  { val: "skill-work", label: { it: "Skill Work", en: "Skill Work" }, desc: { it: "Front Lever, Planche, Handstand, progressioni tecniche", en: "Front Lever, Planche, Handstand, technical progressions" } },
  { val: "freestyle", label: { it: "Freestyle & Flow", en: "Freestyle & Flow" }, desc: { it: "Combinazioni creative, transizioni fluide, stile libero", en: "Creative combos, fluid transitions, freestyle" } },
  { val: "power", label: { it: "Power & Static Holds", en: "Power & Static Holds" }, desc: { it: "Massimale isometrico, tenute statiche, forza bruta", en: "Max isometrics, static holds, raw strength" } },
  { val: "rings", label: { it: "Anelli & Gymnastics", en: "Rings & Gymnastics" }, desc: { it: "Lavoro agli anelli, elementi olimpici, controllo", en: "Ring work, gymnastic elements, control" } },
  { val: "hypertrophy", label: { it: "Ipertrofia & Estetica", en: "Hypertrophy & Aesthetics" }, desc: { it: "Volume alto, definizione, scheda estetica classica", en: "High volume, definition, classic aesthetic split" } },
  { val: "endurance", label: { it: "Endurance & High Rep", en: "Endurance & High Rep" }, desc: { it: "Resistenza muscolare, high rep, circuiti", en: "Muscular endurance, high reps, circuits" } },
];

const EQUIPMENT_OPTIONS: { val: string; label: LocalizedText; sub: LocalizedText }[] = [
  { val: "nessuna", label: { it: "Solo Corpo Libero", en: "Bodyweight Only" }, sub: { it: "Nessun attrezzo", en: "No equipment" } },
  { val: "sbarra", label: { it: "Sbarra Trazioni", en: "Pull-up Bar" }, sub: { it: "Pull-up bar", en: "Pull-up bar" } },
  { val: "parallele", label: { it: "Parallette", en: "Parallettes" }, sub: { it: "Dip bars / P-bars", en: "Dip bars / P-bars" } },
  { val: "anelli", label: { it: "Anelli", en: "Rings" }, sub: { it: "Anelli ginnici", en: "Gymnastics rings" } },
  { val: "bande", label: { it: "Bande Elastiche", en: "Resistance Bands" }, sub: { it: "Bande di resistenza", en: "Resistance bands" } },
  { val: "zavorra", label: { it: "Zavorra", en: "Weighted" }, sub: { it: "Giubbotto / Cintura", en: "Weight vest / Belt" } },
  { val: "base", label: { it: "Set Base", en: "Basic Set" }, sub: { it: "Sbarra + Parallele", en: "Bar + Parallettes" } },
  { val: "completo", label: { it: "Completo", en: "Full Kit" }, sub: { it: "Tutto disponibile", en: "Everything available" } },
];

// ─── EXTRACTED COMPONENTS ─────────────────────────────────────────────────

interface StepProgressProps {
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
}

const StepProgress: React.FC<StepProgressProps> = ({ step, setStep }) => {
  const { t } = useLanguage();
  return (
    <ol>
      {[
        t("Profilo", "Profile"),
        t("Livello ed esperienza", "Level and experience"),
        t("Giorni e attrezzatura", "Days and equipment"),
        t("Obiettivi", "Goals"),
        t("Riepilogo", "Summary"),
      ].map((label, i) => (
        <li key={label} className="border-t hairline">
          <button
            type="button"
            disabled={i + 1 > step}
            aria-current={step === i + 1 ? "step" : undefined}
            onClick={() => setStep(i + 1)}
            className={`flex w-full gap-4 py-3 text-left text-base transition-smooth ${
              step === i + 1
                ? "font-semibold text-zinc-900 dark:text-white"
                : "text-zinc-600 enabled:hover:text-zinc-900 dark:text-zinc-400 dark:enabled:hover:text-white"
            }`}
          >
            <span className={`w-4 tabular-nums ${step === i + 1 ? "text-red-600 dark:text-red-500" : ""}`}>{i + 1}</span>
            {label}
          </button>
        </li>
      ))}
    </ol>
  );
};

/* Intestazione di ogni passo del wizard */
const StepTitle: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div>
    <h2 className="text-2xl">{title}</h2>
    <p className="mt-1">{description}</p>
  </div>
);

interface StepHintProps {
  step: number;
}

const StepHint: React.FC<StepHintProps> = ({ step }) => {
  const { t } = useLanguage();
  const hints: Record<number, { title: LocalizedText; body: LocalizedText }> = {
    1: {
      title: { it: "Perché questi dati?", en: "Why this data?" },
      body: { it: "L'IA usa età, peso e altezza per calcolare il carico, il volume e la densità di allenamento ottimale per te.", en: "The AI uses age, weight and height to calculate the optimal load, volume and training density for you." },
    },
    2: {
      title: { it: "Scegli il livello di oggi", en: "Pick today's level" },
      body: { it: "Il livello decide la difficoltà degli esercizi e quante serie fai. Se sei tra due, prendi il più basso.", en: "Your level sets exercise difficulty and how many sets you do. If you are between two, pick the lower one." },
    },
    3: {
      title: { it: "Giorni che puoi mantenere", en: "Days you can keep" },
      body: { it: "Tre giorni fatti ogni settimana valgono più di cinque saltati a metà.", en: "Three days done every week beat five that you half skip." },
    },
    4: {
      title: { it: "Scrivi numeri e skill", en: "Write numbers and skills" },
      body: { it: "«Da 5 a 10 trazioni» dà una scheda più precisa di «migliorare la schiena».", en: "\"From 5 to 10 pull-ups\" gives a more precise plan than \"improve my back\"." },
    },
    5: {
      title: { it: "Cosa ricevi", en: "What you get" },
      body: { it: "L'IA genererà un programma completo con esercizi, serie, ripetizioni, recupero e note tecniche — tutto su misura per te.", en: "The AI will generate a complete program with exercises, sets, reps, rest and technical notes — fully tailored to you." },
    },
  };
  const hint = hints[step];
  if (!hint) return null;
  return (
    <div className="border-t hairline pt-4">
      <p className="font-semibold text-zinc-900 dark:text-white">{t(hint.title.it, hint.title.en)}</p>
      <p className="mt-1 text-[15px]">{t(hint.body.it, hint.body.en)}</p>
    </div>
  );
};

interface SavedProgramsPanelProps {
  programs: SavedProgram[];
  openExportIdx: number | null;
  setOpenExportIdx: React.Dispatch<React.SetStateAction<number | null>>;
  handleEdit: (index: number) => void;
  handleDelete: (index: number) => void;
  handleExport: (format: "txt" | "json" | "pdf", program: SavedProgram) => void;
  bodyFocus: string[];
}

const SavedProgramsPanel: React.FC<SavedProgramsPanelProps> = ({
  programs,
  openExportIdx,
  setOpenExportIdx,
  handleEdit,
  handleDelete,
  handleExport,
  bodyFocus,
}) => {
  const { t } = useLanguage();
  return (
  <div className="space-y-4">
    <h2 className="text-2xl md:text-3xl">
      {t("Le tue schede", "Your Plans")}
    </h2>
    <p className="text-[13px] text-zinc-500">
      {t("I programmi che hai creato con l'AI. Modifica, esporta o eliminali quando vuoi.", "The programs you created with AI. Edit, export or delete them anytime.")}
    </p>

    {programs.length === 0 ? (
      <p>{t("Non hai ancora schede. Completa i cinque passaggi e la prima compare qui.", "No plans yet. Finish the five steps and the first one shows up here.")}</p>
    ) : (
      <div className="space-y-3">
        {programs.map((p, i) => {
          return (
            <div
              key={i}
              className="card p-5"
            >
              {/* Header row */}
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="text-base font-bold text-zinc-900 dark:text-white truncate">{p.title}</p>
                  <p className="text-[13px] text-zinc-500 mt-1">
                    {[p.level, p.focus, p.intensity].filter(Boolean).join(" · ")} · {p.daysPerWeek} {t("giorni/sett", "days/week")} · {p.sessionDuration}min ·&nbsp;
                    {p.goals ? `"${p.goals.length > 60 ? p.goals.slice(0, 60) + "..." : p.goals}"` : t("Senza obiettivi", "No goals")}
                  </p>
                </div>
                <div className="flex gap-0.5 shrink-0 ">
                  <button
                    onClick={() => handleEdit(i)}
                    className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-smooth"
                    title={t("Modifica programma", "Edit program")}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(i)}
                    className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-red-500 hover:bg-red-600/10 rounded-xl transition-smooth"
                    title={t("Elimina programma", "Delete program")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="relative">
                    <button
                      onClick={() => setOpenExportIdx(openExportIdx === i ? null : i)}
                      className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-smooth"
                      title={t("Esporta", "Export")}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {openExportIdx === i && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpenExportIdx(null)} />
                        <div className="absolute right-0 top-full mt-1 z-50 w-44 bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden">
                          <button
                            onClick={() => handleExport("txt", p)}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-smooth"
                          >
                            <FileText size={14} className="text-zinc-500" />
                            {t("Esporta TXT", "Export TXT")}
                          </button>
                          <button
                            onClick={() => handleExport("json", p)}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-smooth"
                          >
                            <FileJson size={14} className="text-zinc-500" />
                            {t("Esporta JSON", "Export JSON")}
                          </button>
                          <button
                            onClick={() => handleExport("pdf", p)}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-smooth"
                          >
                            <Printer size={14} className="text-zinc-500" />
                            {t("Stampa / PDF", "Print / PDF")}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Meta bar */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-[13px] text-zinc-600">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {p.date}
                </span>
                <span className="flex items-center gap-1">
                  <Dumbbell className="w-3 h-3" /> {p.exercises?.length || 0} {t("esercizi", "exercises")}
                </span>
                {p.age && (
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" /> {p.age} {t("anni", "yrs")}
                  </span>
                )}
                {(bodyFocus || p.bodyFocus || []).length > 0 && (
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" /> {(bodyFocus || p.bodyFocus || []).join(", ")}
                  </span>
                )}
              </div>

              {/* Exercise preview */}
              {p.exercises && p.exercises.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.exercises.slice(0, 6).map((ex: any, j: number) => (
                    <span
                      key={j}
                      className="text-[13px] font-bold px-2 py-0.5 bg-zinc-900/5 dark:bg-white/5 text-zinc-600 rounded-full"
                    >
                      {ex.name || t("Esercizio", "Exercise")}
                    </span>
                  ))}
                  {p.exercises.length > 6 && (
                    <span className="text-[13px] text-zinc-700">+{p.exercises.length - 6} {t("altri", "more")}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
  );
};

interface GenerationProgressBarProps {
  isGenerating: boolean;
  generationProgress: number;
}

const GenerationProgressBar: React.FC<GenerationProgressBarProps> = ({ isGenerating, generationProgress }) => {
  const { t } = useLanguage();
  if (!isGenerating) return null;
  return (
    <div className="mt-6 space-y-2">
      <div className="flex items-center justify-between">
        <span className="meta-mono text-red-500 flex items-center gap-2">
          <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          {t("Sto generando", "Generating")}
        </span>
        <span className="text-[13px] font-bold text-zinc-500">{Math.min(100, Math.round(generationProgress))}%</span>
      </div>
      <div className="h-2 bg-zinc-200 dark:bg-zinc-900 rounded-full overflow-hidden border border-zinc-200 dark:border-white/5">
        <div
          className="h-full bg-red-600 rounded-full transition-smooth"
          style={{ width: `${Math.min(100, generationProgress)}%` }}
        />
      </div>
    </div>
  );
};

// ─── CREATE COMPONENT ───────────────────────────────────────────────────

const Create: React.FC = () => {
  const { user, loading: authLoading, addNotification } = useAuth();
  const { t, locale } = useLanguage();

  const [programs, setPrograms] = useState<SavedProgram[]>(() => {
    if (typeof window !== "undefined") {
      const parsed = safeJsonParse<unknown>(localStorage.getItem("maxthenicsPrograms"), []);
      return Array.isArray(parsed) ? (parsed as SavedProgram[]) : [];
    }
    return [];
  });

  const [step, setStep] = useState(1);
  const totalSteps = 5;

  // ─── FORM STATE ────────────────────────────────────────────────────────
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  // Precompila con le risposte dell'onboarding (/welcome), se presenti
  const [prefs] = useState(() => loadPrefs());
  const [level, setLevel] = useState<string>(prefs?.level ?? "principiante");
  const [experience, setExperience] = useState("0-1");
  const [daysPerWeek, setDaysPerWeek] = useState(prefs?.daysPerWeek ?? 3);
  const [trainingType, setTrainingType] = useState("street-workout");
  const [equipment, setEquipment] = useState<string>(prefs?.equipment ?? "nessuna");
  const [focus, setFocus] = useState<string>(prefs?.goal ?? "ipertrofia");
  const [intensity, setIntensity] = useState("media");
  const [sessionDuration, setSessionDuration] = useState("60");
  const [goals, setGoals] = useState("");
  const [injury, setInjury] = useState(prefs?.injuries ?? "");
  const [bodyFocus, setBodyFocus] = useState<string[]>([]);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [openExportIdx, setOpenExportIdx] = useState<number | null>(null);
  const [generationProgress, setGenerationProgress] = useState(0);

  // ─── PERSIST ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("maxthenicsPrograms", JSON.stringify(programs));
    }
  }, [programs]);

  // ─── HELPERS ──────────────────────────────────────────────────────────
  const resetForm = () => {
    setGender("male");
    setAge("");
    setWeight("");
    setHeight("");
    setLevel("principiante");
    setExperience("0-1");
    setDaysPerWeek(3);
    setTrainingType("street-workout");
    setEquipment("nessuna");
    setFocus("ipertrofia");
    setIntensity("media");
    setSessionDuration("60");
    setGoals("");
    setInjury("");
    setBodyFocus([]);
    setStep(1);
    setEditingIndex(null);
    setGenerationProgress(0);
  };

  const toggleBodyFocus = (label: string) => {
    setBodyFocus((prev) =>
      prev.includes(label) ? prev.filter((b) => b !== label) : [...prev, label]
    );
  };

  // ─── SUBMIT ───────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGenerationProgress(0);

    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + Math.random() * 25;
      });
    }, 400);

    try {
      if (!age || !weight || !height) {
        throw new Error(t("Completa tutti i campi obbligatori (età, peso, altezza).", "Fill in all required fields (age, weight, height)."));
      }

      const preferences = {
        level:
          level === "principiante" ? "Beginner" : level === "intermedio" ? "Intermediate" : "Advanced",
        trainingType,
        goal: focus,
        daysPerWeek,
        equipment,
        intensity,
        sessionDuration,
        bodyFocus: bodyFocus.join(", "),
        age,
        weight,
        height,
        gender,
        experience,
        goals: goals || "",
        injuries: injury || "",
      };

      const token = localStorage.getItem("token");
      let userId = "";
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          userId = payload.userId || "";
        } catch { /* ignore */ }
      }
      const response = await fetch("/api/ai/generate-program", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ preferences, userId }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error((data && data.message) || t("Errore nella generazione", "Generation error"));
      if (!data) throw new Error(t("Risposta non valida dal server", "Invalid server response"));

      setGenerationProgress(95);

      const newProgram: SavedProgram = {
        id: data._id || String(Date.now()),
        userId: userId || undefined,
        title: data.title || t("Programma Personalizzato", "Custom Program"),
        description: data.description || "",
        level: data.level || "Intermediate",
        price: data.price || 0,
        exercises: data.exercises || [],
        date: new Date().toLocaleDateString(locale === "en" ? "en-US" : "it-IT", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
        trainingType,
        daysPerWeek,
        goals,
        age,
        weight,
        height,
        experience,
        equipment,
        focus,
        injury,
        gender,
        intensity,
        sessionDuration,
        bodyFocus,
      };

      if (editingIndex !== null) {
        const updated = [...programs];
        updated[editingIndex] = newProgram;
        setPrograms(updated);
        addNotification(t("Programma aggiornato ", "Program updated"), "success");
      } else {
        setPrograms([...programs, newProgram]);
        addNotification(t("Programma generato ", "Program generated"), "success");
      }

      setGenerationProgress(100);

      setTimeout(() => {
        resetForm();
      }, 800);
    } catch (error: any) {
      addNotification(error.message || t("Errore nella generazione del programma", "Error generating the program"));
      setGenerationProgress(0);
    } finally {
      setIsGenerating(false);
    }
  };

  // ─── EDIT / DELETE / EXPORT ────────────────────────────────────────────
  const handleEdit = (index: number) => {
    const p = programs[index];
    setGender(p.gender || "male");
    setAge(p.age || "");
    setWeight(p.weight || "");
    setHeight(p.height || "");
    setLevel(p.level || "principiante");
    setExperience(p.experience || "0-1");
    setDaysPerWeek(p.daysPerWeek || 3);
    setTrainingType(p.trainingType || "street-workout");
    setEquipment(p.equipment || "nessuna");
    setFocus(p.focus || "ipertrofia");
    setIntensity(p.intensity || "media");
    setSessionDuration(p.sessionDuration || "60");
    setGoals(p.goals || "");
    setInjury(p.injury || "");
    setBodyFocus(p.bodyFocus || []);
    setEditingIndex(index);
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (index: number) => {
    const updated = programs.filter((_, i) => i !== index);
    setPrograms(updated);
  };

  const handleExport = (format: "txt" | "json" | "pdf", program: SavedProgram) => {
    setOpenExportIdx(null);
    const flatExercises: { name: string; sets: number; reps: string; rest: string; notes?: string }[] = (program.exercises || []).map((ex: any) => ({
      name: ex.exercise?.name || ex.name || t('Esercizio', 'Exercise'),
      sets: ex.sets ?? 3,
      reps: ex.reps ?? '10',
      rest: ex.rest ?? '60s',
      notes: ex.notes,
    }));
    const p: ProgramForExport = {
      _id: program.id,
      title: program.title,
      description: program.description,
      level: program.level,
      price: program.price,
      exercises: flatExercises,
      date: program.date,
      daysPerWeek: program.daysPerWeek,
      goals: program.goals,
      age: program.age,
      weight: program.weight,
      height: program.height,
      experience: program.experience,
      equipment: program.equipment,
      focus: program.focus,
      injury: program.injury,
    };
    if (format === "txt") downloadTxt(p);
    else if (format === "json") downloadJson(p);
    else downloadPdf(p);
  };

  const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // ─── AUTH GUARD ─────────────────────────────────────────────────────────
  // While auth resolves the wizard renders immediately; actions requiring
  // a user are guarded at submit time. Logged-out users get a login prompt.
  if (!authLoading && !user) {
    return (
      <div className="page-shell flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <EmptyState icon={Lock} title={t("Accedi per creare", "Log in to create")} description={t("Devi accedere per generare il tuo programma personalizzato.", "You need to log in to generate your custom program.")}>
            <Button to="/login?redirect=/create" className="w-full">{t("Accedi", "Log in")}</Button>
          </EmptyState>
        </div>
      </div>
    );
  }

  // ─── STEP RENDERING ────────────────────────────────────────────────────
  const renderStep = () => {
    switch (step) {
      // ─── STEP 1 — IDENTITÀ ATLETICA ─────────────────────────────────
      case 1:
        return (
          <div className="space-y-8 animate-fadeIn">
            <StepTitle title={t("Il tuo profilo", "Your profile")} description={t("Definisci il tuo profilo per un programma su misura", "Define your profile for a tailored program")} />

            {/* Gender */}
            <div className="space-y-3">
              <label className="block font-medium text-zinc-900 dark:text-white">
                {t("Sesso", "Gender")} <span className="text-zinc-600 font-normal ml-1">{t("(opzionale)", "(optional)")}</span>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GENDER_OPTIONS.map((g) => (
                  <button
                    key={g.val}
                    type="button"
                    onClick={() => setGender(g.val)}
                    className={`p-3.5 choice text-left ${
                      gender === g.val
                        ? "choice-active"
                        : ""
                    }`}
                  >
                    <p className={`text-[13px] font-bold text-zinc-700 dark:text-zinc-300 leading-tight ${gender === g.val ? "text-zinc-900 dark:text-white" : ""}`}>
                      {t(g.label.it, g.label.en)}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Age / Weight / Height */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  val: age,
                  set: setAge,
                  label: { it: "Età", en: "Age" },
                  icon: Calendar,
                  unit: { it: "anni", en: "yrs" },
                  ph: { it: "Es. 25", en: "E.g. 25" },
                  iconCls: "text-red-500",
                },
                {
                  val: weight,
                  set: setWeight,
                  label: { it: "Peso", en: "Weight" },
                  icon: Scale,
                  unit: { it: "kg", en: "kg" },
                  ph: { it: "Es. 75", en: "E.g. 75" },
                  iconCls: "text-red-500",
                },
                {
                  val: height,
                  set: setHeight,
                  label: { it: "Altezza", en: "Height" },
                  icon: Ruler,
                  unit: { it: "cm", en: "cm" },
                  ph: { it: "Es. 180", en: "E.g. 180" },
                  iconCls: "text-red-500",
                },
              ].map((field) => {
                const FI = field.icon;
                return (
                  <div key={field.label.it} className="rounded-xl border hairline bg-zinc-50 dark:bg-zinc-950/40 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <FI className={`w-4 h-4 ${field.iconCls}`} />
                      <span className="meta-mono">{t(field.label.it, field.label.en)}</span>
                      <span className="text-[13px] text-zinc-600 ml-auto">{t(field.unit.it, field.unit.en)}</span>
                    </div>
                    <input
                      type="number"
                      value={field.val}
                      onChange={(e) => field.set(e.target.value)}
                      placeholder={t(field.ph.it, field.ph.en)}
                      className="input-field px-4 py-3 text-2xl font-bold placeholder:text-sm placeholder:font-normal"
                    />
                  </div>
                );
              })}
            </div>

            {(age || weight || height) && (
              <div className="bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-white/5 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {t("Usiamo questi dati per calcolare", "We use this data to calculate")}{" "}
                  <span className="text-zinc-900 dark:text-white font-bold">{t("metabolismo", "metabolism")}</span>,{" "}
                  <span className="text-zinc-900 dark:text-white font-bold">{t("carico di lavoro", "workload")}</span> {t("e", "and")}{" "}
                  <span className="text-zinc-900 dark:text-white font-bold">{t("volume ideale", "ideal volume")}</span> {t("del programma.", "of the program.")}
                </p>
              </div>
            )}
          </div>
        );

      // ─── STEP 2 — LIVELLO & ESPERIENZA ───────────────────────────────
      case 2:
        return (
          <div className="space-y-8 animate-fadeIn">
            <StepTitle title={t("Livello ed esperienza", "Level and experience")} description={t("Scegli il tuo livello: l'IA lo rispeterà in ogni dettaglio", "Choose your level: the AI will respect it in every detail")} />

            {/* Level cards */}
            <div className="space-y-3">
              <p className="font-medium text-zinc-900 dark:text-white">{t("Livello", "Skill Level")}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    val: "principiante",
                    title: { it: "Principiante", en: "Beginner" },
                    subt: { it: "0 – 1 anni di esperienza", en: "0 – 1 years of experience" },
                    points: [
                      { it: "Fondamenti posturali", en: "Postural foundations" },
                      { it: "Progressioni graduali", en: "Gradual progressions" },
                      { it: "Volume moderato", en: "Moderate volume" },
                    ],
                  },
                  {
                    val: "intermedio",
                    title: { it: "Intermedio", en: "Intermediate" },
                    subt: { it: "1 – 3 anni di esperienza", en: "1 – 3 years of experience" },
                    points: [
                      { it: "Tecniche complesse", en: "Complex techniques" },
                      { it: "Periodizzazione", en: "Periodization" },
                      { it: "Volume progressivo", en: "Progressive volume" },
                    ],
                  },
                  {
                    val: "avanzato",
                    title: { it: "Avanzato", en: "Advanced" },
                    subt: { it: "3+ anni di esperienza", en: "3+ years of experience" },
                    points: [
                      { it: "Skills avanzate", en: "Advanced skills" },
                      { it: "Massimo volume", en: "Maximum volume" },
                      { it: "Periodizzazione completa", en: "Full periodization" },
                    ],
                  },
                ].map((lvl) => (
                  <button
                    key={lvl.val}
                    type="button"
                    onClick={() => setLevel(lvl.val)}
                    className={`p-5 choice text-left group relative overflow-hidden ${
                      level === lvl.val
                        ? `choice-active`
                        : ""
                    }`}
                  >
                    <p className={`text-base font-bold mb-0.5 transition-smooth text-zinc-900 dark:text-white`}>
                      {t(lvl.title.it, lvl.title.en)}
                    </p>
                    <p className="text-[13px] text-zinc-500 mb-4">{t(lvl.subt.it, lvl.subt.en)}</p>
                    <div className="space-y-1.5">
                      {lvl.points.map((pt) => (
                        <div key={pt.it} className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${level === lvl.val ? "bg-red-500" : "bg-zinc-700"}`} />
                          <p className={`text-[13px] font-medium leading-snug ${level === lvl.val ? "text-zinc-700 dark:text-zinc-300" : "text-zinc-600"}`}>
                            {t(pt.it, pt.en)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Experience pills */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-4">
                {t("Anni di allenamento", "Years of Training")}
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {EXPERIENCE_OPTIONS.map((exp) => (
                  <button
                    key={exp.val}
                    type="button"
                    onClick={() => setExperience(exp.val)}
                    className={`p-4 choice text-left group ${
                      experience === exp.val
                        ? "choice-active"
                        : ""
                    }`}
                  >
                    <p className={`text-xs font-bold transition-smooth ${experience === exp.val ? "text-zinc-900 dark:text-white" : "text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300"}`}>
                      {t(exp.label.it, exp.label.en)}
                    </p>
                    <p className="text-[13px] text-zinc-600 mt-0.5">{t(exp.desc.it, exp.desc.en)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      // ─── STEP 3 — LOGISTICA ──────────────────────────────────────────
      case 3:
        return (
          <div className="space-y-8 animate-fadeIn">
            <StepTitle title={t("Giorni e attrezzatura", "Days and equipment")} description={t("Completa i dettagli logistici e scegli come vuoi allenarti", "Fill in the logistics details and choose how you want to train")} />

            {/* Days/week + session duration */}
            <div className="space-y-5">
              <div>
                <label className="block font-medium text-zinc-900 dark:text-white mb-5">
                  {t("Giorni a settimana", "Weekly Frequency")}
                </label>
                <input
                  type="range"
                  min="2"
                  max="7"
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(parseInt(e.target.value))}
                  aria-label={t("Giorni a settimana", "Days per week")}
                  className="w-full cursor-pointer accent-red-600"
                />
                <p className="mt-2">
                  <span className="text-4xl font-semibold text-zinc-900 dark:text-white">
                    {daysPerWeek}
                  </span>
                  <span className="text-zinc-600 text-sm font-medium ml-1">{t("giorni / settimana", "days / week")}</span>
                </p>
              </div>

              {/* Session duration */}
              <div>
                <label className="block font-medium text-zinc-900 dark:text-white mb-4">
                  {t("Durata della seduta", "Estimated Session Length")}
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {DURATION_OPTIONS.map((d) => (
                    <button
                      key={d.val}
                      type="button"
                      onClick={() => setSessionDuration(d.val)}
                      className={`p-4 choice text-left ${
                        sessionDuration === d.val
                          ? "choice-active"
                          : ""
                      }`}
                    >
                      <p className={`text-base font-bold transition-smooth ${sessionDuration === d.val ? "text-zinc-900 dark:text-white" : "text-zinc-500"}`}>
                        {d.label}
                      </p>
                      <p className="text-[13px] text-zinc-600 mt-0.5">{t(d.sub.it, d.sub.en)}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Training Type */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-4">
                {t("Tipo di allenamento", "Training Type")}
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {TRAINING_TYPES.map((tr) => (
                  <button
                    key={tr.val}
                    type="button"
                    onClick={() => setTrainingType(tr.val)}
                    className={`p-3 choice text-left group ${
                      trainingType === tr.val
                        ? "choice-active"
                        : ""
                    }`}
                  >
                    <p className={`text-[13px] font-bold leading-tight ${trainingType === tr.val ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}`}>
                      {t(tr.label.it, tr.label.en)}
                    </p>
                    <p className="text-[13px] text-zinc-600 mt-1 leading-snug">{t(tr.desc.it, tr.desc.en)}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Equipment */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-4">
                {t("Attrezzatura", "Available Equipment")}
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {EQUIPMENT_OPTIONS.map((eq) => (
                  <button
                    key={eq.val}
                    type="button"
                    onClick={() => setEquipment(eq.val)}
                    className={`p-3 choice text-left group ${
                      equipment === eq.val
                        ? "choice-active"
                        : ""
                    }`}
                  >
                    <p className={`text-[13px] font-bold leading-tight ${equipment === eq.val ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}`}>{t(eq.label.it, eq.label.en)}</p>
                    <p className="text-[13px] text-zinc-600 mt-0.5">{t(eq.sub.it, eq.sub.en)}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-4">
                {t("Intensità", "Training Intensity")}
              </label>
              <div className="grid gap-2 sm:grid-cols-3">
                {INTENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIntensity(opt.value)}
                    className={`p-4 choice text-left group ${
                      intensity === opt.value
                        ? "choice-active"
                        : ""
                    }`}
                  >
                    <div className="mb-1">
                      <p className={`text-sm font-bold ${intensity === opt.value ? "text-zinc-900 dark:text-white" : "text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300"}`}>
                        {t(opt.label.it, opt.label.en)}
                      </p>
                    </div>
                    <p className="text-[13px] text-zinc-600 leading-snug">{t(opt.desc.it, opt.desc.en)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      // ─── STEP 4 — OBIETTIVI & FOCUS ──────────────────────────────────
      case 4:
        return (
          <div className="space-y-8 animate-fadeIn">
            <StepTitle title={t("Obiettivi", "Goals")} description={t("Specifica cosa vuoi raggiungere e dove concentrarti", "Specify what you want to achieve and where to focus")} />

            {/* Focus principale */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-5">
                {t("Obiettivo principale", "Main Focus")}
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                {FOCUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setFocus(opt.val)}
                    className={`p-4 choice text-left relative overflow-hidden group ${
                      focus === opt.val ? "choice-active" : ""
                    }`}
                  >
                    <div className="relative z-10">
                      <p className={`text-xs font-bold ${focus === opt.val ? "text-zinc-900 dark:text-white" : "text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"}`}>
                        {t(opt.label.it, opt.label.en)}
                      </p>
                      <p className="text-[13px] text-zinc-600 mt-0.5 leading-snug">{t(opt.desc.it, opt.desc.en)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Body parts focus */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-2">
                {t("Zone del corpo", "Body Areas to Train")}{" "}
                <span className="text-zinc-600 font-normal normal-case ml-1">{t("(opzionale)", "(optional)")}</span>
              </label>
              <p className="text-[13px] text-zinc-600 mb-4">
                {t("Seleziona le aree su cui vuoi concentrarti di più.", "Select the areas you want to focus on most.")}{" "}
                {bodyFocus.length > 0 ? (
                  <span className="text-red-400 font-bold"> {bodyFocus.length} {t("selezionate", "selected")}</span>
                ) : null}
              </p>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {BODY_FOCUS_OPTIONS.map((bf) => {
                  const label = t(bf.label.it, bf.label.en);
                  const active = bodyFocus.includes(label);
                  return (
                    <button
                      key={bf.label.it}
                      type="button"
                      onClick={() => toggleBodyFocus(label)}
                      className={`p-3 choice text-left ${
                        active
                          ? "choice-active text-zinc-900 dark:text-white"
                          : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                      }`}
                    >
                      <p className="text-[13px] font-bold mt-1">{label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Goals */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-2">
                {t("I tuoi obiettivi", "Your Specific Goals")}
              </label>
              <div className="relative">
                <textarea
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  rows={4}
                  placeholder={t("Es. Sbloccare la Planche, aumentare le trazioni senza aiuto, migliorare la resistenza per un trail di 10km...", "E.g. Unlock the Planche, increase unassisted pull-ups, improve endurance for a 10km trail...")}
                  className="input-field px-4 py-3 leading-relaxed resize-none"
                />
                <div className="absolute bottom-3 right-3 text-[13px] text-zinc-700">
                  {goals.length > 0 ? `${goals.length} ${t("caratteri", "characters")}` : ""}
                </div>
              </div>
            </div>

            {/* Injury */}
            <div>
              <label className="block font-medium text-zinc-900 dark:text-white mb-2">
                {t("Infortuni o condizioni mediche", "Medical Conditions or Injuries")}{" "}
                <span className="text-zinc-600 font-normal normal-case ml-1">{t("(opzionale)", "(optional)")}</span>
              </label>
              <div className="relative">
                <textarea
                  value={injury}
                  onChange={(e) => setInjury(e.target.value)}
                  rows={3}
                  placeholder={t("Descrivi eventuali infortuni, limitazioni fisiche, dolori articolari o patologie che dobbiamo considerare...", "Describe any injuries, physical limitations, joint pain or conditions we should consider...")}
                  className="input-field px-4 py-3 leading-relaxed resize-none"
                />
                {injury && (
                  <div className="absolute top-3 right-3 text-amber-500">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                )}
              </div>
              <p className="text-[13px] text-zinc-600 mt-2 flex items-center gap-1.5">
                <Shield className="w-3 h-3" />
                {t("Questi dati vengono inviati al fornitore AI che scrive la scheda. Lascia vuoto se preferisci non condividerli.", "This data is sent to the AI provider that writes the plan. Leave it blank if you prefer not to share it.")}
              </p>
            </div>
          </div>
        );

      // ─── STEP 5 — RIEPILOGO ──────────────────────────────────────────
      case 5:
        return (
          <div className="space-y-6 animate-fadeIn">
            <StepTitle title={t("Riepilogo", "Summary")} description={t("Verifica i dati prima di generare il tuo programma", "Review your data before generating your program")} />

            <dl>
              {[
                [t("Profilo", "Profile"), `${age} ${t("anni", "years")}, ${weight} kg, ${height} cm`],
                [t("Livello", "Level"), `${level}, ${experience} ${t("anni di allenamento", "years of training")}`],
                [t("Frequenza", "Frequency"), `${daysPerWeek} ${t("giorni a settimana", "days a week")}, ${sessionDuration} min`],
                [t("Obiettivo principale", "Main goal"), focus],
                [t("Attrezzatura", "Equipment"), equipment],
                [t("Intensità", "Intensity"), INTENSITY_OPTIONS.filter((o) => o.value === intensity).map((o) => t(o.label.it, o.label.en)).join("")],
                [t("Zone del corpo", "Body areas"), bodyFocus.join(", ")],
                [t("I tuoi obiettivi", "Your goals"), goals],
                [t("Infortuni o condizioni mediche", "Injuries or medical conditions"), injury || t("Nessuna nota: la scheda non avrà adattamenti", "No notes: the plan will have no adaptations")],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="grid gap-1 border-t hairline py-3 sm:grid-cols-[14rem_1fr]">
                    <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
                    <dd className="font-medium text-zinc-900 first-letter:uppercase dark:text-white">{value}</dd>
                  </div>
                ))}
            </dl>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceedStep1 = age && weight && height;
  const canProceedStep2 = true;
  const canProceedStep3 = daysPerWeek >= 2;
  const canProceedStep4 = !!focus.trim();

  const canNext =
    (step === 1 && canProceedStep1) ||
    (step === 2 && canProceedStep2) ||
    (step === 3 && canProceedStep3) ||
    (step === 4 && canProceedStep4);

  // ─── RENDER ────────────────────────────────────────────────────────────
  return (
    <>
      <SEO
        title={t("Crea Programma", "Create Program")}
        description={t("Crea il tuo programma di calisthenics personalizzato con Maxthenics.", "Create your custom calisthenics program with Maxthenics.")}
        keywords={t("creare programma calisthenics, personalizza workout, allenamento personalizzato", "create calisthenics program, customize workout, personalized training")}
      />
      <div className="page-shell relative overflow-hidden px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Page header */}
          <div className="mb-10">
            <PageHeader
              title={editingIndex !== null ? t("Modifica il tuo programma", "Edit your program") : t("Costruisci il tuo programma", "Build your program")}
              description={t("Cinque passaggi: profilo, livello, logistica, obiettivi, riepilogo. Più dettagli dai, più il programma ti somiglia.", "Five steps: profile, level, logistics, goals, summary. The more detail you give, the closer the program fits you.")}
            />
            {/* Avanzamento compatto per mobile: su desktop c'è la colonna laterale */}
            <ol className="grid grid-cols-5 gap-2 mt-8 lg:hidden" aria-label={t("Passaggi", "Steps")}>
              {[1, 2, 3, 4, 5].map((s) => (
                <li key={s} aria-current={s === step ? "step" : undefined} className={`h-1.5 rounded-full transition-smooth ${step >= s ? "bg-red-500" : "bg-zinc-300 dark:bg-zinc-800"}`} />
              ))}
            </ol>
          </div>

          {/* Main layout */}
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* ── LEFT: Wizard ────────────────────────────────── */}
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="card p-6 sm:p-8 md:p-10">

                <form onSubmit={handleSubmit} noValidate>
                  {renderStep()}

                  {/* Progress bar when generating */}
                  <GenerationProgressBar isGenerating={isGenerating} generationProgress={generationProgress} />

                  {/* Action buttons */}
                  <div className="mt-10 flex gap-3">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={prevStep}
                        className="btn-secondary flex-1 py-4"
                      >
                        <ChevronLeft className="w-5 h-5" />
                        {t("Indietro", "Back")}
                      </button>
                    )}
                    {step < totalSteps ? (
                      <button
                        type="button"
                        onClick={nextStep}
                        disabled={!canNext}
                        className="btn-primary flex-1 py-4"
                      >
                        {t("Continua", "Continue")}
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isGenerating}
                        className="btn-primary w-full py-5 text-base"
                      >
                        {isGenerating ? (
                          <>
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            {t("Sto generando", "Generating")}
                          </>
                        ) : (
                          <>
                            {editingIndex !== null ? t("Aggiorna il programma", "Update Program") : t("Genera il programma", "Generate Program")}
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* ── RIGHT: Sidebar ──────────────────────────────── */}
            <div className="lg:col-span-4 xl:col-span-4 space-y-5">
              <StepProgress step={step} setStep={setStep} />
              <StepHint step={step} />
            </div>
          </div>

          {/* ── BOTTOM: Saved Programs ──────────────────────── */}
          <div className="mt-16">
            <SavedProgramsPanel
              programs={programs}
              openExportIdx={openExportIdx}
              setOpenExportIdx={setOpenExportIdx}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleExport={handleExport}
              bodyFocus={bodyFocus}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Create;
