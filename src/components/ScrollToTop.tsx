"use client";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Al primo caricamento la sezione può comparire dopo: si riprova per 2 secondi
    let tries = 0;
    const timer = setInterval(() => {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (target || ++tries >= 20) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  return null;
}
