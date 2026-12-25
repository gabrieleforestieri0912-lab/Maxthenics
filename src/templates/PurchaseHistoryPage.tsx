"use client";

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Loader2, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";

interface Purchase {
  id: string;
  title: string;
  titleEn: string;
  price: number;
  programId?: number;
  /** Solo Room: ultimo giorno di accesso */
  until?: string;
}

const PurchaseHistoryPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { locale, t } = useLanguage();
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<Purchase[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login?redirect=/purchase-history", { replace: true });
      return;
    }
    fetch("/api/purchases")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(setPurchases)
      .catch(() => setFailed(true));
  }, [authLoading, user, navigate]);

  return (
    <div className="page-shell px-6 lg:px-8">
      <SEO title={t("I tuoi acquisti", "Your purchases")} description={t("I programmi e gli accessi del tuo account Maxthenics.", "The programs and access in your Maxthenics account.")} />
      <div className="container-max max-w-4xl">
        <PageHeader
          eyebrow="Account"
          title={t("I tuoi acquisti", "Your purchases")}
          description={t("I prezzi sono quelli di listino di oggi. Per ricevute e importi pagati fa fede l'email di Stripe.", "Prices shown are today's list prices. For receipts and amounts paid, refer to the email from Stripe.")}
        />

        <div className="mt-10">
          {failed ? (
            <div role="alert" className="card border-red-500/20 p-6 text-center">
              <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-3" aria-hidden />
              <p className="text-sm font-medium text-red-500">{t("Non riusciamo a caricare gli acquisti. Riprova tra poco.", "We can't load your purchases. Try again shortly.")}</p>
            </div>
          ) : purchases === null ? (
            <Loader2 className="w-5 h-5 text-red-500 animate-spin mx-auto" aria-label={t("Caricamento", "Loading")} />
          ) : purchases.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title={t("Nessun acquisto", "No purchases")}
              description={t("Qui trovi i programmi sbloccati e gli accessi alla Room.", "Unlocked programs and Room access show up here.")}
            >
              <Button to="/programs" size="lg" className="w-full">{t("Vedi i programmi", "See the programs")}</Button>
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {purchases.map((purchase) => {
                const to = purchase.programId ? `/program/${purchase.programId}/content` : purchase.until ? "/calisthenics-room" : null;
                return (
                  <li key={purchase.id} className="card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-base font-bold text-zinc-900 dark:text-white">{locale === "en" ? purchase.titleEn : purchase.title}</h2>
                      <p className="meta-mono mt-1.5">
                        {purchase.price === 0 ? t("Gratuito", "Free") : `€${purchase.price}`}
                        {purchase.until && ` · ${t("fino al", "until")} ${new Date(purchase.until).toLocaleDateString(locale === "en" ? "en-GB" : "it-IT")}`}
                      </p>
                    </div>
                    {to && (
                      <Button to={to} variant="secondary" size="sm">
                        {t("Apri", "Open")}
                        <ArrowRight className="w-4 h-4" aria-hidden />
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default PurchaseHistoryPage;
