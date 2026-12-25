import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getEnv } from '@/lib/env';
import { getStripe } from '@/lib/clients';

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
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { userId, items, tier } = session.metadata ?? {};
        if (!userId || userId === 'guest') break;

        if (session.mode === 'subscription') {
          if (tier) await User.findByIdAndUpdate(userId, { subscriptionStatus: 'active', subscriptionTier: tier });
        } else if (items) {
          // Un acquisto singolo non tocca mai l'abbonamento
          const ids = (JSON.parse(items) as Array<{ id?: string }>)
            .map((item) => item.id)
            .filter((id): id is string => typeof id === 'string');
          const user = await User.findById(userId);
          if (!user) throw new Error(`User ${userId} not found`);
          await User.findByIdAndUpdate(userId, { purchases: [...new Set([...user.purchases, ...ids])] });
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const { userId, tier } = subscription.metadata ?? {};
        if (userId) {
          await User.findByIdAndUpdate(userId, {
            subscriptionStatus: subscription.status === 'active' ? 'active' : 'inactive',
            subscriptionTier: tier || 'free',
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;
        if (userId) {
          await User.findByIdAndUpdate(userId, { subscriptionStatus: 'canceled', subscriptionTier: 'free' });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
