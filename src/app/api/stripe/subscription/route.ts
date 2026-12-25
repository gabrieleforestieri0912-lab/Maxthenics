import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getUserId } from '@/lib/auth';
import { getStripe } from '@/lib/clients';

async function activeSubscriptions(request: Request) {
  const userId = getUserId(request);
  if (!userId) return null;
  await dbConnect();
  const user = await User.findById(userId);
  if (!user) return null;
  if (!user.stripeCustomerId) return [];
  const { data } = await getStripe().subscriptions.list({ customer: user.stripeCustomerId, status: 'active', limit: 10 });
  return data;
}

const reply = (cancelAt: number | null | undefined) =>
  NextResponse.json({ cancelAt: cancelAt ? new Date(cancelAt * 1000).toISOString() : null });

/** Data di fine se il piano è già stato disdetto. */
export async function GET(request: Request) {
  try {
    const active = await activeSubscriptions(request);
    if (!active) return NextResponse.json({ message: 'Non autorizzato' }, { status: 401 });
    return reply(active[0]?.cancel_at);
  } catch (error) {
    console.error('Subscription status error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Servizio non disponibile' }, { status: 502 });
  }
}

/** Disdice alla fine del periodo già pagato. */
export async function DELETE(request: Request) {
  try {
    const active = await activeSubscriptions(request);
    if (!active) return NextResponse.json({ message: 'Non autorizzato' }, { status: 401 });
    if (active.length === 0) return NextResponse.json({ message: 'Nessun piano attivo' }, { status: 404 });
    const updated = await Promise.all(
      active.map((s) => getStripe().subscriptions.update(s.id, { cancel_at_period_end: true })),
    );
    return reply(updated[0].cancel_at);
  } catch (error) {
    console.error('Cancel subscription error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Disdetta non riuscita. Riprova o scrivici.' }, { status: 502 });
  }
}
