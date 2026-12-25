export interface FAQItemData {
  question: string;
  answer: string;
  tag?: string;
  // ── English translations (progressive enhancement: UI falls back to IT) ──
  questionEn?: string;
  answerEn?: string;
  tagEn?: string;
}

export const faqs: FAQItemData[] = [
  {
    question: "Cos'è Maxthenics?",
    answer:
      "Una piattaforma di calisthenics in beta gratuita: tre programmi base, un generatore di schede con AI e Sthenox, un coach AI in chat.",
    tag: "Piattaforma",
    questionEn: "What is Maxthenics?",
    answerEn:
      "A calisthenics platform in free beta: three foundation programs, an AI plan generator and Sthenox, an AI chat coach.",
    tagEn: "Platform",
  },
  {
    question: "Quanto costa?",
    answer:
      "Niente, durante la beta. I programmi avanzati sono segnati come \"in arrivo\" e non si possono ancora comprare. Non ti chiediamo una carta.",
    tag: "Beta",
    questionEn: "How much does it cost?",
    answerEn:
      "Nothing during the beta. Advanced programs are marked \"coming soon\" and can't be purchased yet. We don't ask for a card.",
    tagEn: "Beta",
  },
  {
    question: "È adatto ai principianti?",
    answer:
      "Sì. I tre programmi gratuiti sono pensati per chi inizia e ogni esercizio indica una versione più facile.",
    tag: "Livelli",
    questionEn: "Is it suitable for beginners?",
    answerEn:
      "Yes. The three free programs are made for beginners, and every exercise lists an easier version.",
    tagEn: "Levels",
  },
  {
    question: "Servono attrezzature?",
    answer:
      "Dipende. Per trazioni e dip servono una sbarra e delle parallele. Nel generatore indichi l'attrezzatura che hai e la scheda usa quella.",
    tag: "Attrezzatura",
    questionEn: "Do I need equipment?",
    answerEn:
      "It depends. Pull-ups and dips need a bar and parallel bars. In the generator you list the equipment you have and the plan uses that.",
    tagEn: "Equipment",
  },
  {
    question: "Come funziona Sthenox?",
    answer:
      "È un'intelligenza artificiale: scrivi una domanda e risponde su tecnica, varianti, volume e mobilità. Può sbagliare, non vede come ti muovi e non sostituisce un medico o un allenatore.",
    tag: "AI",
    questionEn: "How does Sthenox work?",
    answerEn:
      "It's an AI: you type a question and it answers on technique, variations, volume and mobility. It can make mistakes, can't see how you move and doesn't replace a doctor or a trainer.",
    tagEn: "AI",
  },
];