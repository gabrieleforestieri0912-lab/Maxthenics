"use client";

import React from "react";
import { Link } from "react-router-dom";
import LegalPage from "../components/LegalPage";
import { COMPANY, CONTACT_EMAIL } from "../config/company";
import { useLanguage } from "../context/LanguageContext";

const TermsPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <LegalPage
      seoTitle={t("Termini di Servizio", "Terms of Service")}
      eyebrow={t("Legale", "Legal")}
      title={t("Termini di Servizio", "Terms of Service")}
      intro={t(
        "Benvenuto in Maxthenics. Questi termini regolano il tuo accesso e utilizzo dei nostri servizi. Utilizzando Maxthenics, accetti di essere vincolato da questi termini.",
        "Welcome to Maxthenics. These terms govern your access to and use of our services. By using Maxthenics, you agree to be bound by these terms."
      )}
      lastUpdated={t("31 Dicembre 2026", "December 31, 2026")}
      sections={[
        {
          heading: t("1. Il servizio", "1. The service"),
          body: t(
            `Maxthenics è un servizio offerto da ${COMPANY}. Offre programmi di calisthenics, un generatore di schede con AI e un coach AI in chat. A pagamento offre anche programmi singoli, piani mensili e il coaching della Calisthenics Room. Il servizio può cambiare, avere errori o interrompersi.`,
            `Maxthenics is a service provided by ${COMPANY}. It offers calisthenics programs, an AI plan generator and an AI chat coach. It also sells single programs, monthly plans and Calisthenics Room coaching. The service may change, contain errors or be interrupted.`
          ),
        },
        {
          heading: t("2. Acquisti, piani e recesso", "2. Purchases, plans and withdrawal"),
          body: (
            <>
              {t(
                "I pagamenti passano da Stripe e i prezzi sono in euro. I programmi singoli si pagano una volta e restano nel tuo account. I piani mensili si rinnovano ogni mese finché non li disdici dalla dashboard: restano attivi fino alla fine del periodo pagato. La Calisthenics Room si paga una volta per la durata scelta e non si rinnova. Entro 14 giorni dall'acquisto puoi recedere senza dare spiegazioni e senza costi: compila il modulo ",
                "Payments go through Stripe and prices are in euros. Single programs are paid once and stay in your account. Monthly plans renew every month until you cancel from your dashboard, and stay active until the end of the paid period. The Calisthenics Room is paid once for the chosen duration and does not renew. Within 14 days of purchase you can withdraw without giving a reason and at no cost: fill in the form "
              )}
              <Link to="/recesso" className="font-semibold underline underline-offset-4">
                {t("Recedere dal contratto qui", "Withdraw from contract here")}
              </Link>
              {t(
                `, che trovi anche in fondo a ogni pagina e nella dashboard, oppure scrivi a ${CONTACT_EMAIL}. Dopo la conferma ricevi una ricevuta con data e ora. Ti rimborsiamo l'intero importo di quell'acquisto entro 14 giorni dalla tua comunicazione, con lo stesso metodo di pagamento, e l'accesso si chiude. La disdetta dalla dashboard ferma solo i rinnovi: per il rimborso serve il recesso.`,
                `, also at the bottom of every page and in your dashboard, or write to ${CONTACT_EMAIL}. After confirming you get a receipt with date and time. We refund the full amount of that purchase within 14 days of your notice, using the same payment method, and access closes. Cancelling from the dashboard only stops renewals: for a refund you need to withdraw.`
              )}
            </>
          ),
        },
        {
          heading: t("3. Salute e sicurezza", "3. Health and safety"),
          body: t(
            "I contenuti sono informativi e non sono un parere medico. Prima di iniziare chiedi a un medico se hai patologie, infortuni, sei in gravidanza o non ti alleni da tempo. Fermati se senti dolore, vertigini o fastidi insoliti. Scegli esercizi adatti al tuo livello.",
            "The content is informational and is not medical advice. Before starting, ask a doctor if you have medical conditions or injuries, are pregnant or haven't trained for a long time. Stop if you feel pain, dizziness or unusual discomfort. Choose exercises suited to your level."
          ),
        },
        {
          heading: t("4. Contenuti generati dall'AI", "4. AI-generated content"),
          body: t(
            "Le schede generate e le risposte di Sthenox sono prodotte in automatico e possono contenere errori. Nessuno le controlla prima che tu le legga. Usale con buon senso.",
            "Generated plans and Sthenox's answers are produced automatically and may contain errors. Nobody reviews them before you read them. Use common sense."
          ),
        },
        {
          heading: t("5. Il tuo account", "5. Your account"),
          body: t(
            "Fornisci dati corretti e tieni riservata la password. Non usare il servizio per scopi illegali, per disturbare altri utenti o per aggirarne i limiti tecnici.",
            "Provide accurate information and keep your password private. Do not use the service for illegal purposes, to disrupt other users or to bypass its technical limits."
          ),
        },
        {
          heading: t("6. Proprietà intellettuale", "6. Intellectual property"),
          body: t(
            `Testi, grafica e software di Maxthenics appartengono a ${COMPANY} e sono protetti dal diritto d'autore. Puoi usare le tue schede per allenarti, non rivenderle.`,
            `Maxthenics text, graphics and software belong to ${COMPANY} and are protected by copyright. You may use your plans to train, not resell them.`
          ),
        },
        {
          heading: t("7. Modifiche e legge applicabile", "7. Changes and governing law"),
          body: t(
            "Possiamo aggiornare questi termini: la data qui sotto indica l'ultima versione. Si applica la legge italiana, fermi i diritti che la legge riconosce ai consumatori.",
            "We may update these terms: the date below shows the latest version. Italian law applies, without prejudice to the rights the law grants consumers."
          ),
        },
        {
          heading: t("8. Contatti", "8. Contact"),
          body: t(
            `Maxthenics è un servizio di ${COMPANY}. Per domande su questi termini scrivi a ${CONTACT_EMAIL}.`,
            `Maxthenics is a service of ${COMPANY}. For questions about these terms write to ${CONTACT_EMAIL}.`
          ),
        },
      ]}
    />
  );
};

export default TermsPage;
