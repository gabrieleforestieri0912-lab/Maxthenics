"use client";

import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import AuthShell, { Field, PasswordInput } from "../components/AuthShell";

const ResetPassword: React.FC = () => {
  const { t } = useLanguage();
  const { addNotification } = useAuth();
  const navigate = useNavigate();
  const token = new URLSearchParams(useLocation().search).get("token");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (response.ok) {
        addNotification(t("Password aggiornata. Ora accedi.", "Password updated. Now sign in."), "success");
        navigate("/login", { replace: true });
        return;
      }
      const data = await response.json().catch(() => null);
      addNotification(data?.message || t("Salvataggio non riuscito. Riprova.", "Saving failed. Try again."));
    } catch {
      addNotification(t("Salvataggio non riuscito. Riprova.", "Saving failed. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthShell
      seoTitle={t("Nuova password", "New password")}
      seoDescription={t("Scegli una nuova password per il tuo account Maxthenics.", "Choose a new password for your Maxthenics account.")}
      titleLead={t("Scegli una nuova", "Choose a new")}
      titleAccent="password"
      description={t("Almeno 8 caratteri.", "At least 8 characters.")}
      footerLead={t("Il link non funziona?", "Link not working?")}
      footerActionLabel={t("Richiedine un altro", "Request another")}
      footerActionTo="/forgot-password"
    >
      {token ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label={t("Nuova password", "New password")} htmlFor="new-password">
            <PasswordInput
              id="new-password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              visible={visible}
              onToggle={() => setVisible((v) => !v)}
              autoComplete="new-password"
            />
          </Field>
          <button type="submit" disabled={saving} className="btn-primary w-full py-3">
            {saving ? t("Salvataggio…", "Saving…") : t("Salva la password", "Save password")}
          </button>
        </form>
      ) : (
        <p className="body-copy text-sm">
          {t("Il link non è completo.", "The link is incomplete.")}{" "}
          <Link to="/forgot-password" className="text-red-500 font-bold hover:text-red-400 transition-smooth">
            {t("Richiedine uno nuovo", "Request a new one")}
          </Link>
        </p>
      )}
    </AuthShell>
  );
};

export default ResetPassword;
