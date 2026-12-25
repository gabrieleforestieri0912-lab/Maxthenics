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
    stripe: { constructEvent: vi.fn(), createSession: vi.fn() },
  };
});

vi.mock('@/lib/env', () => ({ getEnv: () => env }));
vi.mock('@/lib/db', () => ({ default: vi.fn() }));
vi.mock('@/models/User', () => ({ default: user }));
vi.mock('@/models/Chat', () => ({ default: chat }));
vi.mock('@/models/Program', () => ({ default: program }));
vi.mock('@/lib/resend', () => ({ sendEmail }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock('@/lib/clients', () => ({
  getOpenAI: () => ({ chat: { completions: { create: openai.create } } }),
  getStripe: () => ({
    webhooks: { constructEvent: stripe.constructEvent },
    checkout: { sessions: { create: stripe.createSession } },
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
import { POST as checkout } from '@/app/api/stripe/create-checkout-session/route';
import { POST as subscribe } from '@/app/api/stripe/create-subscription-session/route';
import { POST as webhook } from '@/app/api/stripe/webhook/route';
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

describe('payments during the free beta', () => {
  it('never opens a Stripe checkout', async () => {
    const cart = [{ id: '303', title: 'x', price: 149 }];
    expect((await checkout(req('/api/stripe/x', { cookie: session, body: { cartItems: cart } }))).status).toBe(503);
    expect((await subscribe(req('/api/stripe/x', { cookie: session, body: { priceId: 'pro' } }))).status).toBe(503);
    expect(stripe.createSession).not.toHaveBeenCalled();
  });
});

describe('Stripe webhook', () => {
  const post = () =>
    webhook(new Request('https://app.test/api/stripe/webhook', { method: 'POST', body: '{}', headers: { 'stripe-signature': 's' } }));
  const completed = (mode: string, metadata: object) => ({
    id: 'evt', type: 'checkout.session.completed', data: { object: { mode, metadata: { userId: USER_ID, ...metadata } } },
  });

  it('keeps the subscription tier when a subscriber buys a program', async () => {
    stripe.constructEvent.mockReturnValue(completed('payment', { tier: 'free', items: '[{"id":"201"}]' }));
    user.findById.mockResolvedValue({ id: USER_ID, purchases: ['101'] });
    expect((await post()).status).toBe(200);
    expect(user.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, { purchases: ['101', '201'] });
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
