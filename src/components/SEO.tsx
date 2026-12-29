"use client";

import { useEffect } from "react";
import { SITE_NAME, SITE_TITLE } from "../lib/seo";

/**
 * Titolo della scheda durante la navigazione interna. Descrizione, canonical e anteprime
 * social le scrive il server da src/lib/seo.ts: ripeterle qui creava tag doppi e discordi.
 */
export default function SEO({ title }: { title?: string }) {
  const full = title ? `${title} | ${SITE_NAME}` : SITE_TITLE;
  useEffect(() => {
    const apply = () => {
      if (document.title !== full) document.title = full;
    };
    apply();
    // Al primo caricamento Next riscrive il titolo del server dopo di noi
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [full]);
  return null;
}
