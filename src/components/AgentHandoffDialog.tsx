"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import type { Agent } from "../lib/agentcloud";
import { Field } from "./AuthShell";
import Button from "./Button";
import ChatMarkdown from "./ChatMarkdown";

/** `null` se la rete o il server non hanno dato una risposta leggibile. */
async function api(path: string, init?: RequestInit) {
  const response = await fetch(`/api/agentcloud${path}`, init).catch(() => null);
  return response?.json().catch(() => null) ?? null;
}

/** Passa una scheda a un agente di AgentCloud e ne mostra la risposta. */
export default function AgentHandoffDialog({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  const { locale, t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [connected, setConnected] = useState(true);
  const [slug, setSlug] = useState("");
  const [instruction, setInstruction] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState("");
  const [copied, setCopied] = useState(false);
  const failed = t("AgentCloud non ha risposto. Riprova tra poco.", "AgentCloud didn't answer. Try again shortly.");

  const showProblem = (data: { connected?: boolean; error?: string } | null) => {
    if (data?.connected === false) setConnected(false);
    setError(data?.error ?? (data?.connected === false ? "" : failed));
  };

  useEffect(() => {
    // showModal dà blocco del focus, Esc e sfondo inerte
    dialog.current?.showModal();
    api(`/agents?locale=${locale}`).then((data) => {
      if (!data?.agents) showProblem(data);
      const list: Agent[] = data?.agents ?? [];
      setAgents(list);
      setSlug(list[0]?.slug ?? ""); // l'elenco arriva con gli agenti attivi per primi
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async () => {
    setBusy(true);
    const data = await api("/connect", { method: "POST" });
    if (data?.url) window.location.assign(data.url);
    else {
      showProblem(data);
      setBusy(false);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = await api("/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agent: slug, instruction, text, locale }),
    });
    if (data?.reply) setReply(data.reply);
    else showProblem(data);
    setBusy(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
    } catch {
      setError(t("Copia non riuscita. Seleziona il testo e copialo a mano.", "Copy failed. Select the text and copy it manually."));
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="handoff-title" className="card m-auto w-[calc(100%-2rem)] max-w-lg p-6 backdrop:bg-black/70">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="handoff-title" className="text-lg font-bold text-zinc-900 dark:text-white">{t("Passa a un agente", "Hand to an agent")}</h2>
          <p className="mt-1 text-sm wrap-break-word">{title}</p>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t("Chiudi", "Close")} className="btn-ghost h-11 w-11 shrink-0">
          <X size={18} aria-hidden />
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {agents === null ? (
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-red-500" aria-label={t("Caricamento", "Loading")} />
        ) : reply ? (
          <>
            <div role="status" className="max-h-[50vh] overflow-y-auto text-[15px]"><ChatMarkdown content={reply} /></div>
            <Button variant="secondary" className="w-full" onClick={copy}>
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              {copied ? t("Copiato", "Copied") : t("Copia la risposta", "Copy the answer")}
            </Button>
          </>
        ) : !connected ? (
          <>
            <p className="text-sm">
              {t("Collega AgentCloud per far lavorare un agente su questa scheda: può scriverne un post, un'email o un promemoria.", "Link AgentCloud to have an agent work on this plan: it can write a post, an email or a reminder from it.")}
            </p>
            <Button className="w-full" loading={busy} onClick={connect}>{t("Collega AgentCloud", "Link AgentCloud")}</Button>
          </>
        ) : agents.length > 0 ? (
          <form onSubmit={send} className="space-y-4">
            <Field label={t("Agente", "Agent")} htmlFor="handoff-agent">
              <select id="handoff-agent" value={slug} onChange={(e) => setSlug(e.target.value)} disabled={busy} className="input-field">
                {[true, false].map((owned) => {
                  const group = agents.filter((a) => a.owned === owned);
                  return group.length > 0 && (
                    <optgroup key={String(owned)} label={owned ? t("I tuoi agenti", "Your agents") : t("Altri agenti", "Other agents")}>
                      {group.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
                    </optgroup>
                  );
                })}
              </select>
            </Field>
            <Field label={t("Cosa deve fare", "What should it do")} htmlFor="handoff-task">
              <textarea
                id="handoff-task"
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                required
                maxLength={1000}
                rows={3}
                disabled={busy}
                placeholder={t("Scrivi un post Instagram su questa scheda", "Write an Instagram post about this plan")}
                className="input-field"
              />
            </Field>
            <p className="text-sm">
              {t("Ad AgentCloud arrivano la tua richiesta e il testo della scheda: titolo, descrizione, obiettivi ed esercizi. Usa i crediti di AgentCloud.", "AgentCloud receives your request and the plan's text: title, description, goals and exercises. It uses your AgentCloud credits.")}
            </p>
            <Button type="submit" className="w-full" loading={busy} disabled={!instruction.trim()}>
              {busy ? t("L'agente sta lavorando…", "The agent is working…") : t("Invia all'agente", "Send to the agent")}
            </Button>
          </form>
        ) : null}
        {error && <p role="alert" className="text-sm font-medium text-red-500">{error}</p>}
      </div>
    </dialog>
  );
}
