import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { getUserId } from '@/lib/auth';
import { getStripe } from '@/lib/clients';
import { fulfillCheckout } from '@/lib/fulfillment';

/** Al ritorno dal pagamento: chiede a Stripe com'è andata e consegna subito, senza aspettare il webhook. */
export async function POST(request: Request) {
  const userId = getUserId(request);
  if (!userId) {
    return NextResponse.json({ message: 'Accedi per verificare il pagamento' }, { status: 401 });
  }
  try {
    const { sessionId } = (await request.json()) as { sessionId?: unknown };
    if (typeof sessionId !== 'string' || !/^cs_\w+$/.test(sessionId)) {
      return NextResponse.json({ message: 'Pagamento non trovato' }, { status: 404 });
    }
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.userId !== userId) {
      return NextResponse.json({ message: 'Pagamento non trovato' }, { status: 404 });
    }

    const paid = session.status === 'complete' && session.payment_status !== 'unpaid';
    if (paid) {
      await dbConnect();
      await fulfillCheckout(session);
    }
    const kind = session.mode === 'subscription' ? 'plan' : session.metadata.items?.includes('room-') ? 'room' : 'programs';
    return NextResponse.json({ paid, kind });
  } catch (error) {
    console.error('Confirm error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Verifica non riuscita' }, { status: 502 });
  }
}
