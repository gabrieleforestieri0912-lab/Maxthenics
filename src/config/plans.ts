import { hasActivePlan } from '../lib/access';

type Text = [it: string, en: string];

export interface SubscriptionPlan {
  id: 'free' | 'base' | 'pro' | 'elite';
  name: string;
  /** Euro al mese */
  price: number;
  iconName: 'Zap' | 'Star' | 'ShieldCheck' | 'Dumbbell';
  /** Schede generate con l'AI ogni 30 giorni */
  aiPlans: number;
  highlight?: boolean;
  description: string;
  descriptionEn: string;
  /** Quello che questo piano aggiunge al precedente: [italiano, inglese] */
  adds: Text[];
  /** Quello che si porta dietro dai piani prima */
  includes: Text[];
  cta: string;
  ctaEn: string;
}

const TOOLS: Text[] = [
  ['Schede modificabili esercizio per esercizio e salvate nel tuo account', 'Plans you can edit exercise by exercise, saved in your account'],
  ['Export in PDF, TXT, CSV e JSON', 'Export to PDF, TXT, CSV and JSON'],
  ['Chat con Sthenox, il coach AI, con lo storico delle conversazioni', 'Chat with Sthenox, the AI coach, with your conversation history'],
  ['Allenamenti da spuntare man mano che li fai', 'Workouts you tick off as you go'],
  ['Guida al calisthenics', 'Calisthenics guide'],
];
const ALL_PROGRAMS: Text = [
  'Tutti i 16 programmi: front lever, planche, back lever, handstand, human flag, dragon flag, anelli, ipertrofia e prehab',
  'All 16 programs: front lever, planche, back lever, handstand, human flag, dragon flag, rings, hypertrophy and prehab',
];
const CANCEL: Text = ['Disdici dalla dashboard: resta attivo fino alla fine del mese pagato', 'Cancel from your dashboard: it stays active until the end of the month you paid for'];
const aiPlansText = (count: number): Text => [`${count} schede AI ogni 30 giorni`, `${count} AI plans every 30 days`];

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    iconName: 'Zap',
    aiPlans: 3,
    description: 'Per iniziare ad allenarti',
    descriptionEn: 'To start training',
    adds: [
      ['3 programmi base completi, settimana per settimana', '3 complete foundation programs, week by week'],
      ['3 schede AI ogni 30 giorni, su livello, obiettivo, attrezzatura, giorni e infortuni', '3 AI plans every 30 days, built on level, goal, equipment, days and injuries'],
      ...TOOLS,
    ],
    includes: [],
    cta: 'Inizia gratis',
    ctaEn: 'Start free',
  },
  {
    id: 'base',
    name: 'Base',
    price: 4.99,
    iconName: 'Dumbbell',
    aiPlans: 10,
    description: 'Tutti i programmi, finché resti abbonato',
    descriptionEn: 'Every program while you are subscribed',
    adds: [ALL_PROGRAMS, aiPlansText(10), CANCEL],
    includes: TOOLS,
    cta: 'Scegli Base',
    ctaEn: 'Choose Base',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 7.99,
    iconName: 'Star',
    aiPlans: 30,
    highlight: true,
    description: 'Per chi cambia spesso scheda',
    descriptionEn: 'If you change plans often',
    adds: [['30 schede AI ogni 30 giorni, il triplo di Base', '30 AI plans every 30 days, three times Base']],
    includes: [ALL_PROGRAMS, CANCEL, ...TOOLS],
    cta: 'Scegli Pro',
    ctaEn: 'Choose Pro',
  },
  {
    id: 'elite',
    name: 'Elite',
    price: 14.99,
    iconName: 'ShieldCheck',
    aiPlans: 30,
    description: 'Con una persona che ti segue',
    descriptionEn: 'With a person following you',
    adds: [['Una sessione 1:1 al mese con il coach', 'One 1:1 session with the coach every month']],
    includes: [ALL_PROGRAMS, aiPlansText(30), CANCEL, ...TOOLS],
    cta: 'Scegli Elite',
    ctaEn: 'Choose Elite',
  },
];

export function aiPlansPerMonth(user: { subscriptionStatus?: string; subscriptionTier?: string }): number {
  const tier = hasActivePlan(user) ? user.subscriptionTier : 'free';
  return subscriptionPlans.find((plan) => plan.id === tier)!.aiPlans;
}
