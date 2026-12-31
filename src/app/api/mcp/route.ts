import { getAllProgramsList } from '@/data/programs';
import { hasProgramAccess } from '@/lib/access';
import { mcpUser } from '@/lib/agentcloud';
import { isRateLimited } from '@/lib/rateLimiter';
import { absoluteUrl } from '@/lib/seo';
import Program from '@/models/Program';
import User from '@/models/User';

/** Connettore per AgentCloud (Model Context Protocol, risposte JSON senza sessione). Sola lettura. */

const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

const TOOLS = [
  {
    name: 'list_programs',
    description: "Catalogo dei programmi di calisthenics di Maxthenics: titolo, livello, durata, prezzo in euro, link e se l'utente può già aprirli.",
    run: async (userId: string) => {
      const user = await User.findById(userId);
      return getAllProgramsList().map((p) => ({
        title: p.title,
        description: p.description,
        level: p.level,
        duration: p.duration,
        intensity: p.intensity,
        price_eur: p.price,
        unlocked: hasProgramAccess(user, p),
        url: absoluteUrl(`/program/${p.id}`),
      }));
    },
  },
  {
    name: 'get_my_workouts',
    description: "Schede di allenamento che l'utente ha creato e salvato su Maxthenics, con esercizi, serie, ripetizioni e recuperi. Le più recenti per prime.",
    run: async (userId: string) =>
      (await Program.findByUser(userId)).slice(0, 20).map((p) => ({
        title: p.title,
        description: p.description,
        level: p.level,
        created_at: p.createdAt,
        exercises: p.exercises,
      })),
  },
];

const rpc = (id: unknown, body: object, init?: ResponseInit) => Response.json({ jsonrpc: '2.0', id: id ?? null, ...body }, init);

export async function POST(request: Request) {
  let user: Awaited<ReturnType<typeof mcpUser>>;
  try {
    user = await mcpUser('mcp-access', (request.headers.get('authorization') ?? '').replace(/^Bearer /i, ''));
  } catch (error) {
    console.error('MCP auth error:', error instanceof Error ? error.message : 'Unknown error');
    return rpc(null, { error: { code: -32603, message: 'Servizio non disponibile' } }, { status: 503 });
  }
  if (!user) {
    const metadata = `${new URL(request.url).origin}/.well-known/oauth-protected-resource`;
    return rpc(null, { error: { code: -32001, message: 'Autenticazione richiesta' } }, {
      status: 401,
      headers: { 'WWW-Authenticate': `Bearer resource_metadata="${metadata}"` },
    });
  }
  if (!isRateLimited(`mcp_${user.userId}`, 'default').allowed) {
    return rpc(null, { error: { code: -32000, message: 'Troppe richieste' } }, { status: 429 });
  }

  const message = await request.json().catch(() => null);
  if (typeof message?.method !== 'string') return rpc(null, { error: { code: -32600, message: 'Richiesta non valida' } }, { status: 400 });
  // Le notifiche non hanno id e non vogliono risposta
  if (message.id === undefined) return new Response(null, { status: 202 });

  switch (message.method) {
    case 'initialize': {
      const asked = message.params?.protocolVersion;
      return rpc(message.id, {
        result: {
          protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[1],
          capabilities: { tools: {} },
          serverInfo: { name: 'Maxthenics', version: '1.0.0' },
        },
      });
    }
    case 'ping':
      return rpc(message.id, { result: {} });
    case 'tools/list':
      return rpc(message.id, {
        result: {
          tools: TOOLS.map(({ name, description }) => ({
            name,
            description,
            inputSchema: { type: 'object', properties: {} },
            annotations: { readOnlyHint: true },
          })),
        },
      });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === message.params?.name);
      if (!tool) return rpc(message.id, { error: { code: -32602, message: 'Strumento sconosciuto' } });
      return rpc(message.id, { result: { content: [{ type: 'text', text: JSON.stringify(await tool.run(user.userId)) }] } });
    }
    default:
      return rpc(message.id, { error: { code: -32601, message: 'Metodo non supportato' } });
  }
}
