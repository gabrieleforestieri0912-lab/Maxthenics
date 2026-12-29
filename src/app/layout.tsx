import "./globals.css";
import ChatLayoutClient from "../components/ChatLayoutClient";
import Providers from "../components/Providers";
import StructuredData from "../components/StructuredData";
import { Metadata } from 'next';
import Script from 'next/script';
import React from 'react';
import { organizationJsonLd, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, websiteJsonLd } from '../lib/seo';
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
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  authors: [{ name: SITE_NAME }],
  icons: { icon: "/maxthenics.png", apple: "/maxthenics.png" },
};

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
if (googleVerification) {
  metadata.verification = { google: googleVerification };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${archivo.variable} dark`} suppressHydrationWarning>
      <body className="font-sans relative antialiased bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-200">
        {/* La pagina arriva gia' disegnata: chi usa il tema chiaro non deve vedere un lampo scuro */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("maxthenics-theme")==="light")document.documentElement.classList.remove("dark")}catch{}` }} />
        <StructuredData data={[organizationJsonLd(), websiteJsonLd()]} />
        <Providers>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">{children}</div>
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