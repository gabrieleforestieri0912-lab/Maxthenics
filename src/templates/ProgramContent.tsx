'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { programData, localizeProgram } from '../data/programs';
import type { PlanDay, PlanEntry, ProgramPlan } from '../data/programPlans';
import { getCurriculum } from '../data/curriculum';
import { localizeList, tr } from '../data/exerciseI18n';
import { getLessonProgress, toggleLessonProgress } from '../lib/lessonProgress';
import Curriculum from '../components/Curriculum';
import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { hasProgramAccess } from '../lib/access';
import { exerciseDatabase, Exercise } from '../data/exercises';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, ChevronRight, Target, Dumbbell, BookOpen, Flame, Zap, Check, GraduationCap } from 'lucide-react';
import SEO from "../components/SEO";

interface ExerciseEntry extends PlanEntry {
  exercise: Exercise;
}

const withExercise = (entries: PlanEntry[]): ExerciseEntry[] =>
  entries.flatMap((entry) => {
    const exercise = exerciseDatabase.find((ex) => ex.id === entry.exerciseId);
    return exercise ? [{ ...entry, exercise }] : [];
  });

// ─── Grip Handle (2x2 dots) ───
const GripHandle: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => (
  <div
    {...props}
    className={`cursor-grab active:cursor-grabbing p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out ${props.className || ''}`}
    onClick={(e) => e.stopPropagation()}
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" className="text-zinc-500">
      <circle cx="3" cy="3" r="1.5" />
      <circle cx="11" cy="3" r="1.5" />
      <circle cx="3" cy="11" r="1.5" />
      <circle cx="11" cy="11" r="1.5" />
    </svg>
  </div>
);

// ─── Workout Table Row ───
interface WorkoutTableProps {
  exercise: ExerciseEntry;
  exerciseIndex: number;
  highlighted?: boolean;
  autoExpand?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  isDragTarget?: boolean;
}

const WorkoutTable: React.FC<WorkoutTableProps> = ({ exercise, exerciseIndex, highlighted = false, autoExpand = false, onDragStart, onDragOver, onDrop, onDragEnd, isDragTarget }) => {
  const [expanded, setExpanded] = useState(autoExpand || highlighted);
  const [wasHighlighted, setWasHighlighted] = useState(highlighted);
  // Adjust state during render when a new highlight arrives (documented React pattern).
  if (wasHighlighted !== highlighted) {
    setWasHighlighted(highlighted);
    if (highlighted) setExpanded(true);
  }
  const rowRef = useRef<HTMLDivElement>(null);
  const { locale, t } = useLanguage();
  const w = exercise;
  const muscles = localizeList(exercise.exercise.muscleGroups.primary, locale);
  const progressions = localizeList(exercise.exercise.progression, locale);

  useEffect(() => {
    if (highlighted) {
      rowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlighted]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: exerciseIndex * 0.04 }}
    >
      <div
        ref={rowRef}
        className={`border-b border-zinc-200 dark:border-white/10 last:border-0 group relative rounded-xl transition-shadow ${isDragTarget ? 'opacity-40' : ''} ${highlighted ? 'ring-2 ring-red-500/60 bg-red-500/[0.04]' : ''}`}
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      >
      <div
        className="p-3 sm:p-4 flex items-center justify-between hover:bg-zinc-900/5 dark:hover:bg-white/5 cursor-pointer transition-colors duration-300 ease-out"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <GripHandle />
          <div className="w-8 h-8 rounded-lg bg-red-600/20 flex items-center justify-center text-red-500 font-bold text-xs">
            {exerciseIndex + 1}
          </div>
          <div>
            <h4 className="font-bold text-zinc-900 dark:text-white text-sm">{tr(exercise.exercise.name, locale)}</h4>
            <p className="text-[10px] text-zinc-500 uppercase">{muscles.join(', ')}</p>
            <p className="sm:hidden text-xs font-bold text-zinc-700 dark:text-zinc-300">{w.sets} × {w.reps}</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-5 text-xs">
          <div className="text-center"><span className="text-zinc-500 block">{t('SERIE', 'SETS')}</span><span className="font-bold text-zinc-900 dark:text-white">{w.sets}</span></div>
          <div className="text-center"><span className="text-zinc-500 block">REP</span><span className="font-bold text-zinc-900 dark:text-white">{w.reps}</span></div>
          <div className="text-center"><span className="text-zinc-500 block">{t('PAUSA', 'REST')}</span><span className="font-bold text-zinc-900 dark:text-white">{w.rest}</span></div>
        </div>
        <ChevronDown size={16} className={`text-zinc-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </div>

      {expanded && (
        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="px-4 pb-4 space-y-2 bg-white dark:bg-zinc-950/30">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3">
            {[
              { label: t('Serie', 'Sets'), val: String(w.sets) },
              { label: t('Ripetizioni o tenuta', 'Reps or hold'), val: w.reps },
              { label: t('Recupero', 'Rest'), val: w.rest },
              { label: 'Tempo', val: w.tempo },
            ].map((cell) => (
              <div key={cell.label} className="rounded-lg bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-white/10 p-3">
                <span className="text-[10px] text-zinc-500 uppercase block mb-1">{cell.label}</span>
                <span className="font-bold text-zinc-900 dark:text-white text-lg">{cell.val}</span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2 p-3 bg-zinc-100 dark:bg-zinc-900/50 rounded-lg">
            <Target size={14} className="text-red-500 mt-0.5 shrink-0" />
            <span className="text-xs text-zinc-600 dark:text-zinc-400">{w.notes}</span>
          </div>
          {progressions.length > 0 && (
            <div className="p-3 bg-zinc-100 dark:bg-zinc-900/50 rounded-lg">
              <span className="text-[10px] text-zinc-500 uppercase block mb-2">
                {t('Progressioni consigliate', 'Recommended progressions')}: {progressions.join(' → ')}
              </span>
            </div>
          )}
        </motion.div>
      )}
      </div>
    </motion.div>
  );
};

// ─── Day Card ───
interface DayCardProps {
  day: PlanDay;
  week: number;
}
const DayCard: React.FC<DayCardProps> = ({ day, week }) => {
  const [expanded, setExpanded] = useState(day.day <= 2);
  const { t } = useLanguage();
  const [exercises, setExercises] = useState(() => withExercise(day.exercises));
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const handleDragStart = (idx: number) => (e: React.DragEvent) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.4';
  };

  const handleDragOver = (idx: number) => (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIdx(idx);
  };

  const handleDrop = (toIdx: number) => (e: React.DragEvent) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === toIdx) return;
    const updated = [...exercises];
    const [moved] = updated.splice(dragIdx, 1);
    updated.splice(toIdx, 0, moved);
    setExercises(updated);
    setDragIdx(null);
    setDragOverIdx(null);
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setDragOverIdx(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden"
    >
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between bg-zinc-100 dark:bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${day.day <= 2 ? 'bg-red-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}>
            {day.day}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-zinc-900 dark:text-white text-sm">{t('Settimana', 'Week')} {week}, {t('Giorno', 'Day').toLowerCase()} {day.day}</h3>
            <p className="text-[10px] text-zinc-500">{day.focus} · {exercises.length} {t('esercizi', 'exercises')}</p>
          </div>
        </div>
        {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </button>

      {expanded && (
        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="divide-y divide-white/5">
          {exercises.map((entry, i) => (
            <div
              key={entry.exerciseId}
              onDragOver={handleDragOver(i)}
              onDrop={handleDrop(i)}
              className={dragOverIdx === i && dragIdx !== i ? 'border-t-2 border-red-500' : ''}
            >
              <WorkoutTable
                exercise={entry}
                exerciseIndex={i}
                onDragStart={handleDragStart(i)}
                onDragOver={handleDragOver(i)}
                onDrop={handleDrop(i)}
                onDragEnd={handleDragEnd}
                isDragTarget={dragIdx === i}
              />
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
};

// ─── Week Tabs ───
interface WeekTabsProps {
  plan: ProgramPlan;
  weekIndex: number;
  setWeekIndex: (idx: number) => void;
}
const WeekTabs: React.FC<WeekTabsProps> = ({ plan, weekIndex, setWeekIndex }) => {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-zinc-700">
      {plan.weeks.map((wk, wi) => (
        <button
          key={wk.week}
          onClick={() => setWeekIndex(wi)}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 ease-out ${
            wi === weekIndex
              ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          {t('S', 'W')}{wk.week}
        </button>
      ))}
    </div>
  );
};

// ─── Main Component ───
interface IProgram { id: number; title: string; level: string; duration?: string; price: number; }

const ProgramContent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'workout' | 'warmup' | 'exercises' | 'lessons'>('lessons');
  const [weekIndex, setWeekIndex] = useState(0);
  const [highlightExercise, setHighlightExercise] = useState<string | null>(null);
  const [lessonDone, setLessonDone] = useState<Set<string>>(new Set());
  const [progressFor, setProgressFor] = useState<string | null>(null);
  const { locale, t } = useLanguage();
  const { user, loading } = useAuth();
  const [loaded, setLoaded] = useState<{ key: string; status: number; plan?: ProgramPlan; lessons?: Record<string, string[]> } | null>(null);

  // La scheda arriva dal server, che controlla l'accesso: nel bundle non c'è
  const planKey = `${id}-${locale}-${user ? 'user' : 'guest'}`;
  useEffect(() => {
    if (loading) return;
    let current = true;
    fetch(`/api/programs/${id}/plan?lang=${locale}`, { credentials: 'include' })
      .then(async (res) => ({ status: res.status, ...(res.ok ? await res.json() : {}) }))
      .catch(() => ({ status: 0 }))
      .then((result) => current && setLoaded({ key: planKey, ...result }));
    return () => { current = false; };
  }, [id, locale, loading, planKey]);

  const allPrograms: IProgram[] = [
    ...programData.workout,
    ...(programData.frontLever || []),
    ...(programData.planche || []),
    ...(programData.skills || []),
  ];
  const rawProgram = allPrograms.find((p) => p.id === parseInt(id || '0'));
  const localized = rawProgram
    ? localizeProgram(rawProgram as unknown as Parameters<typeof localizeProgram>[0], locale)
    : undefined;
  const program = rawProgram
    ? {
        ...rawProgram,
        title: localized!.localizedTitle,
        level: localized!.localizedLevel,
        duration: localized!.localizedDuration,
      }
    : undefined;

  if (!program) {
    return (
      <div className="page-shell flex flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow">404</p>
        <h1 className="page-title mt-3">{t('Programma non trovato', 'Program not found')}</h1>
        <Button to="/programs" className="mt-8">
          <ArrowLeft className="w-4 h-4" />
          {t('Torna ai programmi', 'Back to programs')}
        </Button>
      </div>
    );
  }

  const ready = loaded?.key === planKey ? loaded : null;
  if (!ready?.plan) {
    const locked = !hasProgramAccess(user, program);
    return (
      <div className="page-shell flex flex-col items-center justify-center px-6 text-center">
        <SEO title={program.title} />
        <p className="eyebrow">{program.title}</p>
        {loading || !ready ? (
          <p className="body-copy mt-4" role="status">{t('Caricamento del programma...', 'Loading the program...')}</p>
        ) : locked ? (
          <>
            <h1 className="page-title mt-3">{t('Programma non ancora tuo', 'You don\'t own this program yet')}</h1>
            <p className="body-copy mt-4 max-w-md">
              {user
                ? t('Per aprire schede e lezioni acquistalo o attiva un piano.', 'To open the tables and lessons, buy it or start a plan.')
                : t('Accedi con l\'account con cui lo hai acquistato.', 'Log in with the account you bought it with.')}
            </p>
            <Button to={user ? `/program/${program.id}` : `/login?redirect=/program/${program.id}/content`} className="mt-8">
              {user ? t('Vedi il programma', 'See the program') : t('Accedi', 'Log in')}
            </Button>
          </>
        ) : (
          <>
            <h1 className="page-title mt-3">{t('Non riusciamo a caricarlo', 'We can\'t load it')}</h1>
            <p className="body-copy mt-4 max-w-md">
              {t('Controlla la connessione e riprova. Se succede ancora, scrivici.', 'Check your connection and try again. If it keeps happening, write to us.')}
            </p>
            <Button onClick={() => window.location.reload()} className="mt-8">{t('Riprova', 'Try again')}</Button>
          </>
        )}
      </div>
    );
  }

  const { plan, lessons } = ready;
  const curriculum = getCurriculum(program.id);
  const currentWeek = plan.weeks[weekIndex] || plan.weeks[0];

  // Reload per-program state when navigating between programs (same component instance).
  if (progressFor !== program.id.toString()) {
    setProgressFor(program.id.toString());
    setLessonDone(getLessonProgress(program.id));
    setHighlightExercise(null);
    setWeekIndex(0);
  }
  const { tagline, warmUp, coolDown } = plan;

  // Ogni esercizio una volta sola, con i valori della prima settimana in cui compare
  const programExercises = withExercise(plan.weeks.flatMap((w) => w.days.flatMap((d) => d.exercises))).filter(
    (entry, i, all) => all.findIndex((other) => other.exerciseId === entry.exerciseId) === i,
  );

  return (
    <>
      <SEO
        title={`Programma ${program.title}`}
        description={t(`Visualizza il contenuto del programma ${program.title} su Maxthenics. Esercizi, serie, ripetizioni e progressioni dettagliate.`, `View the ${program.title} program content on Maxthenics. Detailed exercises, sets, reps and progressions.`)}
        keywords={`programma calisthenics ${program.title.toLowerCase()}, workout, esercizi, progressioni`}
      />
      <div className="page-shell px-6 lg:px-8">
        <div className="container-max max-w-5xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <Link to="/programs" className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out font-bold text-sm group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300 ease-out" aria-hidden />
              {t('Torna ai Programmi', 'Back to Programs')}
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">{t('Protocollo di Allenamento', 'Training Protocol')}</p>
              <h1 className="page-title mt-2 text-3xl sm:text-4xl">{program.title}</h1>
              {tagline && <p className="body-copy text-sm mt-2">{tagline}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <span className="meta-mono">{t('Durata', 'Duration')}</span>
                <span className="text-sm font-bold text-zinc-900 dark:text-white">{program.duration || plan.weeks.length + (locale === 'en' ? ' Weeks' : ' Settimane')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="meta-mono">{t('Livello', 'Level')}</span>
                <span className="text-sm font-bold text-zinc-900 dark:text-white">{program.level}</span>
              </div>
            </div>
          </div>

          {/* Week Tabs */}
          {plan.weeks.length > 1 && (
            <div className="mb-8">
              <p className="meta-mono mb-2">{t('Seleziona Settimana', 'Select Week')}</p>
              <WeekTabs plan={plan} weekIndex={weekIndex} setWeekIndex={setWeekIndex} />
            </div>
          )}

          {/* Info Card */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {currentWeek && (
                <div className="card border-red-500/20 bg-red-600/[0.08] p-5">
                  <h3 className="font-bold text-red-400 text-sm mb-2 flex items-center gap-2">
                    <Flame size={16} /> {t('Settimana', 'Week')} {currentWeek.week}: {currentWeek.theme}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm">
                    {currentWeek.note}
                  </p>
                </div>
              )}

              <div className="card p-5">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2"><Target size={16} className="text-red-500" /> {t('Panoramica Settimanale', 'Weekly Overview')}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {currentWeek?.days.map((d) => (
                    <div key={d.day} className={`p-4 rounded-xl border ${d.exercises.length > 0 ? 'bg-zinc-100 dark:bg-zinc-900/50 border-zinc-200 dark:border-white/10' : 'bg-white dark:bg-zinc-950/30 border-zinc-200 dark:border-white/10 opacity-50'}`}>
                      <span className="text-[10px] text-zinc-500 uppercase block mb-1">{t('Giorno', 'Day')} {d.day}</span>
                      <span className="font-bold text-zinc-900 dark:text-white text-sm">{d.focus}</span>
                      <span className="text-[10px] text-zinc-500 block mt-1">{d.exercises.length} {t('esercizi', 'exercises')}</span>
                    </div>
                  )) || null}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2"><BookOpen size={16} className="text-red-500" /> {t('Riscaldamento', 'Warm-up')}</h3>
                <ul className="space-y-2">
                  {warmUp.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="w-6 h-6 rounded-full bg-red-500/10 text-red-500 text-[10px] font-black flex items-center justify-center">{i + 1}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2"><Dumbbell size={16} className="text-red-500" /> {t('Defaticamento', 'Cool-down')}</h3>
                <ul className="space-y-2">
                  {coolDown.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <CheckCircle />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-3 flex items-center gap-2"><Zap size={16} className="text-red-500" /> {t('Info Programma', 'Program Info')}</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-white/10 p-3">
                    <span className="meta-mono block">{t('Durata Totale', 'Total Duration')}</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{program.duration || plan.weeks.length + (locale === 'en' ? ' Weeks' : ' Settimane')}</span>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-white/10 p-3">
                    <span className="meta-mono block">{t('Frequenza', 'Frequency')}</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{plan.weeks[0].days.length} {t('giorni a settimana', 'days a week')}</span>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-white/10 p-3">
                    <span className="meta-mono block">{t('Livello', 'Level')}</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{program.level}</span>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-white/10 p-3">
                    <span className="meta-mono block">{t('Esercizi Totali', 'Total Exercises')}</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{programExercises.length}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'lessons' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <p className="text-xs text-zinc-500 mb-2">
                {t(
                  'Il percorso completo: teoria, tecnica, schede e consigli. Tocca una lezione per aprirla.',
                  'The full journey: theory, technique, plans and tips. Tap a lesson to open it.'
                )}
              </p>
              <Curriculum
                curriculum={curriculum}
                bodies={lessons}
                progress={lessonDone}
                onToggleLesson={(lessonId) =>
                  setLessonDone(toggleLessonProgress(program.id, lessonId))
                }
                onOpenWorkout={() => setActiveTab('workout')}
                onOpenExercise={(exerciseId) => {
                  setActiveTab('exercises');
                  setHighlightExercise(exerciseId ?? null);
                }}
              />
            </motion.div>
          )}

          {activeTab === 'workout' && currentWeek && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <p className="text-xs text-zinc-500 mb-2">
                {t('Settimana', 'Week')} {currentWeek.week} {t('di', 'of')} {plan.weeks.length} · {currentWeek.theme}
              </p>
              <p className="card p-4 text-sm text-zinc-700 dark:text-zinc-300">{currentWeek.note}</p>
              {currentWeek.days.map((day) => (
                <DayCard key={`${currentWeek.week}-${day.day}-${locale}`} day={day} week={currentWeek.week} />
              ))}
            </motion.div>
          )}

          {activeTab === 'warmup' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="bg-white dark:bg-zinc-900/30 border border-red-500/20 p-6 rounded-2xl">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 text-lg flex items-center gap-2"><Flame className="text-red-500" size={20} /> {t('Riscaldamento Pre-Allenamento', 'Pre-Workout Warm-up')}</h3>
                <ul className="space-y-3">
                  {warmUp.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="w-7 h-7 rounded-full bg-red-500/20 text-red-500 text-xs font-black flex items-center justify-center shrink-0">{i + 1}</span>
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white dark:bg-zinc-900/30 border border-green-500/10 p-6 rounded-2xl">
                <h3 className="font-bold text-zinc-900 dark:text-white mb-4 text-lg flex items-center gap-2"><Dumbbell className="text-green-500" size={20} /> {t('Defaticamento Post-Allenamento', 'Post-Workout Cool-down')}</h3>
                <ul className="space-y-3">
                  {coolDown.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <CheckCircle />
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {activeTab === 'exercises' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {programExercises.map((entry, i) => (
                <WorkoutTable
                  key={entry.exerciseId}
                  exercise={entry}
                  exerciseIndex={i}
                  highlighted={highlightExercise === entry.exerciseId}
                  autoExpand={highlightExercise === entry.exerciseId}
                />
              ))}
            </motion.div>
          )}

          {/* Nab Tab Bar */}
          <div className="sticky bottom-0 mt-8 -mx-4 px-4 py-3 bg-zinc-950/90 backdrop-blur-xl border-t border-white/5 flex gap-2 overflow-x-auto">
            {[
              { key: 'lessons' as const, label: t('Lezioni', 'Lessons'), icon: GraduationCap },
              { key: 'workout' as const, label: 'Workout', icon: Dumbbell },
              { key: 'overview' as const, label: t('Panoramica', 'Overview'), icon: BookOpen },
              { key: 'warmup' as const, label: t('Riscaldamento', 'Warm-up'), icon: Flame },
              { key: 'exercises' as const, label: t('Esercizi', 'Exercises'), icon: Target },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 ease-out ${
                  activeTab === tab.key
                    ? 'bg-red-600 text-white'
                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <tab.icon size={13} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

const CheckCircle: React.FC = () => (
  <span className="w-6 h-6 rounded-full bg-green-500/10 flex items-center justify-center shrink-0 mt-0.5">
    <Check size={12} className="text-green-500" />
  </span>
);

export default ProgramContent;
