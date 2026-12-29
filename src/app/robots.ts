import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Niente /_next/ qui: senza script, stili e immagini Google non riesce a vedere le pagine.
// Le pagine personali restano leggibili, altrimenti il loro noindex non verrebbe mai visto.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
