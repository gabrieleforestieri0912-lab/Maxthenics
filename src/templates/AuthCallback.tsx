"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getSupabaseBrowser } from "../lib/supabase-browser";
import { postAuthPath, recallNextPath } from "../lib/onboarding";
import EmptyState from "../components/EmptyState";
import Button from "../components/Button";

const AuthCallback: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { fetchCurrentUser } = useAuth();
  const [status, setStatus] = useState<"syncing" | "error">("syncing");

  useEffect(() => {
    let active = true;

    const finish = async () => {
      // Google o Supabase segnalano rifiuti e scadenze nell'indirizzo, in query o nel frammento
      const { search, hash } = window.location;
      if (new URLSearchParams(search).has("error") || new URLSearchParams(hash.slice(1)).has("error")) throw new Error("oauth");

      // Il client scambia da solo ?code= con la sessione appena nasce, e getSession lo aspetta:
      // un secondo scambio a mano fallirebbe perche' il codice vale una volta sola.
      const { data, error } = await getSupabaseBrowser().auth.getSession();
      if (error || !data.session) throw error ?? new Error("no session");

      const res = await fetch("/api/auth/supabase-callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: data.session.access_token }),
        credentials: "include",
      });
      if (!res.ok) throw new Error(`callback ${res.status}`);

      await fetchCurrentUser();
      if (active) navigate(postAuthPath(data.session.user.email, recallNextPath()), { replace: true });
    };

    finish().catch((error) => {
      console.error("Google sign-in:", error instanceof Error ? error.message : error);
      if (active) setStatus("error");
    });
    return () => {
      active = false;
    };
  }, [navigate, fetchCurrentUser]);

  if (status === "error") {
    return (
      <div className="page-shell flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <EmptyState
            icon={AlertCircle}
            title={t("Errore di accesso", "Sign-in error")}
            description={t(
              "Impossibile completare l'accesso con Google. Riprova.",
              "Could not complete Google sign-in. Please try again."
            )}
          >
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate("/login", { replace: true })}
            >
              {t("Torna al login", "Back to login")}
            </Button>
          </EmptyState>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell flex items-center justify-center px-6">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-200 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-5">
          <Loader2 className="w-5 h-5 text-red-500 animate-spin" aria-hidden />
        </div>
        <p className="meta-mono">{t("Accesso in corso...", "Signing in...")}</p>
      </div>
    </div>
  );
};

export default AuthCallback;
