// The only file that knows about AI providers. Server only.
const ADAPTERS = {
  // Gemini, Groq, OpenRouter, OpenAI and others
  'openai-compatible': {
    url: base => `${base}/chat/completions`,
    headers: key => ({ authorization: `Bearer ${key}` }),
    read: d => d.choices?.[0]?.message?.content,
  },
  anthropic: {
    base: 'https://api.anthropic.com/v1',
    url: base => `${base}/messages`,
    headers: key => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' }),
    read: d => d.content?.map(c => c.text || '').join(''),
  },
};

function config() {
  const { AI_PROVIDER, AI_API_KEY, AI_MODEL, AI_BASE_URL, AI_MAX_TOKENS } = process.env;
  const adapter = ADAPTERS[AI_PROVIDER];
  const base = (AI_BASE_URL || adapter?.base || '').replace(/\/+$/, '');
  if (!adapter || !AI_API_KEY || !AI_MODEL || !base) return null;
  return { adapter, base, key: AI_API_KEY, model: AI_MODEL, maxTokens: Number(AI_MAX_TOKENS) || 4000 };
}

export const isConfigured = () => config() !== null;

export async function generateText(prompt) {
  const { adapter, base, key, model, maxTokens } = config();
  const r = await fetch(adapter.url(base), {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...adapter.headers(key) },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
    signal: AbortSignal.timeout(28000),
  });
  if (!r.ok) throw Object.assign(new Error('provider ' + r.status), { status: r.status });
  const out = adapter.read(await r.json());
  if (!out) throw new Error('empty provider response');
  return out;
}
