import type { Metadata } from "next";
import { PAYMENTS_ENABLED } from "@/config/beta";
import { COMPANY, CONTACT_EMAIL } from "@/config/company";
import { faqs } from "@/data/faq";
import { programData, type ProgramDataItem } from "@/data/programs";

// Indirizzo pubblico del sito. Quando maxthenics.com sarà registrato e collegato a Vercel basta cambiarlo qui e in public/llms.txt
export const SITE_URL = "https://maxthenics.vercel.app";
export const SITE_NAME = "Maxthenics";
/** Titoli scritti come si cerca su Google, sotto i 60 caratteri compreso "| Maxthenics". */
export const SEO_TITLES = {
  home: "Programmi di calisthenics e schede gratis",
  programs: "Programmi di calisthenics per ogni livello",
  guide: "Guida al calisthenics: come iniziare",
  room: "Coaching calisthenics online 1:1",
} as const;
export const SITE_TITLE = `${SEO_TITLES.home} | ${SITE_NAME}`;
export const DEFAULT_IMAGE = `${SITE_URL}/maxthenics.png`;
export const SITE_DESCRIPTION =
  "Sedici programmi di calisthenics settimana per settimana: trazioni, front lever, planche, handstand e anelli. Tre sono gratuiti e adatti a chi inizia.";

const CATEGORIES = ["workout", "frontLever", "planche", "skills"] as const;

export type CategoryName = (typeof CATEGORIES)[number];

export function getAllPrograms(): ProgramDataItem[] {
  return CATEGORIES.flatMap((c) => programData[c]);
}

export function getProgramById(id: string | number): ProgramDataItem | undefined {
  const numeric = typeof id === "number" ? id : parseInt(id, 10);
  return getAllPrograms().find((p) => p.id === numeric);
}

export function getProgramCategory(id: string | number): CategoryName | undefined {
  const numeric = typeof id === "number" ? id : parseInt(id, 10);
  for (const c of CATEGORIES) {
    if (programData[c].some((p) => p.id === numeric)) return c;
  }
  return undefined;
}

/** I nomi del catalogo sono evocativi: qui c'e' la skill con le parole di chi la cerca. */
const PROGRAM_SEO_TITLES: Record<number, string> = {
  101: "Calisthenics per principianti, gratis",
  102: "Allenamento core a corpo libero, gratis",
  103: "Prime trazioni, piegamenti e dip, gratis",
  201: "Tuck front lever: programma di 8 settimane",
  202: "Straddle front lever e primi muscle-up",
  203: "Full front lever: programma completo",
  301: "Planche lean e tuck planche: programma",
  302: "Straddle planche: programma completo",
  303: "Full planche: programma di 14 settimane",
  401: "Handstand: dal muro alla verticale libera",
  402: "Back lever e german hang: programma",
  403: "Human flag: programma e progressioni",
  404: "Dragon flag: programma e progressioni",
  405: "Prehab per spalle, gomiti, polsi e schiena",
  406: "Ipertrofia a corpo libero: scheda completa",
  407: "Calisthenics agli anelli: programma",
};

export function programSeoTitle(program: Pick<ProgramDataItem, "id" | "title">): string {
  return PROGRAM_SEO_TITLES[program.id] ?? program.title;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path}`;
}

export function absoluteImage(image: string): string {
  if (image.startsWith("http")) return image;
  return `${SITE_URL}${image}`;
}

export type JsonLd = Record<string, unknown>;

/* ------------------------------------------------------------------ */
/* Metadata builders                                                   */
/* ------------------------------------------------------------------ */

interface MetaOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  type?: "website" | "article";
  /** Skip the "%s | Maxthenics" title template (used on the homepage). */
  absoluteTitle?: boolean;
}

function makeMetadata(opts: MetaOptions): Metadata {
  const url = absoluteUrl(opts.path);
  // Il logo e' quadrato: nelle anteprime social va una copertina, tutte 1280x960
  const image = absoluteImage(opts.image ?? "/Img/stencil/203.png");
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type: opts.type ?? "website",
      locale: "it_IT",
      url,
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      images: [{ url: image, width: 1280, height: 960, alt: opts.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [image],
    },
  };
}

export function homeMetadata(): Metadata {
  return makeMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/", absoluteTitle: true });
}

export function programsMetadata(): Metadata {
  return makeMetadata({
    title: SEO_TITLES.programs,
    description:
      "Front lever, planche, handstand, back lever, human flag, anelli e ipertrofia: 16 programmi di calisthenics con serie, ripetizioni e recuperi. Tre sono gratis.",
    path: "/programs",
  });
}

export function programDetailMetadata(program: ProgramDataItem): Metadata {
  return makeMetadata({
    title: programSeoTitle(program),
    description: `${program.description} Calisthenics, ${program.duration.toLowerCase()}, livello ${program.level.toLowerCase()}, ${priceLabel(program)}.`,
    path: `/program/${program.id}`,
    image: program.image,
  });
}

function priceLabel(program: ProgramDataItem): string {
  if (program.price === 0) return "gratuito";
  return PAYMENTS_ENABLED ? `${program.price} €` : "in arrivo";
}

export function programContentMetadata(program: ProgramDataItem): Metadata {
  return makeMetadata({
    title: `${program.title} | Contenuti`,
    description: `Contenuti del programma ${program.title}: schede e progressioni.`,
    path: `/program/${program.id}/content`,
    image: program.image,
    noindex: true,
  });
}

export function guideMetadata(): Metadata {
  return makeMetadata({
    title: SEO_TITLES.guide,
    description:
      "Come iniziare il calisthenics: intensità e volume, come imparare una skill, forza, ipertrofia, programmazione, alimentazione, recupero e scarico.",
    path: "/guide",
    type: "article",
  });
}

export function coachingMetadata(): Metadata {
  return makeMetadata({
    title: SEO_TITLES.room,
    description:
      "Coaching di calisthenics con una videochiamata 1:1 a settimana, una di gruppo e un programma scritto per te.",
    path: "/calisthenics-room",
  });
}

export function legalMetadata(title: string, description: string, path: string): Metadata {
  return makeMetadata({ title, description, path, noindex: true });
}

export function noindexMetadata(path: string): Metadata {
  return makeMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path,
    noindex: true,
    absoluteTitle: true,
  });
}

/* ------------------------------------------------------------------ */
/* Structured data (JSON-LD) builders                                  */
/* ------------------------------------------------------------------ */

export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: DEFAULT_IMAGE, width: 1024, height: 1024 },
    image: DEFAULT_IMAGE,
    description: SITE_DESCRIPTION,
    email: CONTACT_EMAIL,
    parentOrganization: { "@type": "Organization", name: COMPANY },
    sameAs: [],
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: "it-IT",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function faqPageJsonLd(
  items: { question: string; answer: string }[],
  id = `${SITE_URL}/#faq`
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": id,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[]
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function homeJsonLd(): JsonLd[] {
  return [faqPageJsonLd(faqs)];
}

export function programJsonLd(program: ProgramDataItem, category?: CategoryName): JsonLd[] {
  const url = `/program/${program.id}`;
  const forSale = program.price === 0 || PAYMENTS_ENABLED;
  return [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Programmi Calisthenics", path: "/programs" },
      { name: program.title, path: url },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${SITE_URL}${url}#product`,
      name: program.title,
      alternateName: programSeoTitle(program),
      description: program.description,
      image: absoluteImage(program.image),
      brand: { "@type": "Brand", name: SITE_NAME },
      category,
      additionalProperty: [
        { "@type": "PropertyValue", name: "Livello", value: program.level },
        { "@type": "PropertyValue", name: "Durata", value: program.duration },
        { "@type": "PropertyValue", name: "Intensità", value: program.intensity },
      ],
      ...(forSale && {
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}${url}`,
          priceCurrency: "EUR",
          price: program.price,
          availability: "https://schema.org/InStock",
          seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        },
      }),
    },
    faqPageJsonLd(PROGRAM_FAQS, `${SITE_URL}${url}#faq`),
  ];
}

export function guideJsonLd(): JsonLd[] {
  return [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Guida Calisthenics", path: "/guide" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: SEO_TITLES.guide,
      description: guideMetadata().description,
      image: DEFAULT_IMAGE,
      url: `${SITE_URL}/guide`,
      inLanguage: "it-IT",
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      publisher: { "@id": `${SITE_URL}/#organization` },
      mainEntityOfPage: `${SITE_URL}/guide`,
    },
  ];
}

export const PROGRAM_FAQS = [
  {
    question: "Quanto dura l'accesso al programma?",
    answer:
      "I programmi gratuiti e quelli che compri restano nel tuo account. Con un piano mensile o con la Room li apri tutti finché l'accesso è attivo.",
  },
  {
    question: "Ho bisogno di attrezzatura specifica?",
    answer:
      "La maggior parte dei nostri programmi richiede attrezzatura base da Calisthenics: sbarra per trazioni, parallele e anelli. Per programmi avanzati potrebbero essere utili bande elastiche o zavorre.",
  },
  {
    question: "E se il programma è troppo difficile per me?",
    answer:
      "Ogni programma è strutturato con propedeutiche graduali. Inoltre, forniamo alternative scalabili per ogni esercizio per adattarsi al tuo livello di partenza.",
  },
];

/* ------------------------------------------------------------------ */
/* Route resolution for the catch-all page                             */
/* ------------------------------------------------------------------ */

export interface ResolvedRoute {
  metadata: Metadata;
  jsonLd: JsonLd | JsonLd[];
}

export function resolveCatchAllRoute(slug: string[]): ResolvedRoute {
  const path = `/${slug.join("/")}`;
  const [first, second] = slug;

  // Program detail: /program/:id
  if (first === "program" && second && !slug[2]) {
    const program = getProgramById(second);
    if (program) {
      return {
        metadata: programDetailMetadata(program),
        jsonLd: programJsonLd(program, getProgramCategory(second)),
      };
    }
  }

  // Program content (protected): /program/:id/content
  if (first === "program" && second && slug[2] === "content") {
    const program = getProgramById(second);
    if (program) {
      return {
        metadata: programContentMetadata(program),
        jsonLd: [],
      };
    }
  }

  switch (first) {
    case "programs":
      return {
        metadata: programsMetadata(),
        jsonLd: [
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Programmi Calisthenics", path: "/programs" },
          ]),
        ],
      };
    case "guide":
      return { metadata: guideMetadata(), jsonLd: guideJsonLd() };
    case "calisthenics-room":
      return { metadata: coachingMetadata(), jsonLd: [] };
    case "privacy":
      return {
        metadata: legalMetadata(
          "Privacy Policy",
          "Informativa sulla privacy di Maxthenics: come trattiamo i tuoi dati personali.",
          "/privacy"
        ),
        jsonLd: [],
      };
    case "terms":
      return {
        metadata: legalMetadata(
          "Termini e Condizioni",
          "Termini e condizioni di utilizzo della piattaforma Maxthenics.",
          "/terms"
        ),
        jsonLd: [],
      };
    case "recesso":
      return {
        metadata: legalMetadata(
          "Recedere dal contratto",
          "Hai acquistato su Maxthenics da meno di 14 giorni? Recedi da qui e ricevi subito una ricevuta con data e ora.",
          "/recesso"
        ),
        jsonLd: [],
      };
    default:
      return { metadata: noindexMetadata(path), jsonLd: [] };
  }
}