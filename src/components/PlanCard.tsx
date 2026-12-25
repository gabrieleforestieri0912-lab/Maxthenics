"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Button from "./Button";

/** Piano attuale e disdetta, nella dashboard. */
export default function PlanCard({ name, active }: { name: string; active: boolean }) {
  const { addNotification } = useAuth();
  const { locale, t } = useLanguage();
  const [cancelAt, setCancelAt] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!active) return;
    fetch("/api/stripe/subscription")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setCancelAt(data?.cancelAt ?? null))
      .catch(() => {});
  }, [active]);

  const cancel = async () => {
    if (!confirming) return setConfirming(true);
    setSaving(true);
    try {
      const response = await fetch("/api/stripe/subscription", { method: "DELETE" });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message);
      setCancelAt(data.cancelAt);
      addNotification(t("Rinnovo disattivato.", "Renewal turned off."), "success");
    } catch (error) {
      addNotification((error instanceof Error && error.message) || t("Disdetta non riuscita. Riprova.", "Cancellation failed. Try again."));
    }
    setSaving(false);
    setConfirming(false);
  };

  const end = cancelAt && new Date(cancelAt).toLocaleDateString(locale === "en" ? "en-GB" : "it-IT", { day: "numeric", month: "long", year: "numeric" });

  return (
    <section className="card p-6">
      <p className="meta-mono">{t("Il tuo piano", "Your plan")}</p>
      <p className="text-xl font-bold text-zinc-900 dark:text-white mt-2">{name}</p>
      <p className="prose-block text-sm mt-2 mb-5">
        {!active
          ? t("I programmi base sono gratuiti. Con un piano apri tutti gli altri.", "The foundation programs are free. A plan opens all the others.")
          : end
            ? t(`Resta attivo fino al ${end}, poi non si rinnova.`, `Active until ${end}, then it won't renew.`)
            : t("Si rinnova ogni mese. Se disdici resta attivo fino alla fine del periodo pagato.", "Renews every month. If you cancel, it stays active until the end of the paid period.")}
      </p>
      {!active ? (
        <Button to="/#pricing" variant="secondary" className="w-full">{t("Vedi i piani", "See the plans")}</Button>
      ) : (
        !end && (
          <Button variant="ghost" onClick={cancel} onBlur={() => setConfirming(false)} loading={saving} className="w-full">
            {confirming ? t("Conferma la disdetta", "Confirm cancellation") : t("Disdici il piano", "Cancel plan")}
          </Button>
        )
      )}
    </section>
  );
}
