"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2, LayoutDashboard, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import Button from "../components/Button";
import SEO from "../components/SEO";

type Result = { state: "loading" | "pending" | "error" } | { state: "paid"; kind: "plan" | "room" | "programs" };

const Success: React.FC = () => {
  const { t } = useLanguage();
  const { clearCart } = useCart();
  const { fetchCurrentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [result, setResult] = useState<Result>({ state: sessionId ? "loading" : "error" });

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    fetch("/api/stripe/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const { paid, kind } = await response.json();
        if (!active) return;
        if (!paid) return setResult({ state: "pending" });
        if (kind === "programs") clearCart();
        await fetchCurrentUser();
        if (active) setResult({ state: "paid", kind });
      })
      .catch(() => active && setResult({ state: "error" }));
    return () => {
      active = false;
    };
    // Una sola verifica per sessione: clearCart e fetchCurrentUser cambiano a ogni render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const paid = {
    plan: {
      title: t("Il tuo piano è attivo", "Your plan is active"),
      body: t("Tutti i programmi sono aperti. Puoi disdire quando vuoi dalla dashboard.", "Every program is open. You can cancel anytime from your dashboard."),
      to: "/programs",
      cta: t("Vai ai programmi", "Go to the programs"),
    },
    room: {
      title: t("Sei nella Calisthenics Room", "You're in the Calisthenics Room"),
      body: t("Ti scriviamo per email per fissare la prima videochiamata.", "We'll email you to book the first video call."),
      to: "/calisthenics-room",
      cta: t("Entra nella Room", "Open the Room"),
    },
    programs: {
      title: t("Acquisto completato", "Purchase complete"),
      body: t("I programmi sono aperti e restano nel tuo account.", "Your programs are open and stay in your account."),
      to: "/purchase-history",
      cta: t("Apri i tuoi programmi", "Open your programs"),
    },
  };

  const view =
    result.state === "paid"
      ? { icon: CheckCircle2, tone: "text-emerald-500", ...paid[result.kind] }
      : result.state === "loading"
        ? {
            icon: Loader2,
            tone: "text-red-500 animate-spin",
            title: t("Verifichiamo il pagamento", "Checking your payment"),
            body: t("Ci vogliono pochi secondi.", "It takes a few seconds."),
          }
        : {
            icon: AlertCircle,
            tone: "text-amber-500",
            title: result.state === "pending" ? t("Pagamento non ancora confermato", "Payment not confirmed yet") : t("Non riusciamo a verificare il pagamento", "We can't verify the payment"),
            body: t(
              "Se hai pagato non pagare di nuovo: ricarica questa pagina tra un minuto con lo stesso account. Se non cambia, scrivici.",
              "If you paid, don't pay again: reload this page in a minute with the same account. If nothing changes, write to us."
            ),
            to: "/feedback",
            cta: t("Scrivici", "Write to us"),
          };
  const Icon = view.icon;

  return (
    <div className="page-shell flex items-center justify-center px-6">
      <SEO title={t("Esito del pagamento", "Payment result")} description={t("Esito del pagamento su Maxthenics.", "Your Maxthenics payment result.")} />
      <div className="card p-8 md:p-12 text-center w-full max-w-lg" aria-live="polite">
        <Icon className={`w-10 h-10 mx-auto mb-6 ${view.tone}`} aria-hidden />
        <h1 className="page-title text-3xl md:text-4xl">{view.title}</h1>
        <p className="body-copy mt-4">{view.body}</p>
        {"to" in view && view.to && (
          <div className="mt-8 flex flex-col gap-3">
            <Button to={view.to} size="lg" className="w-full">
              {view.cta}
              <ArrowRight className="w-4 h-4" aria-hidden />
            </Button>
            <Button to="/dashboard" variant="secondary" size="lg" className="w-full">
              <LayoutDashboard className="w-4 h-4" aria-hidden />
              {t("Vai alla dashboard", "Go to the dashboard")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Success;
