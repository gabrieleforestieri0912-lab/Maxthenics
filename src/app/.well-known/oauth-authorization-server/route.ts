/** Metadati del server di autorizzazione del connettore (RFC 8414). */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return Response.json({
    issuer: origin,
    authorization_endpoint: `${origin}/connect/agentcloud`,
    token_endpoint: `${origin}/api/mcp/oauth/token`,
    registration_endpoint: `${origin}/api/mcp/oauth/register`,
    revocation_endpoint: `${origin}/api/mcp/oauth/revoke`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    scopes_supported: ['mcp:read'],
  });
}
