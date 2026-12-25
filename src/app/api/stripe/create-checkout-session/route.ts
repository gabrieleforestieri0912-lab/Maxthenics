import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getEnv } from '@/lib/env';
import { getStripe } from '@/lib/clients';
import { getUserId } from '@/lib/auth';
import { PAYMENTS_ENABLED } from '@/config/beta';
import { getProgramByIdList, type ProgramDataItem } from '@/data/programs';

const CLIENT_URL = getEnv().CLIENT_URL;

export async function POST(request: Request) {
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json({ message: 'I pagamenti non sono ancora attivi' }, { status: 503 });
  }
  // Mai fidarsi di un userId dal body: lega cliente Stripe e acquisti all'account
  const userId = getUserId(request);
  if (!userId) {
    return NextResponse.json({ message: 'Accedi per acquistare' }, { status: 401 });
  }
  try {
    await dbConnect();

    const { cartItems } = await request.json() as { cartItems?: Array<{ id?: string }> };

    // Dal client arriva solo l'id: titolo e prezzo vengono dal catalogo
    const programs = [...new Set((cartItems ?? []).map((item) => String(item?.id)))].map((id) => getProgramByIdList(id));
    if (programs.length === 0 || !programs.every((p): p is ProgramDataItem => !!p && p.price > 0)) {
      return NextResponse.json({ message: 'Carrello non valido' }, { status: 400 });
    }

    const lineItems = programs.map((program) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: program.title,
          description: program.level,
          images: [new URL(program.image, CLIENT_URL).toString()],
        },
        unit_amount: Math.round(program.price * 100),
      },
      quantity: 1,
    }));

    let customerId: string | null = null;
    const user = await User.findById(userId);
    if (user?.stripeCustomerId) {
      customerId = user.stripeCustomerId;
    } else if (user?.email) {
      try {
        const customer = await getStripe().customers.create({
          email: user.email,
          metadata: { userId },
        });
        customerId = customer.id;
        await User.findByIdAndUpdate(userId, { stripeCustomerId: customer.id });
      } catch (customerError) {
        console.error('Stripe customer creation error:', customerError instanceof Error ? customerError.message : 'Unknown error');
        // Continue without customer ID
      }
    }

    // Build success and cancel URLs
    const successUrl = `${CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${CLIENT_URL}/cart`;

    // Validate URLs are from same origin
    if (!successUrl.startsWith('http://') && !successUrl.startsWith('https://')) {
      throw new Error('Invalid CLIENT_URL for success redirect');
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId,
        items: JSON.stringify(programs.map((p) => ({ id: String(p.id) }))),
      },
    };

    // Only add customer if we have one
    if (customerId) {
      sessionParams.customer = customerId;
    }

    const session = await getStripe().checkout.sessions.create(sessionParams);

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      {
        message: 'Errore durante il checkout',
        error: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : undefined,
      },
      { status: 500 }
    );
  }
}