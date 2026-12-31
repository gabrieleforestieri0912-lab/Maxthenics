import { NextResponse } from 'next/server';
import { CONNECT_COOKIE, CONNECT_TTL_SECONDS, createConnect } from '@/lib/agentcloud';
import { getUserId } from '@/lib/auth';

/** Avvia il collegamento: restituisce la pagina di consenso di AgentCloud. */
export async function POST(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  const { url, verifier } = createConnect(userId);
  const response = NextResponse.json({ url });
  response.cookies.set(CONNECT_COOKIE, verifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    // lax: il cookie viaggia nel ritorno da AgentCloud, che è una navigazione GET
    sameSite: 'lax',
    path: '/api/agentcloud',
    maxAge: CONNECT_TTL_SECONDS,
  });
  return response;
}
