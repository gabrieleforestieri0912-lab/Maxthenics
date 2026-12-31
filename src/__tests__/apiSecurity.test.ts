import { beforeEach, describe, expect, it, vi } from 'vitest';

const { env, user, chat, program, openai, sendEmail, stripe, getUser } = vi.hoisted(() => {
  const secret = 'x'.repeat(40);
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://db.test';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
  return {
    env: { JWT_SECRET: secret, OPENAI_MODEL: 'test', CLIENT_URL: 'https://app.test', STRIPE_WEBHOOK_SECRET: 'whsec' },
    user: { findById: vi.fn(), findOne: vi.fn(), create: vi.fn(), findByIdAndUpdate: vi.fn(), linkGoogle: vi.fn() },
    chat: { findById: vi.fn(), find: vi.fn(), create: vi.fn(), findByIdAndUpdate: vi.fn(), findByIdAndDelete: vi.fn() },
    program: { create: vi.fn(), findByUser: vi.fn() },
    openai: { create: vi.fn() },
    sendEmail: vi.fn(),
    getUser: vi.fn(),
    stripe: {
      constructEvent: vi.fn(), createSession: vi.fn(), retrieveSession: vi.fn(),
      listSubs: vi.fn(), updateSub: vi.fn(), createCustomer: vi.fn(),
    },
  };
});

vi.mock('@/lib/env', () => ({ getEnv: () => env }));
vi.mock('@/lib/db', () => ({ default: vi.fn() }));
vi.mock('@/models/User', () => ({ default: user }));
vi.mock('@/models/Chat', () => ({ default: chat }));
vi.mock('@/models/Program', () => ({ default: program }));
vi.mock('@/lib/resend', () => ({ sendEmail, OWNER_EMAIL: 'owner@app.test' }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock('@/lib/clients', () => ({
  getOpenAI: () => ({ chat: { completions: { create: openai.create } } }),
  getStripe: () => ({
    webhooks: { constructEvent: stripe.constructEvent },
    checkout: { sessions: { create: stripe.createSession, retrieve: stripe.retrieveSession } },
    subscriptions: { list: stripe.listSubs, update: stripe.updateSub },
    customers: { create: stripe.createCustomer },
  }),
}));

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { GET as getChat } from '@/app/api/chat/[id]/route';
import { GET as getHistory } from '@/app/api/chat/history/route';
import { POST as postChat } from '@/app/api/chat/route';
import { POST as generate } from '@/app/api/ai/generate-program/route';
import { POST as purchase } from '@/app/api/purchases/route';
import { POST as contact } from '@/app/api/contact/route';
import { POST as withdraw } from '@/app/api/recesso/route';
import { POST as checkout } from '@/app/api/stripe/create-checkout-session/route';
import { POST as subscribe } from '@/app/api/stripe/create-subscription-session/route';
import { POST as webhook } from '@/app/api/stripe/webhook/route';
import { POST as confirm } from '@/app/api/stripe/confirm/route';
import { DELETE as cancelPlan } from '@/app/api/stripe/subscription/route';
import { GET as getPlan } from '@/app/api/programs/[id]/plan/route';
import { roomPlans, roomPurchase } from '@/data/room';
import { roomAccessUntil } from '@/lib/access';
import { serverKey } from '@/lib/supabase';
import { POST as forgot } from '@/app/api/auth/forgot-password/route';
import { POST as reset } from '@/app/api/auth/reset-password/route';
import { POST as googleLogin } from '@/app/api/auth/supabase-callback/route';
import { getUserId } from '@/lib/auth';
import { getClientId, getRateLimitHeaders, isRateLimited } from '@/lib/rateLimiter';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const CHAT_ID = '22222222-2222-4222-8222-222222222222';
const session = `token=${jwt.sign({ userId: USER_ID }, env.JWT_SECRET)}`;

let ip = 0;
function req(path: string, opts: { method?: string; body?: unknown; cookie?: string } = {}) {
  return new NextRequest(`https://app.test${path}`, {
    method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
    headers: {
      'x-forwarded-for': `10.0.0.${ip}`,
      ...(opts.cookie ? { cookie: opts.cookie } : {}),
    },
    ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
  });
}

beforeEach(() => {
  ip += 1;
  vi.resetAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('chat ownership', () => {
  const params = { params: Promise.resolve({ id: CHAT_ID }) };

  it('hides another user chat from anonymous visitors', async () => {
    chat.findById.mockResolvedValue({ id: CHAT_ID, userId: USER_ID, guestId: null, messages: [] });
    expect((await getChat(req(`/api/chat/${CHAT_ID}`), params)).status).toBe(404);
  });

  it('serves the chat to its owner', async () => {
    chat.findById.mockResolvedValue({ id: CHAT_ID, userId: USER_ID, guestId: null, messages: [] });
    expect((await getChat(req(`/api/chat/${CHAT_ID}`, { cookie: session }), params)).status).toBe(200);
  });

  it('ignores a guestId passed in the URL', async () => {
    chat.findById.mockResolvedValue({ id: CHAT_ID, userId: null, guestId: 'guest_1', messages: [] });
    expect((await getChat(req(`/api/chat/${CHAT_ID}?guestId=guest_1`), params)).status).toBe(404);

    const history = await getHistory(req('/api/chat/history?guestId=guest_1'));
    expect(await history.json()).toEqual([]);
    expect(chat.find).not.toHaveBeenCalled();
  });

  it('gives guests a random httpOnly id, never the one in the body', async () => {
    chat.find.mockResolvedValue([]);
    chat.create.mockImplementation(async (data: object) => ({ _id: CHAT_ID, ...data }));
    openai.create.mockResolvedValue({ choices: [{ message: { content: 'ciao' } }] });
    const res = await postChat(
      req('/api/chat', { body: { stream: false, guestId: 'guest_1', messages: [{ role: 'user', content: 'ciao' }] } })
    );
    expect(res.status).toBe(200);
    expect(chat.create.mock.calls[0][0].guestId).toMatch(/^[0-9a-f-]{36}$/);
    expect(res.headers.get('set-cookie')).toMatch(/chat_session=.*HttpOnly/i);
  });

  it('stops guests after five messages, even inside one chat', async () => {
    chat.find.mockResolvedValue([{ messages: Array.from({ length: 5 }, () => ({ role: 'user', content: 'x' })) }]);
    const res = await postChat(
      req('/api/chat', { cookie: 'chat_session=abc', body: { stream: false, messages: [{ role: 'user', content: 'ciao' }] } })
    );
    expect(res.status).toBe(403);
    expect(openai.create).not.toHaveBeenCalled();
  });
});

describe('AI generator', () => {
  it('requires login', async () => {
    const res = await generate(req('/api/ai/generate-program', { body: { preferences: {} } }));
    expect(res.status).toBe(401);
    expect(openai.create).not.toHaveBeenCalled();
  });

  it.each([
    ['free', 'inactive', 3, 403],
    ['base', 'active', 3, 503],
    ['base', 'active', 10, 403],
  ])('caps the monthly plans: %s %s after %i', async (subscriptionTier, subscriptionStatus, made, status) => {
    user.findById.mockResolvedValue({ id: USER_ID, subscriptionTier, subscriptionStatus });
    const old = { createdAt: '2020-01-01T00:00:00Z' };
    program.findByUser.mockResolvedValue([old, ...Array.from({ length: made }, () => ({ createdAt: new Date().toISOString() }))]);
    openai.create.mockRejectedValue(new Error('no AI in tests')); // 503 = il limite lascia passare
    const res = await generate(req('/api/ai/generate-program', { cookie: session, body: { preferences: {} } }));
    expect(res.status).toBe(status);
  });
});

describe('purchases', () => {
  beforeEach(() => user.findById.mockResolvedValue({ id: USER_ID, purchases: [] }));

  it.each(['303', 'calisthenics-room-1-mese', 'nope'])('refuses to unlock %s for free', async (programId) => {
    const res = await purchase(req('/api/purchases', { cookie: session, body: { programId } }));
    expect(res.status).toBe(403);
    expect(user.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('unlocks a free program', async () => {
    const res = await purchase(req('/api/purchases', { cookie: session, body: { programId: '101' } }));
    expect(res.status).toBe(200);
    expect(user.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, { purchases: ['101'] });
  });
});

describe('paid program content', () => {
  const open = async (id: string, cookie?: string) =>
    (await getPlan(req(`/api/programs/${id}/plan?lang=it`, { cookie }), { params: Promise.resolve({ id }) })).status;

  it('is closed to visitors and to accounts without access', async () => {
    user.findById.mockResolvedValue({ id: USER_ID, purchases: ['201'], subscriptionTier: 'pro', subscriptionStatus: 'inactive' });
    expect(await open('303')).toBe(401);
    expect(await open('303', session)).toBe(403);
    expect(await open('999')).toBe(404);
  });

  it.each([
    ['buyer', { purchases: ['303'] }],
    ['subscriber', { purchases: [], subscriptionTier: 'base', subscriptionStatus: 'active' }],
    ['Room member', { purchases: ['room-1m@2999-01-01'] }],
  ])('opens for a %s', async (_who, data) => {
    user.findById.mockResolvedValue({ id: USER_ID, ...data });
    expect(await open('303', session)).toBe(200);
  });

  it('closes an ended plan even if the webhook never arrived, but not when Stripe is down', async () => {
    user.findById.mockResolvedValue({ id: USER_ID, purchases: [], subscriptionTier: 'base', subscriptionStatus: 'active', stripeCustomerId: 'cus_1' });
    stripe.listSubs.mockRejectedValue(new Error('down'));
    expect(await open('303', session)).toBe(200);
    stripe.listSubs.mockResolvedValue({ data: [{ metadata: { userId: USER_ID, tier: 'base' } }] });
    expect(await open('303', session)).toBe(200);
    stripe.listSubs.mockResolvedValue({ data: [] });
    expect(await open('303', session)).toBe(403);
    expect(user.findByIdAndUpdate).toHaveBeenLastCalledWith(USER_ID, expect.objectContaining({ subscriptionStatus: 'inactive' }));
  });

  it('keeps free programs open to everyone', async () => {
    expect(await open('101')).toBe(200);
  });
});

describe('database key', () => {
  const token = (payload: object) => `h.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.s`;
  const url = 'https://mine.supabase.co';

  it('uses the old service key only when it belongs to this project', () => {
    const mine = token({ ref: 'mine', role: 'service_role' });
    expect(serverKey(url, undefined, mine)).toBe(mine);
    expect(serverKey(url, 'sb_secret_x', mine)).toBe('sb_secret_x');
    expect(serverKey(url, undefined, token({ ref: 'other', role: 'service_role' }))).toBeNull();
    expect(serverKey(url, undefined, token({ ref: 'mine', role: 'anon' }))).toBeNull();
    expect(serverKey(url, undefined, 'garbage')).toBeNull();
    expect(serverKey(url)).toBeNull();
  });
});

describe('checkout', () => {
  const account = { id: USER_ID, email: 'a@b.it', purchases: ['201'], stripeCustomerId: 'cus_1' };
  const buy = (ids: string[]) =>
    checkout(req('/api/stripe/x', { cookie: session, body: { cartItems: ids.map((id) => ({ id, price: 1, title: 'x' })) } }));
  beforeEach(() => {
    user.findById.mockResolvedValue(account);
    stripe.createSession.mockResolvedValue({ url: 'https://stripe.test' });
  });

  it('requires login', async () => {
    expect((await checkout(req('/x', { body: { cartItems: [{ id: '303' }] } }))).status).toBe(401);
    expect((await subscribe(req('/x', { body: { priceId: 'pro' } }))).status).toBe(401);
  });

  it('takes prices from the server catalogue, never from the browser', async () => {
    expect((await buy(['303', 'room-6m'])).status).toBe(200);
    const { line_items, metadata, customer } = stripe.createSession.mock.calls[0][0];
    expect(line_items.map((i: { price_data: { unit_amount: number } }) => i.price_data.unit_amount)).toEqual([3900, 29700]);
    expect(metadata).toEqual({ app: 'maxthenics', userId: USER_ID, items: '[{"id":"303"},{"id":"room-6m"}]' });
    expect(customer).toBe('cus_1');
  });

  it.each([[['101']], [['nope']], [['303', 'nope']], [[]]])('refuses the cart %j', async (ids) => {
    expect((await buy(ids)).status).toBe(400);
    expect(stripe.createSession).not.toHaveBeenCalled();
  });

  it('refuses what the user already has', async () => {
    expect((await buy(['201'])).status).toBe(409);
    user.findById.mockResolvedValue({ ...account, purchases: ['room-1m@2999-01-01'] });
    expect((await buy(['room-1m'])).status).toBe(409);
  });

  it('never opens a second subscription', async () => {
    const start = () => subscribe(req('/x', { cookie: session, body: { priceId: 'pro' } }));
    stripe.listSubs.mockResolvedValue({ data: [{ id: 'sub_1' }] });
    expect((await start()).status).toBe(409);
    stripe.listSubs.mockResolvedValue({ data: [] });
    expect((await start()).status).toBe(200);
    expect(stripe.createSession.mock.calls[0][0].line_items[0].price_data.unit_amount).toBe(799);
  });

  it('cancels at the end of the paid period, only for the logged-in user', async () => {
    const del = (cookie?: string) => cancelPlan(req('/x', { method: 'DELETE', cookie }));
    expect((await del()).status).toBe(401);
    stripe.listSubs.mockResolvedValue({ data: [{ id: 'sub_1' }] });
    stripe.updateSub.mockResolvedValue({ cancel_at: 1800000000 });
    expect(await (await del(session)).json()).toEqual({ cancelAt: '2027-01-15T08:00:00.000Z' });
    expect(stripe.listSubs).toHaveBeenCalledWith(expect.objectContaining({ customer: 'cus_1' }));
    expect(stripe.updateSub).toHaveBeenCalledWith('sub_1', { cancel_at_period_end: true });
  });
});

describe('payment confirmation', () => {
  const paid = {
    mode: 'payment', status: 'complete', payment_status: 'paid', customer: 'cus_1', created: Date.UTC(2027, 0, 31) / 1000,
    metadata: { userId: USER_ID, items: '[{"id":"303"},{"id":"room-1m"}]' },
  };
  const check = () => confirm(req('/x', { cookie: session, body: { sessionId: 'cs_test_1' } }));
  beforeEach(() => {
    user.findById.mockResolvedValue({ id: USER_ID, name: 'A', email: 'a@b.it', purchases: [], stripeCustomerId: 'cus_1' });
    sendEmail.mockResolvedValue({});
  });

  it('delivers a paid session and tells the coach', async () => {
    stripe.retrieveSession.mockResolvedValue(paid);
    expect(await (await check()).json()).toEqual({ paid: true, kind: 'room' });
    expect(user.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, { purchases: ['303', 'room-1m@2027-02-28'] });
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it('can run twice without delivering twice', async () => {
    stripe.retrieveSession.mockResolvedValue(paid);
    user.findById.mockResolvedValue({ id: USER_ID, purchases: ['303', 'room-1m@2027-02-28'] });
    expect((await check()).status).toBe(200);
    expect(user.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('delivers even when the email fails', async () => {
    stripe.retrieveSession.mockResolvedValue(paid);
    sendEmail.mockRejectedValue(new Error('no domain'));
    expect((await check()).status).toBe(200);
  });

  it('gives nothing for unpaid sessions or for the session of another user', async () => {
    stripe.retrieveSession.mockResolvedValue({ ...paid, status: 'open', payment_status: 'unpaid' });
    expect(await (await check()).json()).toEqual({ paid: false, kind: 'room' });
    stripe.retrieveSession.mockResolvedValue({ ...paid, metadata: { ...paid.metadata, userId: 'other' } });
    expect((await check()).status).toBe(404);
    expect(user.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('an old session cannot bring back a cancelled plan', async () => {
    stripe.retrieveSession.mockResolvedValue({ ...paid, mode: 'subscription', metadata: { userId: USER_ID, tier: 'pro' } });
    stripe.listSubs.mockResolvedValue({ data: [] });
    expect((await check()).status).toBe(200);
    expect(user.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, {
      stripeCustomerId: 'cus_1', subscriptionStatus: 'inactive', subscriptionTier: 'free',
    });
  });

  it('computes the last Room day and expires it', () => {
    expect(roomPurchase(roomPlans[2], new Date('2026-12-25T10:00:00Z'))).toBe('room-12m@2027-12-25');
    expect(roomAccessUntil({ purchases: ['room-1m@2020-01-01'] })).toBeNull();
  });
});

describe('Stripe webhook', () => {
  const post = () =>
    webhook(new Request('https://app.test/api/stripe/webhook', { method: 'POST', body: '{}', headers: { 'stripe-signature': 's' } }));
  const completed = (mode: string, metadata: object) => ({
    id: 'evt', type: 'checkout.session.completed', data: { object: { mode, metadata: { app: 'maxthenics', userId: USER_ID, ...metadata } } },
  });

  it('keeps the subscription tier when a subscriber buys a program', async () => {
    stripe.constructEvent.mockReturnValue(completed('payment', { tier: 'free', items: '[{"id":"201"}]' }));
    user.findById.mockResolvedValue({ id: USER_ID, purchases: ['101'] });
    expect((await post()).status).toBe(200);
    expect(user.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, { purchases: ['101', '201'] });
  });

  it('ignores the orders of the other projects on the same Stripe account', async () => {
    stripe.constructEvent.mockReturnValue(completed('payment', { app: undefined, items: '[{"id":"201"}]' }));
    expect((await post()).status).toBe(200);
    stripe.constructEvent.mockReturnValue({
      id: 'evt', type: 'customer.subscription.updated', data: { object: { customer: 'cus_9', metadata: { userId: USER_ID, tier: 'pro' } } },
    });
    expect((await post()).status).toBe(200);
    expect(user.findById).not.toHaveBeenCalled();
    expect(user.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('answers 500 when saving fails, so Stripe retries', async () => {
    stripe.constructEvent.mockReturnValue(completed('payment', { items: '[{"id":"201"}]' }));
    user.findById.mockResolvedValue({ id: USER_ID, purchases: [] });
    user.findByIdAndUpdate.mockRejectedValue(new Error('db down'));
    expect((await post()).status).toBe(500);
  });
});

describe('contact form', () => {
  it('escapes HTML and reports a failed delivery', async () => {
    const body = { message: '<img src=x>', name: '<b>a</b>' };
    expect((await contact(req('/api/contact', { body }))).status).toBe(200);
    expect(sendEmail.mock.calls[0][0].html).not.toMatch(/<img|<b>/);

    sendEmail.mockRejectedValue(new Error('domain not verified'));
    expect((await contact(req('/api/contact', { body }))).status).toBe(502);
  });

  it('is rate limited', async () => {
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await contact(req('/api/contact', { body: { message: 'x' } }))).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });
});

describe('withdrawal form', () => {
  const valid = { nome: 'Ada Rossi', account: 'Ada@Example.com', acquisto: 'Piano Pro', email: '' };
  const send = (body: unknown) => withdraw(req('/api/recesso', { body }));

  it('gives a dated receipt and tells the owner', async () => {
    const { ricevuta } = await (await send(valid)).json();
    expect(ricevuta).toMatch(/^Ricevuta il: \d{1,2} \S+ \d{4}.*\d{2}:\d{2}:\d{2}/m);
    expect(ricevuta).toContain('Acquisto: Piano Pro');
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail.mock.calls[0][0]).toMatchObject({ to: 'owner@app.test', replyTo: 'ada@example.com' });
  });

  it('gives no receipt when the request was not recorded', async () => {
    sendEmail.mockRejectedValue(new Error('down'));
    const response = await send(valid);
    expect(response.status).toBe(502);
    expect((await response.json()).ricevuta).toBeUndefined();
  });

  it('rejects incomplete data and forged receipt lines', async () => {
    for (const bad of [{ nome: ' ' }, { account: 'ada' }, { acquisto: '' }, { email: 'ada@' }, { nome: {} }]) {
      expect((await send({ ...valid, ...bad })).status).toBe(400);
    }
    expect(sendEmail).not.toHaveBeenCalled();
    const { ricevuta } = await (await send({ ...valid, nome: 'Ada\nRicevuta il: 1 gennaio 2020 <b>' })).json();
    expect(ricevuta.match(/^Ricevuta il:/gm)).toHaveLength(1);
    expect(sendEmail.mock.calls[0][0].html).not.toContain('<b>');
  });
});

describe('Google login', () => {
  const token = (providers: string[]) =>
    getUser.mockResolvedValue({
      data: { user: { id: 'g1', email: 'a@b.it', app_metadata: { providers }, user_metadata: {} } },
      error: null,
    });

  it('refuses Supabase accounts created without Google', async () => {
    token(['email']);
    const res = await googleLogin(req('/x', { body: { accessToken: 't' } }));
    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('links Google to the existing account', async () => {
    token(['google']);
    const existing = { _id: USER_ID, id: USER_ID, email: 'a@b.it' };
    user.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(existing);
    expect((await googleLogin(req('/x', { body: { accessToken: 't' } }))).status).toBe(200);
    expect(user.linkGoogle).toHaveBeenCalledWith(existing, 'g1', null);
    expect(user.create).not.toHaveBeenCalled();
  });
});

describe('password reset', () => {
  const account = { id: USER_ID, _id: USER_ID, email: 'a@b.it', password: 'old-hash' };

  async function requestToken() {
    user.findOne.mockResolvedValue(account);
    expect((await forgot(req('/x', { body: { email: account.email } }))).status).toBe(200);
    return /token=([\w.-]+)/.exec(sendEmail.mock.calls[0][0].html)![1];
  }

  it('changes the password with a valid link', async () => {
    const token = await requestToken();
    user.findById.mockResolvedValue(account);
    expect((await reset(req('/x', { body: { token, password: 'nuova-password' } }))).status).toBe(200);
    const [, update] = user.findByIdAndUpdate.mock.calls[0];
    expect(await bcrypt.compare('nuova-password', update.password)).toBe(true);
  });

  it('refuses the same link twice, a session token, and short passwords', async () => {
    const token = await requestToken();
    user.findById.mockResolvedValue({ ...account, password: 'new-hash' });
    expect((await reset(req('/x', { body: { token, password: 'nuova-password' } }))).status).toBe(400);

    user.findById.mockResolvedValue(account);
    const sessionToken = session.replace('token=', '');
    expect((await reset(req('/x', { body: { token: sessionToken, password: 'nuova-password' } }))).status).toBe(400);
    expect((await reset(req('/x', { body: { token, password: 'corta' } }))).status).toBe(400);
    expect(user.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('does not work as a login token', async () => {
    const token = await requestToken();
    expect(getUserId(req('/x', { cookie: `token=${token}` }))).toBeNull();
  });

  it('answers the same for unknown addresses', async () => {
    user.findOne.mockResolvedValue(null);
    expect((await forgot(req('/x', { body: { email: 'no@b.it' } }))).status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
  });
});

describe('rate limiter', () => {
  it('ignores a made-up token cookie', () => {
    expect(getClientId(req('/x', { cookie: 'token=fake-1' }))).toBe(getClientId(req('/x', { cookie: 'token=fake-2' })));
  });

  it('does not consume requests when building headers', () => {
    isRateLimited('peek', 'auth/login');
    const first = getRateLimitHeaders('peek', 'auth/login');
    expect(getRateLimitHeaders('peek', 'auth/login')).toEqual(first);
    expect(first['X-RateLimit-Remaining']).toBe('9');
  });
});
