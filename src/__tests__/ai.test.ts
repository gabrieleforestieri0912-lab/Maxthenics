import { beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.hoisted(() => vi.fn());
vi.mock('@/lib/env', () => ({ getEnv: () => ({ OPENAI_MODEL: 'primo, secondo' }) }));
vi.mock('@/lib/clients', () => ({ getOpenAI: () => ({ chat: { completions: { create } } }) }));

import { complete, stream } from '@/lib/ai';

const ask = [{ role: 'user' as const, content: 'ciao' }];
const full = (content: string) => ({ choices: [{ message: { content } }] });
async function* chunks(...parts: string[]) {
  for (const content of parts) yield { choices: [{ delta: { content } }] };
}
const read = async (signal = new AbortController().signal) => {
  let out = '';
  for await (const part of stream(ask, 10, signal)) out += part;
  return out;
};
const used = () => create.mock.calls.map(([body]) => body.model);

describe('modelli AI di riserva', () => {
  beforeEach(() => {
    create.mockReset();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('passa al secondo modello quando il primo è pieno o risponde male', async () => {
    create.mockRejectedValueOnce(new Error('429')).mockResolvedValueOnce(full('{"a":1}'));
    expect(await complete(ask, 10, JSON.parse)).toEqual({ a: 1 });
    create.mockResolvedValueOnce(full('non è JSON')).mockResolvedValueOnce(full('{"a":2}'));
    expect(await complete(ask, 10, JSON.parse)).toEqual({ a: 2 });
    expect(used()).toEqual(['primo', 'secondo', 'primo', 'secondo']);
  });

  it('nello streaming cambia modello prima della prima parola, mai dopo', async () => {
    create.mockResolvedValueOnce(chunks('')).mockResolvedValueOnce(chunks('ciao', ' atleta'));
    expect(await read()).toBe('ciao atleta');
    create.mockReset();
    create.mockResolvedValueOnce((async function* () {
      yield { choices: [{ delta: { content: 'metà' } }] };
      throw new Error('caduta');
    })());
    await expect(read()).rejects.toThrow('caduta');
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('non insiste se la richiesta è stata annullata e segnala quando falliscono tutti', async () => {
    const stop = new AbortController();
    stop.abort();
    create.mockRejectedValue(new Error('giù'));
    await expect(read(stop.signal)).rejects.toThrow('giù');
    expect(create).toHaveBeenCalledTimes(1);
    await expect(read()).rejects.toThrow('giù');
    expect(create).toHaveBeenCalledTimes(3);
  });
});
