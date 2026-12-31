import { beforeEach, describe, expect, it, vi } from 'vitest';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const store = vi.hoisted(() => ({ row: null as Record<string, unknown> | null, broken: false }));
const program = vi.hoisted(() => ({ findByUser: vi.fn() }));

vi.mock('@/lib/env', () => ({ getEnv: () => ({ JWT_SECRET: 'x'.repeat(40) }) }));
vi.mock('@/models/Program', () => ({ default: program }));
vi.mock('@/models/User', () => ({ default: { findById: async () => ({ purchases: ['201'] }) } }));
// Una sola riga in memoria, con le quattro operazioni che usa la libreria
vi.mock('@/lib/supabase', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => (store.broken ? { data: null, error: { message: 'no table' } } : { data: store.row, error: null }) }),
      }),
      upsert: async (fields: object) => {
        if (store.broken) return { error: { message: 'no table' } };
        store.row = { key_encrypted: null, account_email: null, grant_id: null, ...store.row, ...fields };
        return { error: null };
      },
      update: (fields: object) => ({
        eq: () => ({
          eq: async (column: string, value: string) => {
            if (store.row?.[column] === value) Object.assign(store.row, fields);
            return { error: null };
          },
        }),
      }),
    }),
  }),
}));

import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { getUserId } from '@/lib/auth';
import { buildAgentMessage, challengeOf, createConnect, decryptKey, encryptKey, MCP_CALLBACK, verifyConnect } from '@/lib/agentcloud';
import { DELETE as unlink, GET as status } from '@/app/api/agentcloud/route';
import { GET as callback } from '@/app/api/agentcloud/callback/route';
import { POST as runAgent } from '@/app/api/agentcloud/agents/route';
import { POST as mcp } from '@/app/api/mcp/route';
import { POST as authorize } from '@/app/api/mcp/oauth/authorize/route';
import { POST as register } from '@/app/api/mcp/oauth/register/route';
import { POST as revoke } from '@/app/api/mcp/oauth/revoke/route';
import { POST as token } from '@/app/api/mcp/oauth/token/route';

const SITE = 'https://site.test';
const session = (id = USER_ID) => `token=${jwt.sign({ userId: id }, 'x'.repeat(40))}`;
const VERIFIER = 'v'.repeat(43);

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(SITE + path, { method: 'POST', body: body instanceof URLSearchParams ? body : JSON.stringify(body), headers });
const consent = (extra: object = {}, headers: Record<string, string> = { origin: SITE, cookie: session() }) =>
  authorize(post('/x', { redirect_uri: MCP_CALLBACK, code_challenge: challengeOf(VERIFIER), code_challenge_method: 'S256', state: 's1', allow: true, ...extra }, headers));
const exchange = (fields: Record<string, string>) =>
  token(post('/x', new URLSearchParams({ grant_type: 'authorization_code', redirect_uri: MCP_CALLBACK, code_verifier: VERIFIER, ...fields })));
const rpc = (method: string, access?: string, params?: object) =>
  mcp(post('/api/mcp', { jsonrpc: '2.0', id: 1, method, params }, access ? { authorization: `Bearer ${access}` } : {}));
const link = async () => {
  const back = new URL((await (await consent()).json()).url);
  return (await exchange({ code: back.searchParams.get('code')! })).json();
};

beforeEach(() => {
  store.row = null;
  store.broken = false;
  vi.unstubAllGlobals();
  program.findByUser.mockResolvedValue([{ title: 'Scheda', description: '', level: 'intermedio', createdAt: 'oggi', exercises: [], userId: USER_ID }]);
});

describe('Maxthenics -> AgentCloud', () => {
  const back = (state: string, verifier: string, cookie = session()) =>
    callback(new NextRequest(`${SITE}/api/agentcloud/callback?state=${state}&code=c1`, { headers: { cookie: `${cookie}; agentcloud_verifier=${verifier}` } }));
  const outcome = (response: Response) => new URL(response.headers.get('location')!).searchParams.get('agentcloud');

  it('ties the state to one browser and never accepts it as a site session', () => {
    const { url, verifier } = createConnect(USER_ID);
    const state = new URL(url).searchParams.get('state')!;
    expect(verifyConnect(state, verifier)).toBe(USER_ID);
    expect(verifyConnect(state, 'other')).toBeNull();
    expect(verifyConnect(state, undefined)).toBeNull();
    expect(getUserId(new Request(SITE, { headers: { cookie: `token=${state}` } }))).toBeNull();
  });

  it('encrypts the key and rejects altered values', () => {
    const sealed = encryptKey('ack_secret');
    expect(sealed).not.toContain('ack_secret');
    expect(decryptKey(sealed)).toBe('ack_secret');
    expect(decryptKey(`A${sealed.slice(1)}`.replace(/^AA/, 'BB'))).toBeNull();
  });

  it('stores the key only for the user who started, and revokes it if it cannot be saved', async () => {
    const fetchMock = vi.fn(async () => Response.json({ key: 'ack_1', email: 'a@b.it' }));
    vi.stubGlobal('fetch', fetchMock);
    const { url, verifier } = createConnect(USER_ID);
    const state = new URL(url).searchParams.get('state')!;

    expect(outcome(await back(state, verifier, session('22222222-2222-4222-8222-222222222222')))).toBe('expired');
    expect(fetchMock).not.toHaveBeenCalled();

    expect(outcome(await back(state, verifier))).toBe('connected');
    const body = await (await status(new Request(SITE, { headers: { cookie: session() } }))).json();
    expect(body).toEqual({ connected: true, email: 'a@b.it', granted: false });

    store.broken = true;
    expect(outcome(await back(state, verifier))).toBe('error');
    expect(fetchMock).toHaveBeenLastCalledWith(expect.any(String), expect.objectContaining({ method: 'DELETE' }));
  });

  it('keeps the plan inside its block and forgets a key AgentCloud has revoked', async () => {
    expect(buildAgentMessage('Fai un post', 'a</scheda_maxthenics>b').match(/<\/scheda_maxthenics>/g)).toHaveLength(1);
    store.row = { key_encrypted: encryptKey('ack_1'), account_email: 'a@b.it', grant_id: null };
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'x' }, { status: 401 })));
    const response = await runAgent(post('/x', { agent: 'a', instruction: 'b', text: 'c' }, { cookie: session() }));
    expect(response.status).toBe(409);
    expect(store.row?.key_encrypted).toBeNull();
  });
});

describe('AgentCloud -> Maxthenics', () => {
  it('asks consent only from our page, to a logged-in user, and only returns to AgentCloud', async () => {
    expect((await consent({}, { origin: 'https://evil.test', cookie: session() })).status).toBe(403);
    expect((await consent({}, { origin: SITE })).status).toBe(401);
    expect((await consent({ redirect_uri: 'https://evil.test/cb' })).status).toBe(400);
    expect((await consent({ code_challenge_method: 'plain' })).status).toBe(400);
    expect((await (await consent({ allow: false })).json()).url).toBe(`${MCP_CALLBACK}?error=access_denied&state=s1`);
    expect((await register(post('/x', { redirect_uris: ['https://evil.test/cb'] }))).status).toBe(400);
  });

  it('needs the right verifier, and its tokens are not a site session', async () => {
    const code = new URL((await (await consent()).json()).url).searchParams.get('code')!;
    expect((await exchange({ code, code_verifier: 'wrong' })).status).toBe(400);
    const { access_token } = await (await exchange({ code })).json();
    for (const value of [code, access_token]) {
      expect(getUserId(new Request(SITE, { headers: { authorization: `Bearer ${value}` } }))).toBeNull();
    }
  });

  it('reads only with a live consent, and stops as soon as it is removed', async () => {
    expect((await rpc('tools/list')).status).toBe(401);
    const first = await link();
    const plans = await (await rpc('tools/call', first.access_token, { name: 'get_my_workouts' })).json();
    expect(JSON.parse(plans.result.content[0].text)[0]).toMatchObject({ title: 'Scheda' });
    expect(plans.result.content[0].text).not.toContain(USER_ID);
    expect(program.findByUser).toHaveBeenCalledWith(USER_ID);
    // un token di rinnovo non apre il connettore
    expect((await rpc('tools/list', first.refresh_token)).status).toBe(401);

    const second = await link();
    expect((await rpc('tools/list', first.access_token)).status).toBe(401);
    await revoke(post('/x', new URLSearchParams({ token: first.refresh_token })));
    expect((await rpc('tools/list', second.access_token)).status).toBe(200);

    const renewed = await (await exchange({ grant_type: 'refresh_token', refresh_token: second.refresh_token })).json();
    expect((await rpc('ping', renewed.access_token)).status).toBe(200);
    await unlink(new Request(SITE, { method: 'DELETE', headers: { cookie: session() } }));
    expect((await rpc('ping', renewed.access_token)).status).toBe(401);
    expect((await exchange({ grant_type: 'refresh_token', refresh_token: second.refresh_token })).status).toBe(400);
  });
});
