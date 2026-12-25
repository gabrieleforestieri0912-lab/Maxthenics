"use client";

import { useState } from 'react';
import { Check } from 'lucide-react';
import { subscriptionPlans, SubscriptionPlan } from '../config/plans';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { hasActivePlan } from '../lib/access';
import { useNavigate } from 'react-router-dom';
import Button from './Button';
import SectionHeading from './SectionHeading';

function Pricing() {
  const { t } = useLanguage();
  return (
    <section id="pricing" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max">
        <SectionHeading
          className="mb-12"
          title={t("Tutti i programmi, un piano", "Every program, one plan")}
          description={t(
            "Si rinnova ogni mese finché non disdici dalla dashboard. Se preferisci, compri i singoli programmi e restano tuoi.",
            "It renews every month until you cancel from your dashboard. If you prefer, buy single programs and keep them."
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subscriptionPlans.map((plan) => <PricingCard key={plan.id} plan={plan} />)}
        </div>
      </div>
    </section>
  );
}

function PricingCard({ plan }: { plan: SubscriptionPlan }) {
  const [loading, setLoading] = useState(false);
  const { locale, t } = useLanguage();
  const { user, addNotification } = useAuth();

  const features = locale === 'en' ? plan.featuresEn : plan.features;
  const description = locale === 'en' ? plan.descriptionEn : plan.description;
  const cta = locale === 'en' ? plan.ctaEn : plan.cta;
  const price = plan.price.toLocaleString(locale === 'en' ? 'en-IE' : 'it-IT', { minimumFractionDigits: plan.price ? 2 : 0 });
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

  return (
    <div className={`card flex h-full flex-col p-6 ${plan.highlight ? 'border-red-600 dark:border-red-500' : ''}`}>
      <h3 className="text-lg">{plan.name}</h3>
      <p className="mt-1 text-[15px]">{description}</p>
      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold tabular-nums text-zinc-900 dark:text-white">€{price}</span>
        <span className="text-[15px]">{t('al mese', 'a month')}</span>
      </p>
      <ul className="mt-6 mb-8 space-y-3 text-[15px] leading-snug text-zinc-600 dark:text-zinc-300">
        {features.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
            {feature}
          </li>
        ))}
      </ul>
      <Button
        size="lg"
        variant={plan.highlight ? 'primary' : 'secondary'}
        className="mt-auto w-full"
        onClick={handleSubscription}
        loading={loading}
        disabled={isCurrent && plan.price > 0}
      >
        {isCurrent && plan.price > 0 ? t('Il tuo piano', 'Your plan') : user && plan.price === 0 ? t('Vai ai programmi', 'Go to the programs') : cta}
      </Button>
    </div>
  );
}

export default Pricing;
