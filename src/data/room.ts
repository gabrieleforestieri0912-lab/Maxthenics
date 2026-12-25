/** Accessi alla Calisthenics Room: pagamento unico, senza rinnovo automatico. */
export interface RoomPlan {
  id: string;
  months: number;
  price: number;
  title: string;
  titleEn: string;
}

export const roomPlans: RoomPlan[] = [
  { id: 'room-1m', months: 1, price: 79, title: 'Calisthenics Room - 1 mese', titleEn: 'Calisthenics Room - 1 month' },
  { id: 'room-6m', months: 6, price: 297, title: 'Calisthenics Room - 6 mesi', titleEn: 'Calisthenics Room - 6 months' },
  { id: 'room-12m', months: 12, price: 547, title: 'Calisthenics Room - 1 anno', titleEn: 'Calisthenics Room - 1 year' },
];

/** Voce salvata tra gli acquisti dell'utente: `room-6m@2027-06-25`. */
export function roomPurchase(plan: RoomPlan, paidAt: Date): string {
  const end = new Date(paidAt);
  const day = end.getUTCDate();
  end.setUTCMonth(end.getUTCMonth() + plan.months);
  // 31 gennaio + 1 mese = ultimo giorno di febbraio, non 3 marzo
  if (end.getUTCDate() !== day) end.setUTCDate(0);
  return `${plan.id}@${end.toISOString().slice(0, 10)}`;
}
