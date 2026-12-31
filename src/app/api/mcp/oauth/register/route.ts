import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { MCP_CALLBACK } from '@/lib/agentcloud';

/** Registrazione automatica del client (RFC 7591). Non salva nulla: contano l'indirizzo di ritorno fisso e il PKCE. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.redirect_uris) || !body.redirect_uris.includes(MCP_CALLBACK)) {
    return NextResponse.json({ error: 'invalid_redirect_uri' }, { status: 400 });
  }
  return NextResponse.json(
    {
      client_id: crypto.randomUUID(),
      client_name: 'AgentCloud',
      redirect_uris: [MCP_CALLBACK],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: 'mcp:read',
    },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
