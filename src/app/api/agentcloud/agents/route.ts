import { NextResponse } from 'next/server';
import { getLink, listAgents, MAX_INSTRUCTION_CHARS, MAX_TEXT_CHARS, runAgent, saveLink, type AgentResult } from '@/lib/agentcloud';
import { getUserId } from '@/lib/auth';
import { isRateLimited } from '@/lib/rateLimiter';

// Un agente può lavorare qualche minuto prima di rispondere
export const maxDuration = 300;

const locale = (value: unknown) => (value === 'en' ? 'en' : 'it');

/** Legge la chiave dell'utente, chiama AgentCloud e traduce i rifiuti. */
async function withKey<T>(userId: string, run: (key: string) => Promise<AgentResult<T>>) {
  try {
    const { key } = await getLink(userId);
    if (!key) return NextResponse.json({ connected: false }, { status: 409 });
    const result = await run(key);
    if (result.ok) return NextResponse.json(result.data);
    if (result.status !== 401) return NextResponse.json({ error: result.error }, { status: 502 });
    // Chiave revocata da AgentCloud: il collegamento non esiste più
    await saveLink(userId, { key_encrypted: null, account_email: null });
    return NextResponse.json({ connected: false, error: result.error }, { status: 409 });
  } catch (error) {
    console.error('AgentCloud agents error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Collegamento non disponibile. Riprova.' }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  const lang = locale(new URL(request.url).searchParams.get('locale'));
  return withKey(userId, (key) => listAgents(key, lang));
}

/** `{ agent, instruction, text }` -> `{ reply }`. Usa i crediti di AgentCloud. */
export async function POST(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const [agent, instruction, text] = [body?.agent, body?.instruction, body?.text].map((v) => (typeof v === 'string' ? v.trim() : ''));
  if (!agent || !instruction || !text) {
    return NextResponse.json({ error: 'Scegli un agente e scrivi cosa deve fare.' }, { status: 400 });
  }
  if (instruction.length > MAX_INSTRUCTION_CHARS || text.length > MAX_TEXT_CHARS) {
    return NextResponse.json({ error: 'La scheda è troppo lunga per essere passata a un agente.' }, { status: 413 });
  }
  if (!isRateLimited(`agentcloud_${userId}`, 'agentcloud').allowed) {
    return NextResponse.json({ error: 'Troppe richieste: riprova tra un minuto.' }, { status: 429 });
  }
  return withKey(userId, (key) => runAgent(key, locale(body.locale), agent, instruction, text));
}
