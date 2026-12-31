import { NextResponse } from 'next/server';
import { getLink, revokeKey, saveLink } from '@/lib/agentcloud';
import { getUserId } from '@/lib/auth';

function unavailable(error: unknown) {
  console.error('AgentCloud link error:', error instanceof Error ? error.message : 'Unknown error');
  return NextResponse.json({ error: 'Collegamento non disponibile. Riprova.' }, { status: 503 });
}

/** Stato del collegamento nei due sensi. */
export async function GET(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  try {
    const { key, email, grantId } = await getLink(userId);
    return NextResponse.json({ connected: Boolean(key), email: key ? email : null, granted: Boolean(grantId) });
  } catch (error) {
    return unavailable(error);
  }
}

/** Scollega i due sensi insieme. */
export async function DELETE(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  try {
    const { key } = await getLink(userId);
    const revoked = key ? await revokeKey(key) : true;
    await saveLink(userId, { key_encrypted: null, account_email: null, grant_id: null });
    // revoked false: la chiave è sparita da qui ma AgentCloud non ha confermato
    return NextResponse.json({ revoked });
  } catch (error) {
    return unavailable(error);
  }
}
