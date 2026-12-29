import { getAllProgramsList, programData, type ProgramData, type ProgramDataItem } from "../data/programs";
import { loadProfile, saveProfile, type SthenoxEquipment } from "./sthenox";

/**
 * Onboarding post-accesso.
 * Le risposte restano sul dispositivo (localStorage): precompilano il generatore AI (/create)
 * e il profilo del coach Sthenox. Il flag "completato" è per account (chiave: email).
 */

export type OnboardingGoal = "skills" | "forza" | "ipertrofia" | "dimagrimento" | "resistenza" | "mobilita";
export type OnboardingLevel = "principiante" | "intermedio" | "avanzato";
export type OnboardingEquipment = "nessuna" | "sbarra" | "base" | "completo";

export interface OnboardingAnswers {
  goal: OnboardingGoal;
  level: OnboardingLevel;
  equipment: OnboardingEquipment;
  daysPerWeek: number;
  injuries: string;
}

const PREFS_KEY = "maxthenics_prefs_v1";
const DONE_KEY = "maxthenics_onboarded_v1";

export const DEFAULT_ANSWERS: OnboardingAnswers = {
  goal: "forza",
  level: "principiante",
  equipment: "sbarra",
  daysPerWeek: 3,
  injuries: "",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage pieno o bloccato: l'onboarding verrà riproposto, nessun dato perso lato server */
  }
}

export function loadPrefs(): OnboardingAnswers | null {
  const prefs = readJson<Partial<OnboardingAnswers> | null>(PREFS_KEY, null);
  return prefs && typeof prefs === "object" ? { ...DEFAULT_ANSWERS, ...prefs } : null;
}

export function isOnboarded(accountKey: string | undefined | null): boolean {
  if (!accountKey) return true; // senza account non c'è nulla da proporre
  return readJson<string[]>(DONE_KEY, []).includes(accountKey.toLowerCase());
}

function markOnboarded(accountKey: string) {
  const done = new Set(readJson<string[]>(DONE_KEY, []));
  done.add(accountKey.toLowerCase());
  writeJson(DONE_KEY, [...done]);
}

const EQUIPMENT_TIER: Record<OnboardingEquipment, SthenoxEquipment> = {
  nessuna: "Zero",
  sbarra: "Base",
  base: "Base",
  completo: "Elite",
};

export function completeOnboarding(accountKey: string, answers: OnboardingAnswers) {
  writeJson(PREFS_KEY, answers);
  saveProfile({
    ...loadProfile(),
    level: answers.level,
    goal: answers.goal,
    equipment: EQUIPMENT_TIER[answers.equipment],
    injuries: answers.injuries.trim() || undefined,
  });
  markOnboarded(accountKey);
}

export function skipOnboarding(accountKey: string) {
  markOnboarded(accountKey);
}

/** Dove mandare l'utente subito dopo l'accesso. */
export function postAuthPath(accountKey: string | undefined | null, next = "/"): string {
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  if (safeNext.startsWith("/welcome")) return safeNext; // già diretto all'onboarding: niente loop
  if (isOnboarded(accountKey)) return safeNext;
  return safeNext === "/" ? "/welcome" : `/welcome?next=${encodeURIComponent(safeNext)}`;
}

/** Sanifica ?next= per evitare redirect verso altri domini. */
export function safeNextPath(raw: string | null): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/welcome") ? raw : "/dashboard";
}

const NEXT_KEY = "maxthenics_next_v1";

/** Con Google si esce dal sito: la destinazione aspetta qui il ritorno su /auth/callback. */
export function rememberNextPath(next: string | null | undefined) {
  try {
    if (next) sessionStorage.setItem(NEXT_KEY, next);
    else sessionStorage.removeItem(NEXT_KEY);
  } catch {
    /* storage bloccato: dopo l'accesso si va alla dashboard */
  }
}

export function recallNextPath(): string {
  try {
    return safeNextPath(sessionStorage.getItem(NEXT_KEY));
  } catch {
    return "/dashboard";
  }
}

const LEVEL_MATCH: Record<OnboardingLevel, string[]> = {
  principiante: ["principiante"],
  intermedio: ["intermedio"],
  avanzato: ["avanzato", "elite"],
};

/** Programma del catalogo più vicino alle risposte: categoria dall'obiettivo, poi livello. */
export function recommendProgram(answers: OnboardingAnswers, data: ProgramData = programData): ProgramDataItem | null {
  const pool =
    answers.goal === "skills"
      ? [...data.skills, ...data.frontLever, ...data.planche]
      : data.workout.length
        ? data.workout
        : getAllProgramsList(data);
  const levels = LEVEL_MATCH[answers.level];
  return (
    pool.find((p) => levels.includes(p.level.toLowerCase())) ??
    getAllProgramsList(data).find((p) => levels.includes(p.level.toLowerCase())) ??
    pool[0] ??
    null
  );
}
