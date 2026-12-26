import type Stripe from 'stripe';
import User from '@/models/User';
import { getStripe } from '@/lib/clients';
import { OWNER_EMAIL, sendEmail } from '@/lib/resend';
import { escHtml } from '@/lib/exportProgram';
import { hasActivePlan } from '@/lib/access';
import { roomPlans, roomPurchase } from '@/data/room';

/** Segna gli ordini di questo sito: l'account Stripe è condiviso con altri progetti. */
export const STRIPE_APP = 'maxthenics';

const idOf = (ref: string | { id: string } | null | undefined) => (typeof ref === 'string' ? ref : ref?.id);

/** Rilegge da Stripe se il cliente ha un abbonamento attivo: l'ordine degli eventi e i doppioni non contano. */
export async function syncSubscription(userId: string, customer: string) {
  const { data } = await getStripe().subscriptions.list({ customer, status: 'active', limit: 10 });
  const current = data.find((s) => s.metadata?.userId === userId && s.metadata?.tier);
  const plan = {
    subscriptionStatus: current ? 'active' : 'inactive',
    subscriptionTier: current?.metadata.tier ?? 'free',
  };
  await User.findByIdAndUpdate(userId, { stripeCustomerId: customer, ...plan });
  return plan;
}

/** Un piano che risulta attivo si ricontrolla su Stripe: se il webhook non arriva, un abbonamento finito resterebbe aperto. */
export async function refreshPlan<
  T extends { id: string; stripeCustomerId?: string | null; subscriptionStatus?: string; subscriptionTier?: string },
>(user: T): Promise<T> {
  if (!hasActivePlan(user) || !user.stripeCustomerId) return user;
  try {
    return { ...user, ...(await syncSubscription(user.id, user.stripeCustomerId)) };
  } catch (error) {
    // Stripe non risponde: chi ha pagato non deve restare fuori
    console.error('Plan refresh error:', error instanceof Error ? error.message : 'Unknown error');
    return user;
  }
}

/**
 * Consegna un checkout pagato. La chiamano sia il webhook sia la pagina di conferma,
 * quindi si può ripetere sulla stessa sessione senza danni.
 */
export async function fulfillCheckout(session: Stripe.Checkout.Session): Promise<void> {
  const { userId, items } = session.metadata ?? {};
  if (!userId || userId === 'guest') return;
  const customer = idOf(session.customer);

  if (session.mode === 'subscription') {
    if (customer) await syncSubscription(userId, customer);
    return;
  }
  if (!items || session.payment_status === 'unpaid') return;

  const user = await User.findById(userId);
  if (!user) throw new Error(`User ${userId} not found`);

  const paidAt = new Date(session.created * 1000);
  const bought = (JSON.parse(items) as Array<{ id?: string }>)
    .map((item) => item.id)
    .filter((id): id is string => typeof id === 'string')
    .map((id) => {
      const room = roomPlans.find((plan) => plan.id === id);
      return room ? roomPurchase(room, paidAt) : id;
    });
  const added = bought.filter((id) => !user.purchases.includes(id));
  if (added.length === 0) return;

  await User.findByIdAndUpdate(userId, {
    purchases: [...user.purchases, ...added],
    ...(customer && !user.stripeCustomerId ? { stripeCustomerId: customer } : {}),
  });

  const room = added.find((id) => id.startsWith('room-'));
  if (room) {
    // L'accesso è già salvato: un'email non partita non deve far fallire la consegna
    await sendEmail({
      to: OWNER_EMAIL,
      subject: 'Nuovo iscritto alla Calisthenics Room',
      html: `<p>${escHtml(user.name)} (${escHtml(user.email)}) ha acquistato la Calisthenics Room.</p><p>Accesso fino al ${room.split('@')[1]}. Scrivi per fissare la prima videochiamata.</p>`,
    }).catch((error) => console.error('Room email error:', error instanceof Error ? error.message : 'Unknown error'));
  }
}

/** Cliente Stripe dell'utente, creato al primo acquisto. */
export async function getCustomerId(user: { id: string; email: string; stripeCustomerId?: string | null }): Promise<string> {
  if (user.stripeCustomerId) return user.stripeCustomerId;
  const customer = await getStripe().customers.create({ email: user.email, metadata: { userId: user.id } });
  await User.findByIdAndUpdate(user.id, { stripeCustomerId: customer.id });
  return customer.id;
}
