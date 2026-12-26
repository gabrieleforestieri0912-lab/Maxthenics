import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getStripe } from '@/lib/clients';
import { getUserId } from '@/lib/auth';
import { roomAccessUntil } from '@/lib/access';
import { STRIPE_APP, getCustomerId } from '@/lib/fulfillment';
import { PAYMENTS_ENABLED } from '@/config/beta';
import { getProgramByIdList } from '@/data/programs';
import { roomPlans } from '@/data/room';

/** Titolo e prezzo vengono dal catalogo del server, mai dal browser. */
function findProduct(id: string) {
  const room = roomPlans.find((plan) => plan.id === id);
  if (room) {
    return { id, title: room.title, price: room.price, image: '/Img/programs.jpg', description: 'Pagamento unico, senza rinnovo automatico' };
  }
  const program = getProgramByIdList(id);
  if (!program || String(program.id) !== id || program.price <= 0) return null;
  return { id, title: program.title, price: program.price, image: program.image, description: `Livello: ${program.level}` };
}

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
    const { cartItems } = (await request.json()) as { cartItems?: Array<{ id?: string }> };
    const ids = Array.isArray(cartItems) ? [...new Set(cartItems.map((item) => String(item?.id)))] : [];
    const products = ids.map(findProduct).filter((p) => p !== null);
    if (products.length === 0 || products.length !== ids.length) {
      return NextResponse.json({ message: 'Carrello non valido' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'Accedi per acquistare' }, { status: 401 });
    }

    const owned = products.filter((p) => user.purchases.includes(p.id));
    if (owned.length > 0) {
      return NextResponse.json({ message: `Hai già acquistato: ${owned.map((p) => p.title).join(', ')}` }, { status: 409 });
    }
    const roomUntil = roomAccessUntil(user);
    if (roomUntil && products.some((p) => p.id.startsWith('room-'))) {
      return NextResponse.json({ message: `Hai già accesso alla Room fino al ${roomUntil}` }, { status: 409 });
    }

    // Si torna sul dominio da cui si è partiti: il cookie di accesso vale solo lì
    const { origin } = new URL(request.url);
    const session = await getStripe().checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer: await getCustomerId(user),
      line_items: products.map((product) => ({
        price_data: {
          currency: 'eur',
          product_data: {
            name: product.title,
            description: product.description,
            images: [new URL(product.image, origin).toString()],
          },
          unit_amount: Math.round(product.price * 100),
        },
        quantity: 1,
      })),
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${products.some((p) => p.id.startsWith('room-')) ? '/calisthenics-room' : '/cart'}`,
      metadata: { app: STRIPE_APP, userId, items: JSON.stringify(products.map((p) => ({ id: p.id }))) },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Errore durante il checkout' }, { status: 500 });
  }
}
