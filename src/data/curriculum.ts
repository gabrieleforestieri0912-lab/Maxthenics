// Indice delle lezioni di ogni programma: titoli e descrizioni, visibili a tutti.
// Il testo delle lezioni sta in programLessons.ts e arriva solo a chi ha accesso.
import { exerciseDatabase } from './exercises';
import { tr } from './exerciseI18n';

export type LessonKind =
  | 'intro'
  | 'theory'
  | 'anatomy'
  | 'technique'
  | 'plan'
  | 'workout'
  | 'exercise'
  | 'tips';

export interface Lesson {
  id: string;
  kind: LessonKind;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  /** Watchable without owning the program (used by the sales-page preview). */
  freePreview?: boolean;
  /** Deep link into the member-area exercise library (when known). */
  exerciseId?: string;
}

export interface CurriculumSection {
  id: string;
  title: string;
  titleEn: string;
  lessons: Lesson[];
}

export interface CurriculumHighlight {
  icon: 'workouts' | 'exercises' | 'theory';
  text: string;
  textEn: string;
}

export interface ProgramCurriculum {
  programId: number;
  sections: CurriculumSection[];
  highlights: CurriculumHighlight[];
  totalLessons: number;
}

// Durata e sedute: programPlans.test.ts controlla che coincidano con le schede
export const PROGRAM_WEEKS: Record<number, number> = {
  101: 4, 102: 3, 103: 6,
  201: 8, 202: 10, 203: 12,
  301: 8, 302: 10, 303: 14,
  401: 8, 402: 10, 403: 12, 404: 6, 405: 12, 406: 12, 407: 12,
};

export const sessionsPerWeek = (programId: number) => (programId === 406 ? 5 : 4);

// ─── Skill focus per program (drives lesson titles) ───
interface SkillMeta {
  skill1: string; skill1En: string;
  skill2: string; skill2En: string;
  /** Altre skill del programma, oltre alle prime due: [it, en] */
  more?: [string, string][];
  exerciseIds: string[];
}

const SKILL_META: Record<number, SkillMeta> = {
  101: {
    skill1: 'Piegamenti', skill1En: 'Push-ups',
    skill2: 'Trazioni', skill2En: 'Pull-ups',
    exerciseIds: ['sk-050', 'bw-002', 'bw-003', 'sk-018'],
  },
  102: {
    skill1: 'Hollow Body', skill1En: 'Hollow Body',
    skill2: 'Plank avanzato', skill2En: 'Advanced Plank',
    exerciseIds: ['bw-003', 'bw-034', 'bw-035', 'sk-026'],
  },
  103: {
    skill1: 'Trazioni', skill1En: 'Pull-ups',
    skill2: 'Dip alle parallele', skill2En: 'Parallel-bar Dips',
    exerciseIds: ['bw-004', 'bw-001', 'bw-027', 'sk-018'],
  },
  201: {
    skill1: 'Front Lever', skill1En: 'Front Lever',
    skill2: 'Trazioni zavorrate', skill2En: 'Weighted Pull-ups',
    exerciseIds: ['bw-008', 'bw-008-adv', 'sk-011', 'bw-004'],
  },
  202: {
    skill1: 'Straddle Front Lever', skill1En: 'Straddle Front Lever',
    skill2: 'Muscle-Up', skill2En: 'Muscle-Up',
    exerciseIds: ['bw-009', 'bw-008-one-leg', 'sk-013', 'bw-014'],
  },
  203: {
    skill1: 'Full Front Lever', skill1En: 'Full Front Lever',
    skill2: 'Muscle-Up', skill2En: 'Muscle-Up',
    exerciseIds: ['bw-009-full', 'bw-030', 'sk-015', 'bw-014'],
  },
  301: {
    skill1: 'Tuck Planche', skill1En: 'Tuck Planche',
    skill2: 'Planche Lean', skill2En: 'Planche Lean',
    exerciseIds: ['sk-001', 'sk-002', 'bw-010', 'sk-017'],
  },
  302: {
    skill1: 'Straddle Planche', skill1En: 'Straddle Planche',
    skill2: 'Planche Push-up', skill2En: 'Planche Push-ups',
    exerciseIds: ['sk-004', 'sk-006', 'bw-011', 'sk-005'],
  },
  303: {
    skill1: 'Full Planche', skill1En: 'Full Planche',
    skill2: 'Planche Push-up', skill2En: 'Planche Push-ups',
    exerciseIds: ['sk-008', 'bw-011', 'sk-010', 'bw-024'],
  },
  401: {
    skill1: 'Handstand libera', skill1En: 'Freestanding Handstand',
    skill2: 'Handstand Push-up', skill2En: 'Handstand Push-ups',
    exerciseIds: ['sk-037', 'sk-039', 'bw-012', 'bw-024'],
  },
  402: {
    skill1: 'Back Lever', skill1En: 'Back Lever',
    skill2: 'German Hang', skill2En: 'German Hang',
    exerciseIds: ['bw-020-german', 'bw-020-tuck', 'sk-022', 'bw-020'],
  },
  403: {
    skill1: 'Human Flag', skill1En: 'Human Flag',
    skill2: 'Maltese', skill2En: 'Maltese',
    exerciseIds: ['bw-019', 'sk-023', 'sk-019', 'sk-046'],
  },
  404: {
    skill1: 'Dragon Flag', skill1En: 'Dragon Flag',
    skill2: 'Front Lever', skill2En: 'Front Lever',
    exerciseIds: ['bw-018-tuck', 'sk-025', 'sk-024', 'bw-018'],
  },
  405: {
    skill1: 'Prehab spalle', skill1En: 'Shoulder prehab',
    skill2: 'Prehab gomiti e polsi', skill2En: 'Elbow & wrist prehab',
    exerciseIds: ['sk-020', 'sk-034', 'sk-035', 'bw-026'],
  },
  406: {
    skill1: 'Ipertrofia Push', skill1En: 'Push hypertrophy',
    skill2: 'Ipertrofia Pull', skill2En: 'Pull hypertrophy',
    exerciseIds: ['bw-027', 'bw-004', 'sk-029', 'bw-024'],
  },
  407: {
    skill1: 'Support agli anelli', skill1En: 'Ring Support',
    skill2: 'L-sit agli anelli', skill2En: 'Ring L-sit',
    more: [['Muscle-up agli anelli', 'Ring Muscle-up'], ['Iron Cross', 'Iron Cross']],
    exerciseIds: ['ring-002', 'ring-008', 'ring-006', 'ring-012', 'ring-013', 'ring-014', 'ring-015', 'ring-017'],
  },
};

const DEFAULT_META: SkillMeta = SKILL_META[101]!;

export const getSkillNames = (programId: number) => SKILL_META[programId] ?? DEFAULT_META;

// ─── Curriculum builder ───
export function getCurriculum(programId: number): ProgramCurriculum {
  const meta = getSkillNames(programId);
  const weeks = PROGRAM_WEEKS[programId] ?? 8;
  const sessions = sessionsPerWeek(programId);
  const routines = weeks * sessions;
  const { skill1, skill1En, skill2, skill2En, more = [] } = meta;

  const sections: CurriculumSection[] = [
    {
      id: 'intro',
      title: 'Introduzione',
      titleEn: 'Introduction',
      lessons: [
        {
          id: `${programId}-l01`, kind: 'intro',
          title: 'Benvenuto nel programma', titleEn: 'Welcome to the program',
          description: 'Panoramica del percorso, obiettivi e come ottenere il massimo da ogni settimana.',
          descriptionEn: 'Program overview, goals and how to get the most out of every week.',
          freePreview: true,
        },
        {
          id: `${programId}-l02`, kind: 'intro',
          title: 'Come funziona il programma', titleEn: 'How the program works',
          description: 'Struttura delle settimane, giorni di allenamento, riscaldamento e progressione dei carichi.',
          descriptionEn: 'Week structure, training days, warm-up and load progression.',
          freePreview: true,
        },
      ],
    },
    {
      id: 'theory',
      title: 'Come funziona teoricamente?',
      titleEn: 'How does it work theoretically?',
      lessons: [
        {
          id: `${programId}-l03`, kind: 'theory',
          title: 'Cosa genera progresso ed evoluzione', titleEn: 'What causes progress and evolution',
          description: 'Sovraccarico progressivo, specificità e continuità: i tre principi che guidano ogni adattamento.',
          descriptionEn: 'Progressive overload, specificity and consistency: the three principles behind every adaptation.',
        },
        {
          id: `${programId}-l04`, kind: 'theory',
          title: 'Come crescere e come sbloccare le skill', titleEn: 'How to gain muscle & master skills',
          description: 'Ipertrofia e apprendimento motorio: volumi, intensità e densità per massa e skill.',
          descriptionEn: 'Hypertrophy and motor learning: volume, intensity and density for mass and skills.',
        },
        {
          id: `${programId}-l06`, kind: 'theory',
          title: 'RIR, autoregolazione e diario', titleEn: 'RIR, autoregulation & logging',
          description: 'Usare il margine a fine serie per adattare la seduta e segnare i progressi.',
          descriptionEn: 'Using reps in reserve to adapt each session and log progress.',
        },
      ],
    },
    {
      id: 'anatomy',
      title: 'Anatomia & Biomeccanica',
      titleEn: 'Anatomy & Biomechanics',
      lessons: [
        {
          id: `${programId}-l08`, kind: 'anatomy',
          title: 'Muscoli e leve', titleEn: 'Muscles and levers',
          description: `Muscoli e leve di ${[skill1, skill2, ...more.map(([it]) => it)].join(', ').replace(/, ([^,]*)$/, ' e $1')}.`,
          descriptionEn: `Muscles and levers of ${[skill1En, skill2En, ...more.map(([, en]) => en)].join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
        },
        {
          id: `${programId}-l09`, kind: 'anatomy',
          title: 'Leve, genetica e differenze individuali', titleEn: 'Levers, genetics & individual differences',
          description: 'Perché la stessa skill è più facile o difficile in base ad antropometria ed esperienza.',
          descriptionEn: 'Why the same skill feels easier or harder depending on anthropometry and background.',
        },
      ],
    },
    {
      id: 'technique',
      title: 'Impara le esecuzioni tecniche',
      titleEn: 'Learn the technical executions',
      lessons: [
        {
          id: `${programId}-l10`, kind: 'technique',
          title: `Tecnica: ${skill1}`, titleEn: `${skill1En} technique`,
          description: `Setup, esecuzione e respirazione per ${skill1}, passo dopo passo.`,
          descriptionEn: `Setup, execution and breathing for the ${skill1En}, step by step.`,
        },
        {
          id: `${programId}-l11`, kind: 'technique',
          title: `Tecnica: ${skill2}`, titleEn: `${skill2En} technique`,
          description: `Setup, esecuzione e respirazione per ${skill2}, passo dopo passo.`,
          descriptionEn: `Setup, execution and breathing for ${skill2En}, step by step.`,
        },
        ...more.map(([it, en], i) => ({
          id: `${programId}-l11-${i + 3}`, kind: 'technique' as const,
          title: `Tecnica: ${it}`, titleEn: `${en} technique`,
          description: `Setup, esecuzione e respirazione per ${it}, passo dopo passo.`,
          descriptionEn: `Setup, execution and breathing for ${en}, step by step.`,
        })),
        {
          id: `${programId}-l12`, kind: 'technique',
          title: 'Errori comuni e correzioni', titleEn: 'Common mistakes & fixes',
          description: 'Gli errori più frequenti, come riconoscerli e come correggerli.',
          descriptionEn: 'The most frequent mistakes, how to spot them and how to fix them.',
        },
      ],
    },
    {
      id: 'plan',
      title: 'Qual è il piano?',
      titleEn: "What's the plan?",
      lessons: [
        {
          id: `${programId}-l13`, kind: 'plan',
          title: 'Quali sono i metodi migliori?', titleEn: 'What are the best methods?',
          description: 'Isometrie, eccentriche, zavorre e volume: quando usare ciascun metodo.',
          descriptionEn: 'Isometrics, eccentrics, added load and volume: when to use each method.',
        },
        {
          id: `${programId}-l14`, kind: 'plan',
          title: `Progressioni: ${skill1}`, titleEn: `${skill1En} progressions`,
          description: `La scala completa delle propedeutiche verso ${skill1}: quando avanzare e quando fermarsi.`,
          descriptionEn: `The full progression ladder to the ${skill1En}: when to move up and when to hold.`,
        },
        {
          id: `${programId}-l15`, kind: 'plan',
          title: `Progressioni: ${skill2}`, titleEn: `${skill2En} progressions`,
          description: `La scala completa delle propedeutiche verso ${skill2}: standard e test di passaggio.`,
          descriptionEn: `The full progression ladder to ${skill2En}: standards and gate tests.`,
        },
        ...more.map(([it, en], i) => ({
          id: `${programId}-l15-${i + 3}`, kind: 'plan' as const,
          title: `Progressioni: ${it}`, titleEn: `${en} progressions`,
          description: `La scala completa delle propedeutiche verso ${it}: quando avanzare e quando fermarsi.`,
          descriptionEn: `The full progression ladder to ${en}: when to move up and when to hold.`,
        })),
        {
          id: `${programId}-l16`, kind: 'plan',
          title: 'Come strutturare ogni seduta', titleEn: 'How to structure each session',
          description: 'Ordine degli esercizi, riscaldamento specifico, lavoro principale e defaticamento.',
          descriptionEn: 'Exercise order, specific warm-up, main work and cool-down.',
        },
        {
          id: `${programId}-l17`, kind: 'plan',
          title: 'Scarico, recupero e prevenzione', titleEn: 'Deload, recovery & prevention',
          description: 'Settimane di scarico, sonno, gestione dei fastidi e segnali di sovraccarico.',
          descriptionEn: 'Deload weeks, sleep, managing niggles and overreaching signals.',
        },
      ],
    },
    {
      id: 'workouts',
      title: 'I miei piani di allenamento per te',
      titleEn: 'My workout plans for you',
      lessons: [
        {
          id: `${programId}-l18`, kind: 'workout',
          title: 'Scegli il tuo punto di partenza', titleEn: 'Choose your starting point',
          description: 'Come sono divise le schede e quale variante usare il primo giorno.',
          descriptionEn: 'How the tables are organized and which variation to use on day one.',
        },
        {
          id: `${programId}-l19`, kind: 'workout',
          title: 'Fase di accumulo', titleEn: 'Accumulation phase',
          description: 'Come leggere e far crescere le schede della prima fase.',
          descriptionEn: 'How to read and progress the first-phase tables.',
        },
        ...(weeks >= 6 ? [{
          id: `${programId}-l20`, kind: 'workout' as const,
          title: 'Fase di intensificazione', titleEn: 'Intensification phase',
          description: 'Varianti più difficili: quando usarle e quando tornare indietro.',
          descriptionEn: 'Harder variations: when to use them and when to step back.',
        }] : []),
        ...(weeks >= 10 ? [{
          id: `${programId}-l21`, kind: 'workout' as const,
          title: 'Fase di picco', titleEn: 'Peak phase',
          description: 'Intensità alta, poco volume e test finale.',
          descriptionEn: 'High intensity, low volume and the final test.',
        }] : []),
        {
          id: `${programId}-l22`, kind: 'workout',
          title: 'Come gestire la settimana', titleEn: 'How to manage your weekly schedule',
          description: `Distribuire le ${sessions} sedute nella settimana, giorni di riposo e attività leggere.`,
          descriptionEn: `Fitting the ${sessions} sessions into your week, rest days and light activity.`,
        },
      ],
    },
    {
      id: 'videos',
      title: 'Tecnica degli esercizi',
      titleEn: 'Exercise technique',
      lessons: meta.exerciseIds.map((exerciseId, i) => {
        const name = exerciseDatabase.find((e) => e.id === exerciseId)!.name;
        return {
          id: `${programId}-v${i + 1}`,
          kind: 'exercise' as const,
          title: name,
          titleEn: tr(name, 'en'),
          description: `Muscoli coinvolti, varianti e progressione di ${name}.`,
          descriptionEn: `Muscles involved, variations and progression of ${tr(name, 'en')}.`,
          exerciseId,
        };
      }),
    },
    {
      id: 'tips',
      title: 'Consigli pratici',
      titleEn: 'Practical tips',
      lessons: [
        {
          id: `${programId}-t1`, kind: 'tips',
          title: `Consigli per ${skill1}`, titleEn: `Tips for ${skill1En}`,
          description: 'I trucchi pratici per lavorare meglio sulla skill.',
          descriptionEn: 'The practical tricks to work better on the skill.',
        },
        {
          id: `${programId}-t2`, kind: 'tips',
          title: 'Tocca a te: test e prossimi passi', titleEn: 'Your turn: test & next steps',
          description: 'Come testare i progressi, quando passare al programma successivo e come continuare.',
          descriptionEn: 'How to test progress, when to move to the next program and how to continue.',
        },
      ],
    },
  ];

  const allLessons = sections.flatMap((s) => s.lessons);
  const highlights: CurriculumHighlight[] = [
    {
      icon: 'workouts',
      text: `${routines} sedute in ${weeks} settimane`,
      textEn: `${routines} sessions over ${weeks} weeks`,
    },
    {
      icon: 'exercises',
      text: 'Schede degli esercizi con varianti e progressioni',
      textEn: 'Exercise sheets with variations and progressions',
    },
    {
      icon: 'theory',
      text: 'Spiegazioni tecniche, biomeccaniche e anatomiche',
      textEn: 'Technical, biomechanical and anatomical explanations',
    },
  ];

  return {
    programId,
    sections,
    highlights,
    totalLessons: allLessons.length,
  };
}
