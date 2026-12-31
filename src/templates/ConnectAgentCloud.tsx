"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

/** Consenso: AgentCloud chiede di leggere le schede dell'utente (vedi /api/mcp). */
const ConnectAgentCloud: React.FC = () => {
  const { t } = useLanguage();
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) navigate(`/login?redirect=${encodeURIComponent(pathname + search)}`, { replace: true });
  }, [loading, user, navigate, pathname, search]);

  const answer = async (allow: boolean) => {
    setBusy(true);
    setError("");
    const request = Object.fromEntries(new URLSearchParams(search));
    const response = await fetch("/api/mcp/oauth/authorize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...request, allow }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    if (response?.ok && data?.url) return window.location.assign(data.url);
    setError(data?.error ?? t("Collegamento non riuscito. Riprova.", "Linking failed. Try again."));
    setBusy(false);
  };

  return (
    <div className="page-shell flex items-center justify-center px-6">
      <SEO title={t("Collega AgentCloud", "Link AgentCloud")} />
      {!user ? (
        <Loader2 className="h-5 w-5 animate-spin text-red-500" aria-label={t("Caricamento", "Loading")} />
      ) : (
        <div className="card w-full max-w-md p-6 md:p-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{t("Collegare Maxthenics ad AgentCloud?", "Link Maxthenics to AgentCloud?")}</h1>
          <p className="mt-2 text-sm wrap-break-word">Account: <strong>{user.email}</strong></p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px]">
            <li>{t("I tuoi agenti potranno leggere le schede che hai salvato e il catalogo, compresi i programmi che hai sbloccato.", "Your agents will be able to read your saved plans and the catalogue, including which programs you have unlocked.")}</li>
            <li>{t("Non potranno modificare nulla, né vedere chat, email o pagamenti.", "They can't change anything, or see your chats, email or payments.")}</li>
            <li>{t("Puoi scollegarli quando vuoi dalla dashboard o da AgentCloud.", "You can unlink them at any time from your dashboard or from AgentCloud.")}</li>
          </ul>
          <p className="mt-5 text-sm">{t("Se non hai avviato tu il collegamento, scegli Annulla.", "If you did not start this, choose Cancel.")}</p>
          {error && <p role="alert" className="mt-4 text-sm font-medium text-red-500">{error}</p>}
          <div className="mt-6 flex gap-3">
            <Button variant="secondary" size="lg" className="flex-1" disabled={busy} onClick={() => answer(false)}>{t("Annulla", "Cancel")}</Button>
            <Button size="lg" className="flex-1" loading={busy} onClick={() => answer(true)}>{t("Collega", "Link")}</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectAgentCloud;
