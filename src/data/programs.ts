export type Locale = 'it' | 'en';

export interface ProgramDataItem {
  id: number;
  title: string;
  description: string;
  price: number;
  level: string;
  image: string;
  features: string[];
  duration: string;
  intensity: string;
  stripePriceId?: string;
  // ── English translations (progressive enhancement: UI falls back to IT) ──
  titleEn?: string;
  descriptionEn?: string;
  levelEn?: string;
  featuresEn?: string[];
  durationEn?: string;
  intensityEn?: string;
}

export interface ProgramData {
  workout: ProgramDataItem[];
  frontLever: ProgramDataItem[];
  planche: ProgramDataItem[];
  skills: ProgramDataItem[];
}

export type ProgramCategory = keyof ProgramData;

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
  'workout',
  'frontLever',
  'planche',
  'skills',
];

export interface LocalizedProgram extends ProgramDataItem {
  locale: Locale;
  localizedTitle: string;
  localizedDescription: string;
  localizedLevel: string;
  localizedFeatures: string[];
  localizedDuration: string;
  localizedIntensity: string;
}

/** Return the display strings for a program in the requested locale (fallback IT). */
export function localizeProgram(program: ProgramDataItem, locale: Locale): LocalizedProgram {
  const isEn = locale === 'en';
  return {
    ...program,
    locale,
    localizedTitle: isEn ? (program.titleEn ?? program.title) : program.title,
    localizedDescription: isEn ? (program.descriptionEn ?? program.description) : program.description,
    localizedLevel: isEn ? (program.levelEn ?? program.level) : program.level,
    localizedFeatures: isEn ? (program.featuresEn ?? program.features) : program.features,
    localizedDuration: isEn ? (program.durationEn ?? program.duration) : program.duration,
    localizedIntensity: isEn ? (program.intensityEn ?? program.intensity) : program.intensity,
  };
}

export function getAllProgramsList(data: ProgramData = programData): ProgramDataItem[] {
  return PROGRAM_CATEGORIES.flatMap((c) => data[c] ?? []);
}

export function getProgramByIdList(
  id: string | number,
  data: ProgramData = programData,
): ProgramDataItem | undefined {
  const numeric = typeof id === 'number' ? id : parseInt(id, 10);
  return getAllProgramsList(data).find((p) => p.id === numeric);
}

export const programData: ProgramData = {
  workout: [
    {
      id: 101,
      title: 'Attivazione Metabolica & Neurale',
      titleEn: 'Metabolic & Neural Activation',
      description: 'Protocollo di attivazione metabolica e neurale. Ottimizzazione delle catene cinetiche attraverso movimenti ad alta tensione.',
      descriptionEn: 'Metabolic and neural activation protocol. Optimization of kinetic chains through high-tension movements.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs.jpg',
      features: [
        'Preparazione Neurale',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Neural Preparation',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '4 Settimane',
      durationEn: '4 Weeks',
      intensity: 'Bassa/Media',
      intensityEn: 'Low/Medium',
    },
    {
      id: 102,
      title: 'Stabilità Strutturale del Core',
      titleEn: 'Structural Core Stability',
      description: 'Analisi biomeccanica della stabilità del core. Integrazione dei muscoli profondi per una base di forza indistruttibile.',
      descriptionEn: 'Biomechanical analysis of core stability. Deep-muscle integration for an unbreakable strength base.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/motor-unit-recruitment.png',
      features: [
        'Stabilità Bio-Core',
        'Tecniche di Respirazione',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Bio-Core Stability',
        'Breathing Techniques',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '3 Settimane',
      durationEn: '3 Weeks',
      intensity: 'Alta',
      intensityEn: 'High',
    },
    {
      id: 103,
      title: 'Biomeccanica Fondamentale',
      titleEn: 'Fundamental Biomechanics',
      description: 'La scomposizione tecnica dei tre pilastri: Trazioni, Piegamenti e Dip. Focus sulla longevità articolare.',
      descriptionEn: 'Technical breakdown of the three pillars: Pull-ups, Push-ups and Dips. Focus on joint longevity.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/motor-unit-recruitment.png',
      features: [
        'Basi Biomeccaniche',
        'Prevenzione Infortuni',
        'Propedeutiche Analitiche',
        'Guida Riscaldamento',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Biomechanical Foundations',
        'Injury Prevention',
        'Analytical Progressions',
        'Warm-up Guide',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '6 Settimane',
      durationEn: '6 Weeks',
      intensity: 'Media',
      intensityEn: 'Medium',
    },
  ],
  frontLever: [
    {
      id: 201,
      title: 'Retrazione & Depressione Scapolare',
      titleEn: 'Scapular Retraction & Depression',
      description: 'Sviluppo della forza specifica dei retrattori scapolari. La base bioenergetica per il Front Lever.',
      descriptionEn: 'Development of specific scapular-retractor strength. The bioenergetic foundation for the Front Lever.',
      price: 49,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/front-lever.jpg',
      features: [
        'Forza Scapolare',
        'Propedeutiche FL',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Scapular Strength',
        'Front Lever Progressions',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '8 Settimane',
      durationEn: '8 Weeks',
      intensity: 'Alta',
      intensityEn: 'High',
    },
    {
      id: 202,
      title: 'Dinamiche Straddle Lever',
      titleEn: 'Straddle Lever Dynamics',
      description: 'Transizione avanzata verso la leva completa. Eccentriche lente, tenute isometriche e progressioni basate sull\'RPE.',
      descriptionEn: 'Advanced transition to the full lever. Slow eccentrics, isometric holds and RPE-based progressions.',
      price: 79,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/front-lever-touch.jpg',
      features: [
        'Progressioni Straddle',
        'Esercizi Complementari',
        'Piano di Recupero',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Straddle Progressions',
        'Accessory Exercises',
        'Recovery Plan',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '10 Settimane',
      durationEn: '10 Weeks',
      intensity: 'Molto Alta',
      intensityEn: 'Very High',
    },
    {
      id: 203,
      title: 'Meccanica di Trazione Elite',
      titleEn: 'Elite Pulling Mechanics',
      description: 'Il culmine della forza di trazione. Full Front Lever e ottimizzazione del reclutamento delle unità motorie.',
      descriptionEn: 'The pinnacle of pulling strength. Full Front Lever and motor-unit recruitment optimization.',
      price: 129,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/one-arm-front-lever.jpg',
      features: [
        'Mastery Full FL',
        'Pull-ups in FL',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Full Front Lever Mastery',
        'Pull-ups in Front Lever',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Elite',
      intensityEn: 'Elite',
    },
  ],
  planche: [
    {
      id: 301,
      title: 'Protrazione & Resilienza Polsi',
      titleEn: 'Protraction & Wrist Resilience',
      description: 'Condizionamento specifico dei serrati anteriori e resilienza tendinea dei polsi. Fondamenta per la spinta.',
      descriptionEn: 'Specific conditioning of the serratus anterior and tendon resilience of the wrists. The foundation of pushing strength.',
      price: 59,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/undulating-periodization.png',
      features: [
        'Rinforzo Polsi',
        'Lean & Tuck Planche',
        'Mobilità Spalle',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Wrist Strengthening',
        'Lean & Tuck Planche',
        'Shoulder Mobility',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '8 Settimane',
      durationEn: '8 Weeks',
      intensity: 'Alta',
      intensityEn: 'High',
    },
    {
      id: 302,
      title: 'Periodizzazione Ipertrofica Push',
      titleEn: 'Hypertrophic Push Periodization',
      description: 'Dalla Tuck alla Straddle. Periodizzazione ondulata per il volume specifico e la forza esplosiva.',
      descriptionEn: 'From Tuck to Straddle. Undulating periodization for specific volume and explosive strength.',
      price: 89,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/linear-periodization.png',
      features: [
        'Straddle Planche',
        'Condizionamento Tendineo',
        'Metodi di Intensità',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Straddle Planche',
        'Tendon Conditioning',
        'Intensity Methods',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '10 Settimane',
      durationEn: '10 Weeks',
      intensity: 'Molto Alta',
      intensityEn: 'Very High',
    },
    {
      id: 303,
      title: 'Bio-Ottimizzazione Full Planche',
      titleEn: 'Full Planche Bio-Optimization',
      description: 'Dominio totale della gravità. Full Planche analizzata attraverso la scomposizione dei momenti di forza.',
      descriptionEn: 'Total mastery of gravity. Full Planche analyzed through torque breakdown.',
      price: 149,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/programs.jpg',
      features: [
        'Full Planche',
        'Planche Pushups',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Full Planche',
        'Planche Push-ups',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '14 Settimane',
      durationEn: '14 Weeks',
      intensity: 'Elite',
      intensityEn: 'Elite',
    },
  ],
  skills: [
    {
      id: 401,
      title: 'Handstand Mastery — Inversione di Gravità',
      titleEn: 'Handstand Mastery — Defying Gravity',
      description: 'Un percorso per imparare l\'handstand libero. Dalla preparazione dei polsi alla walk progressiva e alle HSPU. Ogni movimento è analizzato fase per fase.',
      descriptionEn: 'A path to learn the freestanding handstand. From wrist preparation to progressive walks and HSPUs. Every movement is analyzed phase by phase.',
      price: 79,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs.jpg',
      features: [
        'Handstand Libera Senza Parete',
        'Handstand Push-up (HSPU)',
        'Mobilità di Spalle & Polsi',
        'Piano di Riscaldamento Specifico',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Freestanding Handstand Without Wall',
        'Handstand Push-up (HSPU)',
        'Shoulder & Wrist Mobility',
        'Specific Warm-up Plan',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '8 Settimane',
      durationEn: '8 Weeks',
      intensity: 'Molto Alta',
      intensityEn: 'Very High',
    },
    {
      id: 402,
      title: 'Back Lever & German Hang — Decompressione Spinale',
      titleEn: 'Back Lever & German Hang — Spinal Decompression',
      description: 'Il programma che completa la catena posteriore. Dal German Hang al Full Back Lever, con focus sulla salute della spalla e il riequilibrio tra catena anteriore e posteriore.',
      descriptionEn: 'The program that completes the posterior chain. From German Hang to Full Back Lever, with a focus on shoulder health and rebalancing the anterior and posterior chains.',
      price: 89,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/front-lever.jpg',
      features: [
        'German Hang → Tuck → Straddle → Full Back Lever',
        'Rinforzo di Trapezio & Romboidi (postura)',
        'Progressioni RPE-Based per catena posteriore',
        'Prehab Shoulder Flow incluso',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'German Hang → Tuck → Straddle → Full Back Lever',
        'Trapezius & Rhomboid Strengthening (posture)',
        'RPE-Based Progressions for the Posterior Chain',
        'Prehab Shoulder Flow Included',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '10 Settimane',
      durationEn: '10 Weeks',
      intensity: 'Molto Alta',
      intensityEn: 'Very High',
    },
    {
      id: 403,
      title: 'Human Flag & Maltese — Dominanza Orizzontale',
      titleEn: 'Human Flag & Maltese — Horizontal Dominance',
      description: 'Forza laterale per la Human Flag e lavoro di base verso la Maltese, una delle skill più dure in assoluto: qui costruisci le fondamenta, non la tenuta completa.',
      descriptionEn: 'Lateral strength for the Human Flag and groundwork toward the Maltese, one of the hardest skills there is: here you build the foundations, not the full hold.',
      price: 169,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/one-arm-front-lever.jpg',
      features: [
        'Tuck → Straddle → Full Human Flag',
        'Lavoro di base verso la Maltese',
        'Rinforzo Cuffia dei Rotatori & Fasci Posteriori',
        'Periodizzazione 3-Phase per 3-5 secondi hold',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Tuck → Straddle → Full Human Flag',
        'Groundwork toward the Maltese',
        'Rotator Cuff & Posterior Chain Strengthening',
        '3-Phase Periodization for 3–5 Second Holds',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Elite',
      intensityEn: 'Elite',
    },
    {
      id: 404,
      title: 'Dragon Flag — Corazza del Core',
      titleEn: 'Dragon Flag — Core Armor',
      description: 'Il programma strutturato per padroneggiare la Dragon Flag di Bruce Lee. Tuck → Advanced Tuck → Straddle → Full. Costruisci il core più resistente della tua vita.',
      descriptionEn: 'The structured program to master the Bruce Lee Dragon Flag. Tuck → Advanced Tuck → Straddle → Full. Build the most resilient core of your life.',
      price: 49,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/undulating-periodization.png',
      features: [
        'Tutta la scala della Dragon Flag',
        'Core Stability Eccentrica Controllata',
        'Integrazione con Front Lever & Pull-up',
        'Warm-up & Prehab Flow incluso',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'The Full Dragon Flag Spectrum',
        'Controlled Eccentric Core Stability',
        'Integration with Front Lever & Pull-up',
        'Warm-up & Prehab Flow Included',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '6 Settimane',
      durationEn: '6 Weeks',
      intensity: 'Alta',
      intensityEn: 'High',
    },
    {
      id: 405,
      title: 'Prehab & Longevità — Protocollo Articolare',
      titleEn: 'Prehab & Longevity — Joint Protocol',
      description: 'Il programma per atleti di calisthenics che vogliono allenare più a lungo, riducendo il rischio di infortuni. Protocolli settimanali per spalle, gomiti, polsi, ginocchia e schiena.',
      descriptionEn: 'The program for calisthenics athletes who want to train longer with a lower injury risk. Weekly protocols for shoulders, elbows, wrists, knees and back.',
      price: 39,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/linear-periodization.png',
      features: [
        'Shoulder Shield Progression (Prehab Spalle)',
        'Elbow Prehab Flow (Gomiti)',
        'Wrist & Ankle Mobility Protocol',
        'Tendon Loading Deliberate Practice',
        '12 flussi: 4 distretti per 3 blocchi',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Shoulder Shield Progression (Shoulder Prehab)',
        'Elbow Prehab Flow (Elbows)',
        'Wrist & Ankle Mobility Protocol',
        'Deliberate-Practice Tendon Loading',
        '12 flows: 4 body areas over 3 blocks',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Bassa/Media',
      intensityEn: 'Low/Medium',
    },
    {
      id: 406,
      title: 'Ipertrofia Calisthenics — Massa a Corpo Libero',
      titleEn: 'Calisthenics Hypertrophy — Bodyweight Mass',
      description: 'Costruisci massa muscolare con solo il corpo libero. Periodizzazione 5-day split con progressive overload, tempo manipulation e volume cycling. 40+ esercizi unici.',
      descriptionEn: 'Build muscle mass with bodyweight only. 5-day split periodization with progressive overload, tempo manipulation and volume cycling. 40+ unique exercises.',
      price: 59,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/motor-unit-recruitment.png',
      features: [
        'Split 5 Giorni: Push / Pull / Legs / Upper / Lower',
        '40+ esercizi diversi',
        'Tempo Manipulation (tempo sotto tensione)',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        '5-Day Split: Push / Pull / Legs / Upper / Lower',
        '40+ different exercises',
        'Tempo Manipulation (time under tension)',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Media',
      intensityEn: 'Medium',
    },
  ],
};
