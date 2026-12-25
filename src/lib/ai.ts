import { getEnv } from '@/lib/env';
import { getOpenAI } from '@/lib/clients';

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * OPENAI_MODEL può elencare più modelli separati da virgola. Si usa il primo; se è pieno, a pagamento,
 * fermo o risponde male si passa al successivo, così molte richieste insieme non si bloccano su un solo limite.
 */
async function withModels<T>(run: (model: string, maxRetries: number) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const models = getEnv().OPENAI_MODEL.split(',').map((m) => m.trim()).filter(Boolean);
  let failure: unknown = new Error('OPENAI_MODEL è vuoto');
  for (const [i, model] of models.entries()) {
    try {
      return await run(model, i === models.length - 1 ? 2 : 0);
    } catch (error) {
      if (signal?.aborted) throw error;
      failure = error;
      console.warn(`AI: ${model} non ha risposto:`, error instanceof Error ? error.message : 'errore sconosciuto');
    }
  }
  throw failure;
}

/** Risposta intera. `parse` può lanciare: una risposta inutilizzabile passa al modello successivo. */
export function complete<T>(messages: AiMessage[], maxTokens: number, parse: (text: string) => T, signal?: AbortSignal): Promise<T> {
  return withModels(async (model, maxRetries) => {
    const completion = await getOpenAI().chat.completions.create(
      { model, messages, temperature: 0.7, max_tokens: maxTokens },
      { signal, maxRetries },
    );
    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error('risposta vuota');
    return parse(text);
  }, signal);
}

/** Risposta a pezzi. Il cambio di modello avviene solo prima della prima parola. */
export async function* stream(messages: AiMessage[], maxTokens: number, signal: AbortSignal): AsyncGenerator<string, void, unknown> {
  const { first, rest } = await withModels(async (model, maxRetries) => {
    const chunks = await getOpenAI().chat.completions.create(
      { model, messages, temperature: 0.7, max_tokens: maxTokens, stream: true },
      { signal, maxRetries },
    );
    const rest = chunks[Symbol.asyncIterator]();
    for (;;) {
      const { value, done } = await rest.next();
      if (done) throw new Error('risposta vuota');
      const first = value.choices[0]?.delta?.content;
      if (first) return { first, rest };
    }
  }, signal);

  yield first;
  for (;;) {
    const { value, done } = await rest.next();
    if (done || signal.aborted) return;
    const content = value.choices[0]?.delta?.content;
    if (content) yield content;
  }
}
