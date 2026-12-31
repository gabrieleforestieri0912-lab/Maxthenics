import { NextResponse, type NextRequest } from 'next/server';
import { CONNECT_COOKIE, encryptKey, exchangeCode, revokeKey, saveLink, verifyConnect } from '@/lib/agentcloud';
import { getUserId } from '@/lib/auth';

/** Ritorno da AgentCloud: rimanda alla dashboard con l'esito in `?agentcloud=`. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const finish = (result: string) => {
    const response = NextResponse.redirect(new URL(`/dashboard?agentcloud=${result}`, request.nextUrl.origin));
    response.cookies.set(CONNECT_COOKIE, '', { path: '/api/agentcloud', maxAge: 0 });
    return response;
  };

  if (params.get('error')) return finish('denied');

  const verifier = request.cookies.get(CONNECT_COOKIE)?.value;
  const userId = verifyConnect(params.get('state'), verifier);
  // Anche la sessione deve essere quella che ha avviato il collegamento
  if (!userId || userId !== getUserId(request)) return finish('expired');

  const code = params.get('code');
  const account = code ? await exchangeCode(code, verifier!) : null;
  if (!account) return finish('error');
  try {
    await saveLink(userId, { key_encrypted: encryptKey(account.key), account_email: account.email });
    return finish('connected');
  } catch (error) {
    console.error('AgentCloud callback error:', error instanceof Error ? error.message : 'Unknown error');
    // Una chiave che non possiamo salvare non deve restare attiva
    await revokeKey(account.key);
    return finish('error');
  }
}
