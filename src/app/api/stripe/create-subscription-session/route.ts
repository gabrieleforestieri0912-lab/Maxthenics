import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { PAYMENTS_ENABLED } from '@/config/beta';
import { subscriptionPlans } from '@/config/plans';
import { getStripe } from '@/lib/clients';
import { getUserId } from '@/lib/auth';
import { STRIPE_APP, getCustomerId } from '@/lib/fulfillment';

export async function POST(request: Request) {
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json({ message: 'I pagamenti non sono ancora attivi' }, { status: 503 });
  }
  // Mai fidarsi di un userId dal body: lega cliente Stripe e acquisti all'account
  const userId = getUserId(request);
  if (!userId) {
    return NextResponse.json({ message: 'Accedi per abbonarti' }, { status: 401 });
  }
  try {
    // Dal client arriva solo il piano: prezzo e tier vengono dalla configurazione
    const { priceId } = (await request.json()) as { priceId?: string };
    const plan = subscriptionPlans.find((p) => p.id === priceId);
    if (!plan || plan.price <= 0) {
      return NextResponse.json({ message: 'Piano non valido' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'Accedi per abbonarti' }, { status: 401 });
    }

    // Chiesto a Stripe e non al database: due abbonamenti insieme sarebbero due addebiti al mese
    const customer = await getCustomerId(user);
    const { data: active } = await getStripe().subscriptions.list({ customer, status: 'active', limit: 1 });
    if (active.length > 0) {
      // shortcut: niente cambio piano diretto, serve il portale clienti di Stripe quando gli abbonati lo chiedono
      return NextResponse.json(
        { message: 'Hai già un piano attivo. Per cambiarlo disdici dalla dashboard e scegli il nuovo piano alla scadenza.' },
        { status: 409 },
      );
    }

    const metadata = { app: STRIPE_APP, userId, tier: plan.id };
    // Si torna sul dominio da cui si è partiti: il cookie di accesso vale solo lì
    const { origin } = new URL(request.url);
    const session = await getStripe().checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer,
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: { name: `Maxthenics ${plan.name}`, description: plan.description },
            unit_amount: Math.round(plan.price * 100),
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#pricing`,
      subscription_data: { metadata },
      metadata,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Subscription checkout error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Errore durante il checkout abbonamento' }, { status: 500 });
  }
}
