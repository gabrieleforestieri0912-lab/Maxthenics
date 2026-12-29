"use client";

import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { postAuthPath } from "../lib/onboarding";
import AuthShell, {
  AuthDivider,
  Field,
  GoogleButton,
  PasswordInput,
} from "../components/AuthShell";

const INPUT_CLASS = "input-field";

const Login: React.FC = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Read redirect destination from query string (?redirect=/cart)
  const redirectTo = new URLSearchParams(location.search).get("redirect");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate(postAuthPath(email, redirectTo || "/"), { replace: true });
    }
  };

  return (
    <AuthShell
      seoTitle={t("Accedi", "Sign in")}
      titleLead={t("Bentornato su", "Welcome back to")}
      description={t(
        "Inserisci le tue credenziali per accedere al tuo profilo.",
        "Enter your credentials to access your profile."
      )}
      footerLead={t("Non hai ancora un account?", "Don't have an account yet?")}
      footerActionLabel={t("Registrati ora", "Sign up now")}
      footerActionTo="/register"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("Email", "Email")} htmlFor="email">
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("tu@esempio.com", "you@example.com")}
            autoComplete="email"
            className={INPUT_CLASS}
            required
          />
        </Field>

        <Field
          label={t("Password", "Password")}
          htmlFor="password"
          action={
            <Link to="/forgot-password" className="text-xs text-red-500 hover:text-red-400 transition-colors duration-300 ease-out">
              {t("Dimenticata?", "Forgot?")}
            </Link>
          }
        >
          <PasswordInput
            id="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            visible={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
            autoComplete="current-password"
          />
        </Field>

        <button type="submit" className="btn-primary w-full py-3">
          {t("Accedi", "Sign in")}
        </button>
      </form>

      <AuthDivider />

      <GoogleButton
        label={t("Accedi con Google", "Sign in with Google")}
        next={redirectTo}
      />
    </AuthShell>
  );
};

export default Login;
