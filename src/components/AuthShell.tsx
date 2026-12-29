import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SEO from "./SEO";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { rememberNextPath } from "../lib/onboarding";
import { getSupabaseBrowser } from "../lib/supabase-browser";

interface AuthShellProps {
  seoTitle: string;
  /** Short line above the title, e.g. "Bentornato su" */
  titleLead: string;
  titleAccent?: string;
  description: string;
  children: React.ReactNode;
  /** Footer line, e.g. "Non hai ancora un account?" */
  footerLead: string;
  footerActionLabel: string;
  footerActionTo: string;
}

const FIELD_CLASS = "input-field";

const LABEL_CLASS = "mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export function Field({
  label,
  htmlFor,
  children,
  action,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className={LABEL_CLASS}>
          {label}
        </label>
        {action}
      </div>
      {children}
    </div>
  );
}

export function PasswordInput({
  id,
  name,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}: {
  id?: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete?: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder="••••••••"
        autoComplete={autoComplete}
        className={`${FIELD_CLASS} pr-11`}
        required
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? t("Nascondi password", "Hide password") : t("Mostra password", "Show password")}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out"
      >
        <span className="sr-only">{visible ? t("Nascondi", "Hide") : t("Mostra", "Show")}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          {visible ? (
            <>
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" y1="2" x2="22" y2="22" />
            </>
          ) : (
            <>
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}

export function AuthDivider({ label }: { label?: string }) {
  const { t } = useLanguage();
  const text = label ?? t("oppure", "or");
  return (
    <div className="relative my-5">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-zinc-200 dark:border-white/10" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-white dark:bg-zinc-900 px-3 meta-mono">{text}</span>
      </div>
    </div>
  );
}

/** Accesso e registrazione con Google: stesso flusso, cambia solo l'etichetta. */
export function GoogleButton({ label, next }: { label: string; next?: string | null }) {
  const { t } = useLanguage();
  const { addNotification } = useAuth();
  const [loading, setLoading] = useState(false);

  // Tornando indietro da Google il browser ripristina la pagina com'era: il bottone va riattivato
  useEffect(() => {
    const reset = () => setLoading(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleClick = async () => {
    setLoading(true);
    try {
      rememberNextPath(next);
      // In caso di successo e' supabase-js a portare il browser su Google
      const { error } = await getSupabaseBrowser().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch {
      setLoading(false);
      addNotification(t("Accesso con Google non riuscito. Riprova.", "Google sign-in failed. Please try again."));
    }
  };

  return (
    <button type="button" onClick={handleClick} disabled={loading} aria-busy={loading || undefined} className="btn-secondary w-full py-3">
      <GoogleMark />
      {loading ? t("Apro Google…", "Opening Google…") : label}
    </button>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </svg>
  );
}

export default function AuthShell({
  seoTitle,
  titleLead,
  titleAccent = "Maxthenics",
  description,
  children,
  footerLead,
  footerActionLabel,
  footerActionTo,
}: AuthShellProps) {
  const { t } = useLanguage();
  return (
    <>
      <SEO title={seoTitle} />

      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
        <Link
          to="/"
          className="absolute top-6 left-6 sm:top-8 sm:left-8 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out group"
        >
          <ArrowLeft
            className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300 ease-out"
            aria-hidden
          />
          {t("Torna alla home", "Back home")}
        </Link>


        <div className="w-full max-w-sm mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-semibold text-zinc-900 dark:text-white">
              {titleLead} {titleAccent}
            </h1>
            <p className="mt-2 text-base">{description}</p>
          </header>

          <div className="card p-6">{children}</div>

          <div className="mt-6">
            <p className="text-[15px]">
              {footerLead}{" "}
              <Link to={footerActionTo} className="font-semibold text-zinc-900 underline underline-offset-4 dark:text-white transition-colors duration-300 ease-out">
                {footerActionLabel}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}