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
      "Una piattaforma di calisthenics: 15 programmi settimana per settimana, un generatore di schede con AI, Sthenox (un coach AI in chat) e la Calisthenics Room, il coaching 1:1 con una persona.",
    tag: "Piattaforma",
    questionEn: "What is Maxthenics?",
    answerEn:
      "A calisthenics platform: 15 week-by-week programs, an AI plan generator, Sthenox (an AI chat coach) and the Calisthenics Room, 1:1 coaching with a person.",
    tagEn: "Platform",
  },
  {
    question: "Quanto costa?",
    answer:
      "Tre programmi, la chat e tre schede AI ogni 30 giorni sono gratuiti. Gli altri programmi si comprano una volta, da 39 a 169 euro, oppure si aprono tutti con un piano da 7,99 euro al mese. La Room parte da 79 euro.",
    tag: "Prezzi",
    questionEn: "How much does it cost?",
    answerEn:
      "Three programs, the chat and three AI plans every 30 days are free. The other programs are a one-time purchase, from 39 to 169 euros, or you can open them all with a plan from 7.99 euros a month. The Room starts at 79 euros.",
    tagEn: "Prices",
  },
  {
    question: "Come disdico un piano?",
    answer:
      "Dalla dashboard, con il pulsante \"Disdici il piano\". Resta attivo fino alla fine del mese già pagato e poi non si rinnova. I programmi comprati singolarmente restano tuoi.",
    tag: "Piani",
    questionEn: "How do I cancel a plan?",
    answerEn:
      "From your dashboard, with the \"Cancel plan\" button. It stays active until the end of the month you already paid for, then it doesn't renew. Programs you bought individually stay yours.",
    tagEn: "Plans",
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