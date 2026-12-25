"use client";

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import AuthShell, { Field } from "../components/AuthShell";

const ForgotPassword: React.FC = () => {
  const { t } = useLanguage();
  const { addNotification } = useAuth();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        setSent(true);
        return;
      }
      const data = await response.json().catch(() => null);
      addNotification(data?.message || t("Invio non riuscito. Riprova.", "Sending failed. Try again."));
    } catch {
      addNotification(t("Invio non riuscito. Riprova.", "Sending failed. Try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthShell
      seoTitle={t("Password dimenticata", "Forgot password")}
      seoDescription={t("Reimposta la password del tuo account Maxthenics.", "Reset your Maxthenics account password.")}
      titleLead={t("Reimposta la", "Reset your")}
      titleAccent="password"
      description={t(
        "Ti mandiamo un link per sceglierne una nuova.",
        "We'll send you a link to choose a new one."
      )}
      footerLead={t("Te la sei ricordata?", "Remembered it?")}
      footerActionLabel={t("Accedi", "Sign in")}
      footerActionTo="/login"
    >
      {sent ? (
        <p role="status" className="body-copy text-sm">
          {t(
            `Se ${email} è registrata, tra poco ricevi un'email con il link. Vale un'ora. Controlla anche lo spam.`,
            `If ${email} is registered, you'll get an email with the link shortly. It lasts one hour. Check your spam folder too.`
          )}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Email" htmlFor="email">
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("tu@esempio.com", "you@example.com")}
              autoComplete="email"
              className="input-field"
              required
            />
          </Field>
          <button type="submit" disabled={sending} className="btn-primary w-full py-3">
            {sending ? t("Invio in corso…", "Sending…") : t("Invia il link", "Send the link")}
          </button>
        </form>
      )}
    </AuthShell>
  );
};

export default ForgotPassword;
