"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const LINK_BASE =
  "inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-medium text-sm transition-smooth";

export default function NotFound() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="flex min-h-screen items-center px-6 lg:px-8">
      {mounted && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="container-max w-full"
        >
          <p className="eyebrow">Errore 404</p>
          <h1 className="page-title mt-3">Questa pagina non esiste</h1>

          <p className="body-copy mt-4 max-w-lg">
            La pagina che stai cercando è stata spostata, eliminata o non è mai esistita.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link href="/" className={`${LINK_BASE} btn-primary w-full sm:w-auto`}>
              Torna alla home
            </Link>
            <Link
              href="/programs"
              className={`${LINK_BASE} btn-secondary w-full sm:w-auto`}
            >
              Vedi i programmi
            </Link>
          </div>
        </motion.div>
      )}
    </main>
  );
}