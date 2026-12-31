/** Dice al client del connettore quale server rilascia i token (RFC 9728). */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return Response.json({
    resource: `${origin}/api/mcp`,
    authorization_servers: [origin],
    scopes_supported: ['mcp:read'],
    bearer_methods_supported: ['header'],
    resource_name: 'Maxthenics',
  });
}
