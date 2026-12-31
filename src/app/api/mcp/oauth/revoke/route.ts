import { NextResponse } from 'next/server';
import { endGrant, readToken } from '@/lib/agentcloud';

/** Revoca (RFC 7009): AgentCloud la chiama quando l'utente scollega. Un token sconosciuto risponde comunque 200. */
export async function POST(request: Request) {
  const token = new URLSearchParams(await request.text()).get('token');
  const payload = readToken('mcp-refresh', token) ?? readToken('mcp-access', token);
  try {
    if (payload?.gid) await endGrant(payload.sub, payload.gid);
  } catch (error) {
    console.error('MCP revoke error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'temporarily_unavailable' }, { status: 503 });
  }
  return new NextResponse(null, { status: 200 });
}
