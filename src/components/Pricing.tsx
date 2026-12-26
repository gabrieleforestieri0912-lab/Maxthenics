"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { subscriptionPlans, SubscriptionPlan } from '../config/plans';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Glide, nearestTurn } from '../lib/glide';
import { hasActivePlan } from '../lib/access';
import { useNavigate } from 'react-router-dom';
import Button from './Button';
import SectionHeading from './SectionHeading';

const COUNT = subscriptionPlans.length;
const START = subscriptionPlans.findIndex((plan) => plan.highlight);

/** Dove sta una carta sulla giostra. `offset` e' quanti quarti di giro la separano dal davanti. */
function pose(offset: number) {
  const a = (offset * Math.PI * 2) / COUNT;
  const near = Math.cos(a);
  return {
    // --r e' il raggio della giostra, in CSS: cambia con lo schermo
    transform: `translate3d(calc(var(--r) * ${Math.sin(a).toFixed(4)}), 0, calc(var(--r) * ${(near - 1).toFixed(4)})) rotateY(${(Math.sin(a) * 38).toFixed(2)}deg)`,
    opacity: Math.min(Math.max(0.6 + near * 0.6, 0), 1).toFixed(3),
    zIndex: String(Math.round(near * 10) + 10),
  };
}

function Pricing() {
  const { t } = useLanguage();
  const [front, setFront] = useState(START);
  const stage = useRef<HTMLUListElement>(null);
  const wheel = useRef({ glide: new Glide(START, 4.6), goal: START, frame: 0, last: 0, drag: null as null | { x: number; from: number; moved: boolean } });

  const draw = useCallback(() => {
    Array.from(stage.current?.children ?? []).forEach((el, i) => Object.assign((el as HTMLElement).style, pose(i - wheel.current.glide.value)));
  }, []);

  const spin = useCallback((goal: number) => {
    const w = wheel.current;
    w.goal = goal;
    setFront((((Math.round(goal) % COUNT) + COUNT) % COUNT));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      w.glide.value = goal;
      draw();
      return;
    }
    const tick = (now: number) => {
      const moving = w.glide.step(w.goal, Math.min(w.last ? (now - w.last) / 1000 : 1 / 60, 0.05));
      w.last = moving ? now : 0;
      w.frame = moving ? requestAnimationFrame(tick) : 0;
      draw();
    };
    if (!w.frame) w.frame = requestAnimationFrame(tick);
  }, [draw]);

  const show = (index: number) => spin(nearestTurn(wheel.current.goal, index, COUNT));
  const step = (by: number) => spin(Math.round(wheel.current.goal) + by);

  // Un giro intero la prima volta che la giostra compare: si vedono passare tutti e quattro i piani
  useEffect(() => {
    const w = wheel.current;
    const el = stage.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      if (w.goal !== START || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      w.glide.value = START - COUNT;
      spin(START);
    }, { threshold: 0.3 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(w.frame);
      w.frame = 0;
    };
  }, [spin]);

  const onPointerMove = (e: React.PointerEvent) => {
    const { drag } = wheel.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 8) return;
    if (!drag.moved) stage.current?.setPointerCapture(e.pointerId);
    drag.moved = true;
    spin(drag.from - dx / 260);
  };
  const onPointerEnd = () => {
    const w = wheel.current;
    if (!w.drag?.moved) {
      w.drag = null;
      return;
    }
    const pulled = w.goal - w.drag.from;
    // Basta un quinto di giro per passare al piano accanto
    spin(Math.abs(pulled) < 0.2 ? Math.round(w.drag.from) : Math.round(w.goal + Math.sign(pulled) * 0.3));
    // Il click che chiude il trascinamento arriva subito dopo e non deve premere un pulsante
    setTimeout(() => (w.drag = null));
  };

  return (
    <section id="pricing" className="section-padding scroll-mt-16 overflow-x-clip border-t hairline">
      <div className="container-max">
        <SectionHeading
          title={t("Tutti i programmi, un piano", "Every program, one plan")}
          description={t(
            "Si rinnova ogni mese finché non disdici dalla dashboard. Se preferisci, compri i singoli programmi e restano tuoi.",
            "It renews every month until you cancel from your dashboard. If you prefer, buy single programs and keep them."
          )}
        />
        <div
          role="group"
          aria-label={t("Scegli quale piano vedere", "Choose which plan to view")}
          className="mt-10 flex items-center justify-center gap-1 sm:gap-2"
          onKeyDown={(e) => {
            const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (by) step(by);
          }}
        >
          <TurnButton label={t("Piano precedente", "Previous plan")} onClick={() => step(-1)}><ChevronLeft size={20} aria-hidden /></TurnButton>
          {subscriptionPlans.map((plan, i) => (
            <button
              key={plan.id}
              type="button"
              aria-pressed={front === i}
              onClick={() => show(i)}
              className={`min-h-11 rounded-lg px-3 text-[15px] font-semibold transition-smooth sm:px-5 ${front === i ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"}`}
            >
              {plan.name}
            </button>
          ))}
          <TurnButton label={t("Piano successivo", "Next plan")} onClick={() => step(1)}><ChevronRight size={20} aria-hidden /></TurnButton>
        </div>
        <ul
          ref={stage}
          className="mt-8 grid cursor-grab touch-pan-y select-none justify-items-center perspective-[1500px] [--r:min(62vw,250px)] active:cursor-grabbing sm:[--r:min(44vw,430px)]"
          onPointerDown={(e) => {
            if (e.button === 0) wheel.current.drag = { x: e.clientX, from: wheel.current.goal, moved: false };
          }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClickCapture={(e) => wheel.current.drag?.moved && e.stopPropagation()}
        >
          {subscriptionPlans.map((plan, i) => (
            <li key={plan.id} className="w-full max-w-[25rem] [grid-area:1/1] will-change-transform" style={pose(i - START)} onClick={() => front !== i && show(i)}>
              <div inert={front !== i} className="h-full">
                <PricingCard plan={plan} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TurnButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-11 place-items-center rounded-lg text-zinc-600 transition-smooth hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white">
      {children}
    </button>
  );
}

function PricingCard({ plan }: { plan: SubscriptionPlan }) {
  const [loading, setLoading] = useState(false);
  const { locale, t } = useLanguage();
  const { user, addNotification } = useAuth();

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
      <ul className="mt-6 space-y-3 text-[15px] leading-snug text-zinc-900 dark:text-white">
        {plan.adds.map(([it, en]) => (
          <li key={it} className="flex gap-2.5">
            {plan.includes.length ? <Plus size={16} aria-hidden className="mt-0.5 shrink-0 text-red-600 dark:text-red-500" /> : <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-red-600 dark:text-red-500" />}
            {t(it, en)}
          </li>
        ))}
      </ul>
      {plan.includes.length > 0 && (
        <>
          <p className="mt-5 border-t hairline pt-5 text-[15px] font-semibold text-zinc-900 dark:text-white">{t('Compreso anche', 'Also included')}</p>
          <ul className="mt-3 space-y-2.5 text-[15px] leading-snug text-zinc-600 dark:text-zinc-300">
            {plan.includes.map(([it, en]) => (
              <li key={it} className="flex gap-2.5">
                <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                {t(it, en)}
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-auto pt-8">
      <Button
        size="lg"
        variant={plan.highlight ? 'primary' : 'secondary'}
        className="w-full"
        onClick={handleSubscription}
        loading={loading}
        disabled={isCurrent && plan.price > 0}
      >
        {isCurrent && plan.price > 0 ? t('Il tuo piano', 'Your plan') : user && plan.price === 0 ? t('Vai ai programmi', 'Go to the programs') : cta}
      </Button>
      </div>
    </div>
  );
}

export default Pricing;
