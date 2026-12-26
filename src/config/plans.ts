import { hasActivePlan } from '../lib/access';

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
  features: string[];
  featuresEn: string[];
  cta: string;
  ctaEn: string;
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    iconName: 'Zap',
    aiPlans: 3,
    description: 'Per iniziare ad allenarti',
    descriptionEn: 'To start training',
    features: [
      '3 programmi base completi',
      '3 schede AI ogni 30 giorni',
      'Chat con il coach AI Sthenox',
      'Guida al calisthenics',
      'Export delle schede in PDF, TXT, CSV e JSON',
    ],
    featuresEn: [
      '3 complete foundation programs',
      '3 AI plans every 30 days',
      'Chat with Sthenox, the AI coach',
      'Calisthenics guide',
      'Plan export to PDF, TXT, CSV and JSON',
    ],
    cta: 'Inizia gratis',
    ctaEn: 'Start free',
  },
  {
    id: 'base',
    name: 'Base',
    price: 7.99,
    iconName: 'Dumbbell',
    aiPlans: 10,
    description: 'Tutti i programmi, finché resti abbonato',
    descriptionEn: 'Every program while you are subscribed',
    features: [
      'Tutto quello che c\'è in Free',
      'Tutti i 16 programmi: Front Lever, Planche, anelli, skill e ipertrofia',
      '10 schede AI ogni 30 giorni',
      'Disdici dalla dashboard quando vuoi',
    ],
    featuresEn: [
      'Everything in Free',
      'All 16 programs: Front Lever, Planche, rings, skills and hypertrophy',
      '10 AI plans every 30 days',
      'Cancel from your dashboard anytime',
    ],
    cta: 'Scegli Base',
    ctaEn: 'Choose Base',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    iconName: 'Star',
    aiPlans: 30,
    highlight: true,
    description: 'Per chi cambia spesso scheda',
    descriptionEn: 'If you change plans often',
    features: [
      'Tutto quello che c\'è in Base',
      '30 schede AI ogni 30 giorni',
      'Disdici dalla dashboard quando vuoi',
    ],
    featuresEn: [
      'Everything in Base',
      '30 AI plans every 30 days',
      'Cancel from your dashboard anytime',
    ],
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
    features: [
      'Tutto quello che c\'è in Pro',
      'Una sessione 1:1 al mese con il coach',
      'Disdici dalla dashboard quando vuoi',
    ],
    featuresEn: [
      'Everything in Pro',
      'One 1:1 session with the coach every month',
      'Cancel from your dashboard anytime',
    ],
    cta: 'Scegli Elite',
    ctaEn: 'Choose Elite',
  },
];

export function aiPlansPerMonth(user: { subscriptionStatus?: string; subscriptionTier?: string }): number {
  const tier = hasActivePlan(user) ? user.subscriptionTier : 'free';
  return subscriptionPlans.find((plan) => plan.id === tier)!.aiPlans;
}
