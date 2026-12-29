import type { Metadata } from "next";
import AppShell from "../components/AppShell";
import StructuredData from "../components/StructuredData";
import { homeJsonLd, homeMetadata } from "../lib/seo";

export const metadata: Metadata = homeMetadata();

export default function Home() {
  return (
    <>
      <StructuredData data={homeJsonLd()} />
      <AppShell ssr />
    </>
  );
}