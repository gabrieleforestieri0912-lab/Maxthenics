/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getEnv } from '@/lib/env';
import { PAYMENTS_ENABLED } from '@/config/beta';
import { subscriptionPlans } from '@/config/plans';
import { getStripe } from '@/lib/clients';
import { getUserId } from '@/lib/auth';

const CLIENT_URL = getEnv().CLIENT_URL;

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
    await dbConnect();

    // Dal client arriva solo il piano: prezzo e tier vengono dalla configurazione
    const { priceId } = await request.json() as { priceId?: string };
    const plan = subscriptionPlans.find((p) => p.id === priceId);
    if (!plan || plan.price <= 0) {
      return NextResponse.json({ message: 'Piano non valido' }, { status: 400 });
    }

    const lineItem = {
      price_data: {
        currency: 'eur',
        product_data: {
          name: `Maxthenics ${plan.name}`,
          description: plan.description,
        },
        unit_amount: Math.round(plan.price * 100), // Cents
        recurring: {
          interval: plan.period?.toLowerCase() === 'anno' ? 'year' : 'month',
        },
      },
      quantity: 1,
    };
    const metadata = { userId, tier: plan.name.toLowerCase() };

    let customerId: string | null = null;
    if (userId) {
      const user = await User.findById(userId);
      if (user?.stripeCustomerId) {
        customerId = user.stripeCustomerId;
      } else if (user?.email) {
        try {
          const customer = await getStripe().customers.create({
            email: user.email,
            metadata: { userId: user._id.toString() },
          });
          customerId = customer.id;
          await User.findByIdAndUpdate(userId, { stripeCustomerId: customer.id });
        } catch (customerError) {
          console.error('Stripe customer creation error:', customerError instanceof Error ? customerError.message : 'Unknown error');
        }
      }
    }

    const successUrl = `${CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${CLIENT_URL}/#pricing`;

    const sessionParams: any = {
      payment_method_types: ['card'],
      line_items: [lineItem],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: { metadata },
      metadata,
    };

    if (customerId) {
      sessionParams.customer = customerId;
    }

    const session = await getStripe().checkout.sessions.create(sessionParams);

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Subscription checkout error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      {
        message: 'Errore durante il checkout abbonamento',
        error: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : undefined,
      },
      { status: 500 }
    );
  }
}