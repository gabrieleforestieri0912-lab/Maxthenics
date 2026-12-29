import type { MetadataRoute } from "next";
import { PAYMENTS_ENABLED } from "@/config/beta";
import { absoluteUrl, getAllPrograms } from "@/lib/seo";

// Da aggiornare quando cambiano i contenuti: una data sempre nuova Google impara a ignorarla
const LAST_MOD = "2026-12-29";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/programs", "/guide", ...(PAYMENTS_ENABLED ? ["/calisthenics-room"] : [])];
  return [
    ...pages.map((path) => ({ url: absoluteUrl(path), lastModified: LAST_MOD })),
    ...getAllPrograms().map((program) => ({
      url: absoluteUrl(`/program/${program.id}`),
      lastModified: LAST_MOD,
      images: [absoluteUrl(program.image)],
    })),
  ];
}
