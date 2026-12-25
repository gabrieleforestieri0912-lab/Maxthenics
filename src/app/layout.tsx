import "./globals.css";
import ChatLayoutClient from "../components/ChatLayoutClient";
import Providers from "../components/Providers";
import StructuredData from "../components/StructuredData";
import { Metadata } from 'next';
import Script from 'next/script';
import React from 'react';
import { organizationJsonLd, SITE_URL, websiteJsonLd } from '../lib/seo';
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Archivo } from "next/font/google";

// Una sola famiglia: l'asse "wdth" allarga i titoli (vedi h1/h2 e page-title in globals.css)
const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Maxthenics - Programmi di calisthenics",
    template: "%s | Maxthenics",
  },
  description:
    "Programmi di calisthenics settimana per settimana, generatore di schede con AI e coach in chat. Tre programmi sono gratuiti.",
  keywords: [
    "calisthenics",
    "front lever",
    "planche",
    "programmi allenamento",
    "bodyweight training",
    "fitness",
    "calistenics",
  ],
  authors: [{ name: "Maxthenics" }],
  robots: {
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
    type: "website",
    locale: "it_IT",
    url: SITE_URL,
    siteName: "Maxthenics",
    title: "Maxthenics - Programmi di calisthenics",
    description:
      "Quindici programmi settimana per settimana, schede generate con l'AI e un coach in chat. Tre programmi sono gratuiti.",
    images: [
      {
        url: "/Img/programs/203.jpg",
        width: 1280,
        height: 960,
        alt: "Full front lever alla sbarra",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maxthenics - Programmi di calisthenics",
    description:
      "Quindici programmi settimana per settimana, schede generate con l'AI e un coach in chat. Tre programmi sono gratuiti.",
    images: ["/Img/programs/203.jpg"],
  },
  icons: {
    icon: "/maxthenics.png",
    apple: "/maxthenics.png",
  },
};

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
if (googleVerification) {
  metadata.verification = { google: googleVerification };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${archivo.variable} dark`}>
      <body className="font-sans relative antialiased bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-200">
        <StructuredData data={[organizationJsonLd(), websiteJsonLd()]} />
        <Providers>
          <div className="min-h-screen flex flex-col">
            <main className="flex-1">{children}</main>
            {/* Plausible Analytics (solo in produzione) */}
            {process.env.NODE_ENV === 'production' && (
              <Script
                defer
                data-domain="maxthenics.com"
                src="https://plausible.io/js/script.js"
              />
            )}
            <ChatLayoutClient />
          </div>
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}