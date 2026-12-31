"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Field } from "../components/AuthShell";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const LINK_CLASS = "font-semibold text-zinc-900 underline underline-offset-4 dark:text-white";
const HEADING_CLASS = "text-xl font-bold text-zinc-900 outline-none dark:text-white";

/** Fuori dal componente: così il focus si sposta solo quando il passaggio compare. */
const focusOnMount = (element: HTMLElement | null) => element?.focus();

/** Recesso in due passaggi, come chiede la legge: dichiarazione, poi conferma. */
const Withdrawal: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [edits, setEdits] = useState<{ nome?: string; account?: string; acquisto?: string; email?: string }>({});
  const [step, setStep] = useState<"form" | "confirm" | "sending">("form");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");

  const form = { nome: user?.name ?? "", account: user?.email ?? "", acquisto: "", email: "", ...edits };
  const replyTo = form.email || form.account;
  const field = (key: keyof typeof form) => ({
    id: key,
    name: key,
    maxLength: 200,
    className: "input-field",
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEdits({ ...edits, [key]: e.target.value }),
  });

  const send = async () => {
    setStep("sending");
    setError("");
    try {
      const response = await fetch("/api/recesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error);
      setReceipt(data.ricevuta);
    } catch (err) {
      setError((err instanceof Error && err.message) || t("Invio non riuscito. Riprova.", "Sending failed. Try again."));
      setStep("confirm");
    }
  };

  return (
    <div className="page-shell px-6 lg:px-8">
      <SEO title={t("Recedere dal contratto", "Withdraw from contract")} />

      <div className="container-max max-w-2xl">
        <PageHeader
          title={t("Recedere dal contratto", "Withdraw from contract")}
          description={
            <>
              {t(
                "Hai 14 giorni dall'acquisto per cambiare idea, senza dare spiegazioni, e riavere quanto hai pagato. I dettagli sono nei ",
                "You have 14 days from purchase to change your mind, without giving a reason, and get your money back. The details are in the "
              )}
              <Link to="/terms" className={LINK_CLASS}>{t("Termini di Servizio", "Terms of Service")}</Link>
              {t(". Per fermare solo i prossimi rinnovi basta disdire dalla ", ". To only stop future renewals, cancel from your ")}
              <Link to="/dashboard" className={LINK_CLASS}>dashboard</Link>.
            </>
          }
        />

        <div className="card mt-10 p-6 md:p-8">
          {receipt ? (
            <div className="space-y-5">
              <h2 ref={focusOnMount} tabIndex={-1} className={HEADING_CLASS}>{t("Recesso ricevuto", "Withdrawal received")}</h2>
              <p className="wrap-break-word">
                {t("Scarica la ricevuta e conservala. Per il rimborso ti scriviamo a ", "Download the receipt and keep it. We'll write to you about the refund at ")}
                <strong>{replyTo}</strong>.
              </p>
              <p className="whitespace-pre-wrap wrap-break-word rounded-xl border hairline p-4 text-sm">{receipt}</p>
              <a
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(receipt)}`}
                download="ricevuta-recesso-maxthenics.txt"
                className="btn-primary w-full px-7 py-3.5 text-sm"
              >
                <Download size={15} aria-hidden />
                {t("Scarica la ricevuta", "Download the receipt")}
              </a>
            </div>
          ) : step === "form" ? (
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                setStep("confirm");
              }}
            >
              <Field label={t("Nome e cognome", "Full name")} htmlFor="nome">
                <input {...field("nome")} required pattern=".*\S.*" autoComplete="name" />
              </Field>
              <Field label={t("Email del tuo account Maxthenics", "Your Maxthenics account email")} htmlFor="account">
                <input {...field("account")} type="email" required autoComplete="email" />
              </Field>
              <Field label={t("Acquisto da cui recedi", "Purchase you are withdrawing from")} htmlFor="acquisto">
                <input {...field("acquisto")} required pattern=".*\S.*" placeholder={t("Es. piano Pro", "E.g. Pro plan")} />
              </Field>
              <Field label={t("Email a cui scriverti (solo se diversa)", "Email to write to (only if different)")} htmlFor="email">
                <input {...field("email")} type="email" />
              </Field>
              <Button type="submit" size="lg" className="w-full">{t("Continua", "Continue")}</Button>
            </form>
          ) : (
            <div className="space-y-5">
              <h2 ref={focusOnMount} tabIndex={-1} className={HEADING_CLASS}>{t("Controlla e conferma", "Check and confirm")}</h2>
              <p className="wrap-break-word">
                {t("Io, ", "I, ")}
                <strong>{form.nome}</strong>
                {t(", recedo dal contratto relativo a: ", ", withdraw from the contract for: ")}
                <strong>{form.acquisto}</strong>
                {t(", acquistato con l'account ", ", purchased with the account ")}
                <strong>{form.account}</strong>
                {t(". Per il rimborso scrivetemi a ", ". Write to me about the refund at ")}
                <strong>{replyTo}</strong>.
              </p>
              {error && <p role="alert" className="text-sm font-medium text-red-500">{error}</p>}
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button variant="secondary" size="lg" className="flex-1" disabled={step === "sending"} onClick={() => setStep("form")}>
                  {t("Modifica", "Edit")}
                </Button>
                <Button size="lg" className="flex-1" loading={step === "sending"} onClick={send}>
                  {t("Conferma recesso", "Confirm withdrawal")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Withdrawal;
