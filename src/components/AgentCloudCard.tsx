"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Button from "./Button";

type Status = { connected: boolean; email: string | null; granted: boolean };

/** Collegamento con AgentCloud, nella dashboard. Non compare se il servizio non è disponibile. */
export default function AgentCloudCard() {
  const { addNotification } = useAuth();
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const outcome = params.get("agentcloud");

  useEffect(() => {
    fetch("/api/agentcloud")
      .then((response) => (response.ok ? response.json() : null))
      .then(setStatus)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!outcome) return;
    const messages: Record<string, string> = {
      connected: t("AgentCloud collegato. Trovi “Passa a un agente” sulle tue schede.", "AgentCloud linked. You'll find “Hand to an agent” on your plans."),
      denied: t("Collegamento annullato.", "Linking cancelled."),
      expired: t("Collegamento scaduto. Riprova.", "The link request expired. Try again."),
    };
    addNotification(messages[outcome] ?? t("AgentCloud non ha completato il collegamento. Riprova.", "AgentCloud didn't complete the link. Try again."), outcome === "connected" ? "success" : "error");
    setParams({}, { replace: true });
    // Un solo avviso per ritorno: le funzioni del contesto cambiano a ogni render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome]);

  if (!status) return null;
  const linked = status.connected || status.granted;

  const run = async (path: string, method: string, done: (data: { url: string; revoked: boolean }) => void) => {
    setBusy(true);
    try {
      const response = await fetch(`/api/agentcloud${path}`, { method });
      if (!response.ok) throw new Error();
      done(await response.json());
    } catch {
      addNotification(t("AgentCloud non è disponibile. Riprova.", "AgentCloud isn't available. Try again."));
    }
    setBusy(false);
  };
  const connect = () => run("/connect", "POST", ({ url }) => window.location.assign(url));
  const disconnect = () =>
    run("", "DELETE", ({ revoked }) => {
      setStatus({ connected: false, email: null, granted: false });
      addNotification(
        revoked
          ? t("AgentCloud scollegato.", "AgentCloud unlinked.")
          : t("Scollegato da qui, ma AgentCloud non ha risposto: elimina lì la chiave “Maxthenics”.", "Unlinked here, but AgentCloud didn't answer: delete the “Maxthenics” key there."),
        revoked ? "success" : "error",
      );
    });

  return (
    <section className="card p-6">
      <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">AgentCloud</h2>
      <p className="body-copy text-sm mt-2">
        {t(
          "Passa una scheda ai tuoi agenti AI, per esempio per farne un post o un promemoria. Da AgentCloud puoi anche far leggere agli agenti schede e catalogo.",
          "Hand a plan to your AI agents, for example to turn it into a post or a reminder. From AgentCloud you can also let agents read your plans and the catalogue."
        )}
      </p>
      {linked && (
        <ul className="mt-3 space-y-1 text-sm">
          {status.connected && (
            <li className="wrap-break-word">{status.email ? t(`Collegato come ${status.email}`, `Linked as ${status.email}`) : t("Collegato", "Linked")}</li>
          )}
          {status.granted && <li>{t("Gli agenti possono leggere le tue schede", "Agents can read your plans")}</li>}
        </ul>
      )}
      <div className="mt-6 flex flex-col gap-2">
        {!status.connected && (
          <Button variant="secondary" className="w-full" loading={busy} onClick={connect}>{t("Collega AgentCloud", "Link AgentCloud")}</Button>
        )}
        {linked && (
          <Button variant="ghost" className="w-full" loading={busy} onClick={disconnect}>{t("Scollega", "Unlink")}</Button>
        )}
      </div>
    </section>
  );
}
