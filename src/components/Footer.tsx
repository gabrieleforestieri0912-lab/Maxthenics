import React from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import Image from "next/image";
import { COMPANY, CONTACT_EMAIL } from "../config/company";
import { useLanguage } from "../context/LanguageContext";

interface IconProps {
  size?: number | string;
}

const InstagramIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);



const YoutubeIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

interface FooterLink {
  name: string;
  to: string;
}

interface FooterLinks {
  protocolli: FooterLink[];
  risorse: FooterLink[];
  legale: FooterLink[];
}

function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  const footerLinks: FooterLinks = {
    protocolli: [
      { name: t("Tutti i Programmi", "All Programs"), to: "/programs" },
      { name: "Front Lever", to: "/programs" },
      { name: "Planche", to: "/programs" },
      { name: t("Personalizzato", "Custom"), to: "/create" },
    ],
    risorse: [
      { name: t("Guida Tecnica", "Technique Guide"), to: "/guide" },
      { name: t("Chat AI", "AI Chat"), to: "/chat" },
      { name: "Calisthenics Room", to: "/calisthenics-room" },
      { name: "FAQ", to: "/#faq" },
      { name: t("Contattaci", "Contact Us"), to: "/feedback" },
    ],
    legale: [
      { name: "Privacy Policy", to: "/privacy" },
      { name: t("Termini di Servizio", "Terms of Service"), to: "/terms" },
      { name: t("Recedere dal contratto qui", "Withdraw from contract here"), to: "/recesso" },
      { name: t("Cookie Policy", "Cookie Policy"), to: "/privacy" },
    ],
  };

  const columns = [
    { title: t("Programmi", "Programs"), links: footerLinks.protocolli },
    { title: t("Risorse", "Resources"), links: footerLinks.risorse },
    { title: t("Legale", "Legal"), links: footerLinks.legale },
  ];

  return (
    <footer id="site-footer" className="border-t hairline px-6 pb-10 pt-16 lg:px-8">
      <div className="container-max">
        <div className="grid gap-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Image src="/maxthenics.png" alt="" width={32} height={32} className="h-8 w-auto" />
              <span className="text-xl font-semibold text-zinc-900 dark:text-white" style={{ fontStretch: "116%" }}>Maxthenics</span>
            </Link>
            <p className="mt-4 max-w-sm text-[15px]">
              {t(
                "Programmi di calisthenics settimana per settimana, generatore di schede con AI e coach in chat.",
                "Week-by-week calisthenics programs, an AI plan generator and a chat coach."
              )}
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { label: "Instagram", icon: <InstagramIcon size={18} />, href: "https://www.instagram.com/maxthenics" },
                { label: "YouTube", icon: <YoutubeIcon size={18} />, href: "https://www.youtube.com/@maxthenics" },
              ].map(({ label, icon, href }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="btn-secondary h-11 w-11">
                  {icon}
                </a>
              ))}
              <Link to="/feedback" aria-label={t("Contattaci", "Contact us")} className="btn-secondary h-11 w-11">
                <Mail size={18} />
              </Link>
            </div>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-[15px] font-semibold tracking-normal text-zinc-900 dark:text-white" style={{ fontStretch: "100%" }}>{title}</h2>
              <ul className="mt-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link to={link.to} className="inline-block py-1.5 text-[15px] text-zinc-600 transition-smooth hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-1 border-t hairline pt-6 text-sm">
          <p>© {currentYear} Maxthenics, {t("un servizio di", "a service of")} {COMPANY}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block break-all py-1.5 transition-smooth hover:text-zinc-900 dark:hover:text-white">{CONTACT_EMAIL}</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
