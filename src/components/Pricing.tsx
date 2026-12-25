/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from 'react';
import { Check, Zap, Star, ShieldCheck, Dumbbell } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';
import { subscriptionPlans, SubscriptionPlan } from '../config/plans';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { hasActivePlan } from '../lib/access';
import { useNavigate } from 'react-router-dom';

// Mapping icon names to Lucide-react components
const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  Zap,
  Star,
  ShieldCheck,
  Dumbbell,
};

function Pricing() {
  const { t } = useLanguage();
  return (
    <div id="pricing" className="section-padding relative overflow-hidden bg-transparent scroll-mt-24">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.05)_0%,transparent_70%)] pointer-events-none" />

      <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-20 relative z-10">
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-red-500 font-bold tracking-[0.3em] uppercase text-xs mb-4 block"
        >
          {t("Piani", "Plans")}
        </motion.span>
        <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 text-zinc-900 dark:text-white tracking-tighter leading-none px-4">
          {t("Tutti i programmi, un piano", "Every program, one plan")}
        </h2>
        <p className="body-copy">
          {t(
            "Si rinnova ogni mese finché non disdici dalla dashboard. Se preferisci, compri i singoli programmi e restano tuoi.",
            "It renews every month until you cancel from your dashboard. If you prefer, buy single programs and keep them."
          )}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 max-w-7xl mx-auto relative z-10">
        {subscriptionPlans.map((plan, index) => {
          const IconComponent = iconMap[plan.iconName];
          return (
            <PricingCard
              key={index}
              plan={plan}
              IconComponent={IconComponent}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}

interface PricingCardProps {
  plan: SubscriptionPlan;
  IconComponent: any;
  index: number;
}

function PricingCard({ plan, IconComponent, index }: PricingCardProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [loading, setLoading] = useState(false);
  const { locale, t } = useLanguage();
  const { user, addNotification } = useAuth();

  const features = locale === 'en' ? plan.featuresEn : plan.features;
  const description = locale === 'en' ? plan.descriptionEn : plan.description;
  const cta = locale === 'en' ? plan.ctaEn : plan.cta;
  const navigate = useNavigate();

  const activePlan = hasActivePlan(user) ? user!.subscriptionTier : 'free';
  const isCurrent = !!user && activePlan === plan.id;

  const handleSubscription = async () => {
    if (plan.price === 0) {
      navigate(user ? '/programs' : '/register');
      return;
    }
    if (!user) {
      navigate('/login?redirect=/%23pricing');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/stripe/create-subscription-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: plan.id }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.url) {
        window.location.href = data.url;
      } else {
        addNotification(data?.message || t('Checkout non riuscito. Riprova.', 'Checkout failed. Try again.'));
      }
    } catch {
      addNotification(t('Errore di connessione. Riprova.', 'Connection error. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      className={`group relative p-6 rounded-2xl border transition-all duration-500 ease-out flex flex-col h-full overflow-hidden ${plan.highlight
          ? 'bg-white dark:bg-zinc-900/50 border-red-500/50 shadow-[0_0_40px_-15px_rgba(220,38,38,0.3)]'
          : 'bg-white dark:bg-zinc-900/20 border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/10'
        }`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300 ease-out"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              400px circle at ${mouseX}px ${mouseY}px,
              ${plan.highlight ? 'rgba(220,38,38,0.15)' : 'rgba(255,255,255,0.05)'},
              transparent 80%
            )
          `,
        }}
      />

      <div className="relative z-10">
        <div className="flex justify-between items-center mb-4">
          <div className={`p-2.5 rounded-xl ${plan.highlight ? 'bg-red-500/10' : 'bg-zinc-900/5 dark:bg-white/5'}`}>
            {IconComponent && <IconComponent className={plan.highlight ? "text-red-500" : "text-zinc-500 dark:text-zinc-500"} size={18} />}
          </div>
          {plan.highlight && (
            <span className="bg-red-600 text-white text-[10px] font-black px-3 py-0.5 rounded-full tracking-widest uppercase">
              {t('Più schede AI', 'More AI plans')}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-widest">{plan.name}</h3>
        <p className="text-xs text-zinc-500 mb-4">{description}</p>
        <div className="flex items-baseline gap-1 mb-6">
          <span className="text-4xl font-black text-zinc-900 dark:text-white leading-none">€{plan.price}</span>
          <span className="text-zinc-500 dark:text-zinc-600 text-xs font-bold uppercase tracking-tighter">/{t('mese', 'month')}</span>
        </div>

        <ul className="space-y-2 mb-6">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start text-sm font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-300 transition-colors duration-300 ease-out">
              <Check size={13} className="text-red-500 mr-2.5 mt-1 shrink-0" strokeWidth={3} />
              {feature}
            </li>
          ))}
        </ul>

        <button
          onClick={handleSubscription}
          disabled={loading || (isCurrent && plan.price > 0)}
          className={`w-full block py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] text-center transition-all duration-300 ease-out disabled:opacity-50 disabled:cursor-not-allowed ${plan.highlight
              ? 'bg-linear-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white shadow-xl shadow-red-900/20 hover:bg-red-500 hover:scale-[1.02]'
              : 'bg-zinc-900 text-white hover:bg-zinc-700 active:scale-95 dark:bg-white dark:text-black dark:hover:bg-zinc-200'
            }`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1" />
              {t('Caricamento...', 'Loading...')}
            </>
          ) : isCurrent && plan.price > 0 ? t('Il tuo piano', 'Your plan') : user && plan.price === 0 ? t('Vai ai programmi', 'Go to the programs') : cta}
        </button>
      </div>
    </motion.div>
  );
}

export default Pricing;
