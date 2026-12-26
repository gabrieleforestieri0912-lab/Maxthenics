import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import dbConnect from '@/lib/db';
import { getEnv } from '@/lib/env';
import { getStripe } from '@/lib/clients';
import { STRIPE_APP, fulfillCheckout, syncSubscription } from '@/lib/fulfillment';

const endpointSecret = getEnv().STRIPE_WEBHOOK_SECRET;

// Ogni gestore si può ripetere senza danni: Stripe rinvia gli eventi e ritenta sui 500.
export async function POST(request: Request) {
  try {
    const body = await request.text();
    const sig = request.headers.get('stripe-signature');

    if (!sig) {
      console.error('Webhook error: Missing stripe-signature header');
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = getStripe().webhooks.constructEvent(body, sig, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err instanceof Error ? err.message : 'Unknown error');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    await dbConnect();

    switch (event.type) {
      case 'checkout.session.completed':
        if (event.data.object.metadata?.app === STRIPE_APP) await fulfillCheckout(event.data.object);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const { customer, metadata } = event.data.object;
        if (metadata?.app === STRIPE_APP && metadata.userId) {
          await syncSubscription(metadata.userId, typeof customer === 'string' ? customer : customer.id);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
