import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import AppShell from "../../components/AppShell";
import StructuredData from "../../components/StructuredData";
import { PAYMENTS_ENABLED } from "../../config/beta";
import { getAllPrograms, resolveCatchAllRoute } from "../../lib/seo";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

/** Gli indirizzi sono tutti in generateStaticParams: gli altri rispondono 404 invece di una pagina vuota. */
export const dynamicParams = false;

const PUBLIC_PAGES = new Set(["programs", "program", "guide", "calisthenics-room"]);

const STATIC_SLUGS = [
  ["programs"],
  ["guide"],
  ["calisthenics-room"],
  ["privacy"],
  ["terms"],
  ["recesso"],
  ["connect", "agentcloud"],
  ["login"],
  ["register"],
  ["forgot-password"],
  ["reset-password"],
  ["cart"],
  ["create"],
  ["dashboard"],
  ["my-program"],
  ["my-workouts"],
  ["purchase-history"],
  ["chat"],
  ["auth", "callback"],
  ["success"],
  ["feedback"],
  ["welcome"],
];

export async function generateStaticParams() {
  const programSlugs = getAllPrograms().flatMap((program) => [
    { slug: ["program", String(program.id)] },
    { slug: ["program", String(program.id), "content"] },
    // Backwards-compatible /programs/:id URLs redirect to /program/:id
    { slug: ["programs", String(program.id)] },
  ]);
  return [...STATIC_SLUGS.map((slug) => ({ slug })), ...programSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return resolveCatchAllRoute(slug).metadata;
}

export default async function CatchAll({ params }: PageProps) {
  const { slug } = await params;
  // Backwards compatibility: /programs/:id → /program/:id
  if (slug[0] === "programs" && slug[1]) {
    permanentRedirect(`/program/${slug[1]}`);
  }
  // Pagamenti spenti: carrello, piani e coaching non sono aperti
  if (!PAYMENTS_ENABLED && ["cart", "pricing", "calisthenics-room"].includes(slug[0])) {
    redirect("/programs");
  }
  const route = resolveCatchAllRoute(slug);
  return (
    <>
      <StructuredData data={route.jsonLd} />
      <AppShell ssr={PUBLIC_PAGES.has(slug[0]) && slug[2] !== "content"} />
    </>
  );
}