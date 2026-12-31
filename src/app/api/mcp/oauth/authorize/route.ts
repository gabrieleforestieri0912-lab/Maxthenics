import { NextResponse } from 'next/server';
import { getLink, MCP_CALLBACK, signToken } from '@/lib/agentcloud';
import { getUserId } from '@/lib/auth';

/** Risposta dell'utente sulla pagina /connect/agentcloud: restituisce dove tornare. */
export async function POST(request: Request) {
  // Il consenso deve partire dalla nostra pagina, non da un altro sito
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 403 });
  }
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Accedi per continuare' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const challenge = body?.code_challenge;
  if (
    body?.redirect_uri !== MCP_CALLBACK ||
    body.code_challenge_method !== 'S256' ||
    typeof challenge !== 'string' ||
    !/^[A-Za-z0-9_-]{43}$/.test(challenge)
  ) {
    return NextResponse.json({ error: 'Link non valido. Avvia di nuovo il collegamento da AgentCloud.' }, { status: 400 });
  }
  const back = (params: Record<string, string>) =>
    NextResponse.json({
      url: `${MCP_CALLBACK}?${new URLSearchParams({ ...params, ...(typeof body.state === 'string' ? { state: body.state } : {}) })}`,
    });
  if (body.allow !== true) return back({ error: 'access_denied' });

  try {
    await getLink(userId); // senza la tabella il consenso non si potrebbe salvare: meglio dirlo qui
  } catch (error) {
    console.error('MCP authorize error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Collegamento non disponibile. Riprova.' }, { status: 503 });
  }
  return back({ code: signToken('mcp-code', userId, { challenge }, 120) });
}
