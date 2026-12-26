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
      description: 'Quattro settimane per imparare i movimenti base e abituarti ad allenarti.',
      descriptionEn: 'Four weeks to learn the basic movements and get used to training.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs/101.jpg',
      features: [
        'Spinta, gambe, tirata e un circuito completo',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Push, legs, pull and a full circuit',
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
      description: 'Core profondo, respirazione e tenute: la base di ogni skill.',
      descriptionEn: 'Deep core, breathing and holds: the base of every skill.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs/102.jpg',
      features: [
        'Core contro estensione e rotazione',
        'Respirazione sotto sforzo',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Anti-extension and anti-rotation core work',
        'Breathing under tension',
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
      description: 'Trazioni, piegamenti e dip: dalla tecnica alle prime serie complete.',
      descriptionEn: 'Pull-ups, push-ups and dips: from technique to your first full sets.',
      price: 0,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs/103.jpg',
      features: [
        'Tecnica di trazioni, piegamenti e dip',
        'Lavoro per spalle e gomiti',
        'Varianti più facili per ogni esercizio',
        'Test di trazioni, dip e piegamenti a fine programma',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Pull-up, push-up and dip technique',
        'Shoulder and elbow work',
        'Easier variations for every exercise',
        'Pull-up, dip and push-up test at the end',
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
      description: 'Scapole e dorso forti per arrivare a un advanced tuck front lever solido.',
      descriptionEn: 'Strong shoulder blades and back to build a solid advanced tuck front lever.',
      price: 49,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs/201.jpg',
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
      description: 'Dall\'advanced tuck allo straddle front lever, con le prime ripetizioni di muscle-up.',
      descriptionEn: 'From advanced tuck to straddle front lever, with your first muscle-up reps.',
      price: 79,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/programs/202.jpg',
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
      description: 'Full front lever e trazioni in leva, con forza zavorrata e muscle-up.',
      descriptionEn: 'Full front lever and front lever pull-ups, with weighted strength and muscle-ups.',
      price: 129,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/programs/203.jpg',
      features: [
        'Full front lever',
        'Pull-ups in FL',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Full front lever',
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
      description: 'Polsi, dentato e planche lean per arrivare a una tuck planche di 10-12 secondi.',
      descriptionEn: 'Wrists, serratus and planche lean to reach a 10-12 second tuck planche.',
      price: 59,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs/301.jpg',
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
      description: 'Dall\'advanced tuck alla prima straddle planche, con il volume di spinta che serve a reggerla.',
      descriptionEn: 'From advanced tuck to your first straddle planche, with the pushing volume to support it.',
      price: 89,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/programs/302.jpg',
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
      description: 'Dalla straddle alla full planche: blocchi di accumulo, intensificazione e picco.',
      descriptionEn: 'From straddle to full planche: accumulation, intensification and peak blocks.',
      price: 149,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/programs/303.jpg',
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
      description: 'Dal muro alla verticale libera, con le basi degli handstand push-up.',
      descriptionEn: 'From the wall to the freestanding handstand, with the basics of handstand push-ups.',
      price: 79,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs/401.jpg',
      features: [
        'Verticale libera, senza parete',
        'Handstand Push-up (HSPU)',
        'Mobilità di spalle e polsi',
        'Lavoro specifico su linea ed equilibrio',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Freestanding handstand, no wall',
        'Handstand Push-up (HSPU)',
        'Shoulder and wrist mobility',
        'Specific line and balance work',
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
      description: 'German hang, tuck, straddle e full back lever, con spalle e gomiti preparati con calma.',
      descriptionEn: 'German hang, tuck, straddle and full back lever, with shoulders and elbows prepared gradually.',
      price: 89,
      level: 'Avanzato',
      levelEn: 'Advanced',
      image: '/Img/programs/402.jpg',
      features: [
        'German Hang → Tuck → Straddle → Full Back Lever',
        'Lavoro per trapezio e romboidi',
        'Carichi scelti in base allo sforzo percepito',
        'Preparazione di spalle e gomiti',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'German Hang → Tuck → Straddle → Full Back Lever',
        'Trapezius and rhomboid work',
        'Loads chosen by perceived effort',
        'Shoulder and elbow preparation',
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
      description: 'Human flag su entrambi i lati e le progressioni verso la maltese.',
      descriptionEn: 'Human flag on both sides and the progressions toward the maltese.',
      price: 169,
      level: 'Elite',
      levelEn: 'Elite',
      image: '/Img/programs/403.jpg',
      features: [
        'Tuck → Straddle → Full Human Flag',
        'Lavoro di base verso la Maltese',
        'Lavoro per cuffia dei rotatori e deltoidi posteriori',
        'Tre fasi per arrivare a tenute di 3-5 secondi',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Tuck → Straddle → Full Human Flag',
        'Groundwork toward the Maltese',
        'Rotator cuff and rear delt work',
        'Three phases to reach 3-5 second holds',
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
      description: 'Tuck, advanced tuck, straddle e le prime dragon flag complete.',
      descriptionEn: 'Tuck, advanced tuck, straddle and your first full dragon flags.',
      price: 49,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs/404.jpg',
      features: [
        'Tutta la scala della Dragon Flag',
        'Discese lente e controllate',
        'Lavoro combinato con front lever e trazioni',
        'Preparazione di spalle e schiena',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'The whole dragon flag ladder',
        'Slow, controlled lowering',
        'Combined front lever and pull-up work',
        'Shoulder and back preparation',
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
      description: 'Dodici flussi: spalle, gomiti e polsi, gambe, schiena, in tre blocchi di difficoltà crescente.',
      descriptionEn: 'Twelve flows: shoulders, elbows and wrists, legs, back, across three blocks of increasing difficulty.',
      price: 39,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs/405.jpg',
      features: [
        'Flussi per le spalle',
        'Flussi per gomiti e polsi',
        'Mobilità di polsi e caviglie',
        'Carico graduale sui tendini',
        '12 flussi: 4 distretti per 3 blocchi',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Shoulder flows',
        'Elbow and wrist flows',
        'Wrist and ankle mobility',
        'Gradual tendon loading',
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
      description: 'Cinque sedute a settimana per aumentare la massa muscolare a corpo libero.',
      descriptionEn: 'Five sessions a week to build muscle with bodyweight training.',
      price: 59,
      level: 'Principiante',
      levelEn: 'Beginner',
      image: '/Img/programs/406.jpg',
      features: [
        'Cinque sedute: push, pull, legs, upper, lower',
        '40+ esercizi diversi',
        'Ritmo controllato, più tempo sotto tensione',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Five sessions: push, pull, legs, upper, lower',
        '40+ different exercises',
        'Controlled tempo, more time under tension',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Media',
      intensityEn: 'Medium',
    },
    {
      id: 407,
      title: 'Anelli — Dal Support all\'Iron Cross',
      titleEn: 'Rings — From Support to Iron Cross',
      description: 'Support, L-sit, dip, muscle-up e le prime croci con l\'elastico. Per iniziare servono 5 trazioni e 8 dip puliti.',
      descriptionEn: 'Support, L-sit, dips, muscle-ups and your first band-assisted crosses. To start you need 5 clean pull-ups and 8 clean dips.',
      price: 99,
      level: 'Intermedio',
      levelEn: 'Intermediate',
      image: '/Img/programs/407.jpg',
      features: [
        'Support stabile, anche con anelli ruotati in fuori',
        'L-sit agli anelli, dal tuck a gambe tese',
        'Muscle-up: false grip, transizione, negative',
        'Iron cross: piedi a terra, poi con elastico',
        'Tutte le basi: rematore, push-up, dip, skin the cat',
        'Piano settimana per settimana',
        'Riscaldamento e defaticamento',
      ],
      featuresEn: [
        'Steady support, also with rings turned out',
        'Ring L-sit, from tuck to straight legs',
        'Muscle-up: false grip, transition, negatives',
        'Iron cross: feet down first, then with a band',
        'All the basics: rows, push-ups, dips, skin the cat',
        'Week-by-week plan',
        'Warm-up and cool-down',
      ],
      duration: '12 Settimane',
      durationEn: '12 Weeks',
      intensity: 'Alta',
      intensityEn: 'High',
    },
  ],
};
