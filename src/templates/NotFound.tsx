"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import Button from "../components/Button";
import { useLanguage } from "../context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();
  // true solo nel client dopo l'hydrate, senza setState in un effect
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  return (
    <div className="page-shell flex items-center px-6 lg:px-8">
      {mounted && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="container-max w-full"
        >
          <p className="eyebrow">{t("Errore 404", "Error 404")}</p>
          <h1 className="page-title mt-3">{t("Questa pagina non esiste", "This page doesn't exist")}</h1>

          <p className="body-copy mt-4 max-w-lg">
            {t(
              "La pagina che stai cercando è stata spostata, eliminata o non è mai esistita.",
              "The page you are looking for was moved, deleted, or never existed."
            )}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button to="/" size="lg" className="w-full sm:w-auto">
              {t("Torna alla home", "Back to home")}
            </Button>
            <Button to="/programs" variant="secondary" size="lg" className="w-full sm:w-auto">
              {t("Vedi i programmi", "Browse programs")}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
