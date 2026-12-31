"use client";

import React from "react";
import LegalPage from "../components/LegalPage";
import { COMPANY, CONTACT_EMAIL } from "../config/company";
import { useLanguage } from "../context/LanguageContext";

const PrivacyPolicyPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <LegalPage
      seoTitle={t("Privacy Policy", "Privacy Policy")}
      eyebrow={t("Legale", "Legal")}
      title={t("Informativa sulla Privacy", "Privacy Policy")}
      intro={t(
        "Qui trovi quali dati tratta Maxthenics, perché, chi li riceve e come puoi farli cancellare.",
        "This page explains what data Maxthenics handles, why, who receives it and how you can have it deleted."
      )}
      lastUpdated={t("31 Dicembre 2026", "December 31, 2026")}
      sections={[
        {
          heading: t("Titolare del trattamento", "Data controller"),
          body: t(
            `Maxthenics è un servizio di ${COMPANY}, titolare del trattamento dei tuoi dati personali. Per qualsiasi richiesta scrivi a ${CONTACT_EMAIL}.`,
            `Maxthenics is a service of ${COMPANY}, the controller of your personal data. For any request write to ${CONTACT_EMAIL}.`
          ),
        },
        {
          heading: t("Quali dati raccogliamo", "What data we collect"),
          body: t(
            "Account: nome, email e password (salvata solo in forma cifrata), oppure nome, email e foto se accedi con Google. Allenamento: quello che inserisci nel generatore, come età, peso, altezza, sesso, obiettivi e attrezzatura. Messaggi: le conversazioni con Sthenox e ciò che ci scrivi dalla pagina Contattaci o dal modulo di recesso. Acquisti: cosa hai comprato e lo stato del tuo piano.",
            "Account: name, email and password (stored only in hashed form), or name, email and photo if you sign in with Google. Training: what you enter in the generator, such as age, weight, height, sex, goals and equipment. Messages: your conversations with Sthenox and what you write to us from the Contact page or the withdrawal form. Purchases: what you bought and your plan status."
          ),
        },
        {
          heading: t("Dati sulla salute", "Health data"),
          body: t(
            "Infortuni, dolori e condizioni mediche sono facoltativi. Se li scrivi nel generatore o in chat, li usiamo solo per adattare la scheda o la risposta, con il tuo consenso, che dai inserendoli. Se preferisci non condividerli, lascia il campo vuoto.",
            "Injuries, pain and medical conditions are optional. If you enter them in the generator or chat, we use them only to adapt the plan or answer, based on the consent you give by entering them. If you prefer not to share them, leave the field blank."
          ),
        },
        {
          heading: t("Perché li usiamo", "Why we use them"),
          body: t(
            "Per farti accedere, generare le schede, rispondere in chat, mandarti le email necessarie (per esempio il cambio password), proteggere il servizio dagli abusi e capire in forma aggregata come viene usato il sito.",
            "To let you sign in, generate plans, answer in chat, send you necessary emails (such as password resets), protect the service from abuse and understand in aggregate how the site is used."
          ),
        },
        {
          heading: t("Chi li riceve", "Who receives them"),
          body: t(
            "Usiamo fornitori esterni: Supabase (database e accesso), Vercel (hosting e statistiche), Plausible (statistiche), Resend (email), Stripe (pagamenti: i dati della carta li vede solo Stripe), Google (se accedi con Google) e un fornitore di modelli AI, che riceve i dati del generatore e i messaggi della chat per produrre la risposta. Se colleghi AgentCloud, un altro servizio di Vertex Startup, riceve le schede che scegli di passargli; se dai il consenso, i suoi agenti possono leggere le tue schede e i programmi sbloccati finché non lo scolleghi. Alcuni possono trattare i dati fuori dall'Unione Europea. Non vendiamo i tuoi dati.",
            "We use external providers: Supabase (database and sign-in), Vercel (hosting and analytics), Plausible (analytics), Resend (email), Stripe (payments: only Stripe sees your card details), Google (if you sign in with Google) and an AI model provider, which receives generator data and chat messages to produce the answer. If you link AgentCloud, another Vertex Startup service, it receives the plans you choose to hand over; if you consent, its agents can read your plans and unlocked programs until you unlink it. Some may process data outside the European Union. We do not sell your data."
          ),
        },
        {
          heading: t("Cookie e memoria del browser", "Cookies and browser storage"),
          body: t(
            "Usiamo solo cookie tecnici: uno tiene aperta la sessione per 7 giorni, uno riconosce la chat di chi non ha un account per 30 giorni. Nel browser salviamo anche lingua, tema, preferenze di allenamento, schede e lezioni completate. Non usiamo cookie pubblicitari.",
            "We only use technical cookies: one keeps you signed in for 7 days, one recognises the chat of visitors without an account for 30 days. Your browser also stores language, theme, training preferences, plans and completed lessons. We use no advertising cookies."
          ),
        },
        {
          heading: t("Per quanto tempo", "How long we keep them"),
          body: t(
            "Teniamo i dati dell'account finché non chiedi di cancellarlo. Puoi eliminare le singole chat e le singole schede dalla tua area in qualsiasi momento.",
            "We keep account data until you ask us to delete it. You can delete individual chats and plans from your account at any time."
          ),
        },
        {
          heading: t("I tuoi diritti", "Your rights"),
          body: t(
            `Puoi chiedere di vedere, correggere, scaricare o cancellare i tuoi dati, limitarne l'uso o ritirare il consenso scrivendoci dalla pagina Contattaci o a ${CONTACT_EMAIL}. Puoi anche rivolgerti al Garante per la protezione dei dati personali.`,
            `You can ask to see, correct, download or delete your data, restrict its use or withdraw consent by writing to us from the Contact page or at ${CONTACT_EMAIL}. You can also contact your data protection authority.`
          ),
        },
        {
          heading: t("Modifiche", "Changes"),
          body: t(
            "Se cambia qualcosa di importante aggiorniamo questa pagina e la data qui sotto.",
            "If something important changes, we update this page and the date below."
          ),
        },
      ]}
    />
  );
};

export default PrivacyPolicyPage;
