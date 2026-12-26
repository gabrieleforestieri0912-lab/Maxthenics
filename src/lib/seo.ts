import type { Metadata } from "next";
import { PAYMENTS_ENABLED } from "@/config/beta";
import { faqs } from "@/data/faq";
import { programData, type ProgramDataItem } from "@/data/programs";

// Indirizzo pubblico del sito. Quando maxthenics.com sarà registrato e collegato a Vercel basta cambiarlo qui e in public/llms.txt
export const SITE_URL = "https://maxthenics.vercel.app";
export const SITE_NAME = "Maxthenics";
export const SITE_TITLE = "Maxthenics - Calisthenics Mastery";
export const DEFAULT_IMAGE = `${SITE_URL}/maxthenics.png`;
export const SITE_DESCRIPTION =
  "Programmi di calisthenics settimana per settimana, generatore di schede con AI e coach in chat. Tre programmi sono gratuiti.";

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
  const image = absoluteImage(opts.image ?? "/maxthenics.png");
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
      images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }],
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
  return makeMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
    absoluteTitle: true,
  });
}

export function programsMetadata(): Metadata {
  return makeMetadata({
    title: "Programmi Calisthenics",
    description:
      "Programmi di calisthenics: tre percorsi base gratuiti, poi Front Lever, Planche, Handstand, Back Lever, Dragon Flag, ipertrofia e prehab.",
    path: "/programs",
  });
}

export function programDetailMetadata(program: ProgramDataItem): Metadata {
  return makeMetadata({
    title: `${program.title} | Protocollo`,
    description: program.description,
    path: `/program/${program.id}`,
    image: program.image,
  });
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
    title: "Guida Calisthenics",
    description:
      "Guida completa al calisthenics: tecniche, progressioni, esercizi e programmi per principianti e atleti avanzati. Impara Front Lever, Planche e molto altro.",
    path: "/guide",
    type: "article",
  });
}

export function coachingMetadata(): Metadata {
  return makeMetadata({
    title: "Calisthenics Room - Coaching 1:1",
    description:
      "Coaching di calisthenics con una videochiamata 1:1 a settimana, una di gruppo e un programma scritto per te.",
    path: "/calisthenics-room",
  });
}

export function legalMetadata(title: string, description: string, path: string): Metadata {
  return makeMetadata({ title, description, path, noindex: true });
}

export function noindexMetadata(): Metadata {
  return makeMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
    noindex: true,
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
    logo: { "@type": "ImageObject", url: DEFAULT_IMAGE, width: 1200, height: 630 },
    image: DEFAULT_IMAGE,
    description: SITE_DESCRIPTION,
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
      headline: "Guida Completa al Calisthenics",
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

/* ------------------------------------------------------------------ */
/* Crawler-readable content snapshot (sr-only, server-rendered)        */
/* ------------------------------------------------------------------ */

export interface CrawlableContent {
  h1: string;
  paragraphs: string[];
  list?: string[];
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

export function homeCrawlable(): CrawlableContent {
  return {
    h1: SITE_TITLE,
    paragraphs: [
      SITE_DESCRIPTION,
      "Scegli uno dei tre programmi base gratuiti, oppure fatti scrivere una scheda dall'AI in base a livello, obiettivo, attrezzatura e giorni. Il coach AI Sthenox risponde in chat su tecnica, varianti e volume.",
      "Ci sono programmi per Front Lever, Planche, Handstand, Back Lever, Dragon Flag, Human Flag, anelli, ipertrofia e prehab.",
    ],
    list: faqs.map((f) => `${f.question} ${f.answer}`),
  };
}

export function programsCrawlable(): CrawlableContent {
  return {
    h1: "Programmi Calisthenics",
    paragraphs: [
      "I tre programmi base sono gratuiti. Gli altri si comprano singolarmente o si aprono con un piano mensile.",
    ],
    list: getAllPrograms().map((p) => {
      return `${p.title} (${p.level}, ${p.duration}, ${priceLabel(p)}): ${p.description}`;
    }),
  };
}

function priceLabel(program: ProgramDataItem): string {
  if (program.price === 0) return "Gratuito";
  return PAYMENTS_ENABLED ? `${program.price} €` : "in arrivo";
}

export function programCrawlable(program: ProgramDataItem): CrawlableContent {
  return {
    h1: program.title,
    paragraphs: [
      program.description,
      `Livello: ${program.level}. Durata: ${program.duration}. Intensità: ${program.intensity}. Prezzo: ${priceLabel(program)}.`,
      "Il programma alterna fasi di accumulo e di intensificazione, con settimane di scarico per recuperare.",
    ],
    list: program.features,
  };
}

/* ------------------------------------------------------------------ */
/* Route resolution for the catch-all page                             */
/* ------------------------------------------------------------------ */

export interface ResolvedRoute {
  metadata: Metadata;
  jsonLd: JsonLd | JsonLd[];
  crawlable?: CrawlableContent;
}

const STATIC_NOINDEX_PATHS = new Set([
  "/cart",
  "/create",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/my-program",
  "/my-workouts",
  "/purchase-history",
  "/chat",
  "/auth/callback",
  "/success",
  "/feedback",
  "/welcome",
]);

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
        crawlable: programCrawlable(program),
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
        crawlable: undefined,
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
        crawlable: programsCrawlable(),
      };
    case "guide":
      return { metadata: guideMetadata(), jsonLd: guideJsonLd(), crawlable: undefined };
    case "calisthenics-room":
      return { metadata: coachingMetadata(), jsonLd: [], crawlable: undefined };
    case "privacy":
      return {
        metadata: legalMetadata(
          "Privacy Policy",
          "Informativa sulla privacy di Maxthenics: come trattiamo i tuoi dati personali.",
          "/privacy"
        ),
        jsonLd: [],
        crawlable: undefined,
      };
    case "terms":
      return {
        metadata: legalMetadata(
          "Termini e Condizioni",
          "Termini e condizioni di utilizzo della piattaforma Maxthenics.",
          "/terms"
        ),
        jsonLd: [],
        crawlable: undefined,
      };
    default:
      if (STATIC_NOINDEX_PATHS.has(path)) {
        return { metadata: noindexMetadata(), jsonLd: [], crawlable: undefined };
      }
      // Unknown route → soft 404: keep noindex so crawlers drop it.
      return { metadata: noindexMetadata(), jsonLd: [], crawlable: undefined };
  }
}