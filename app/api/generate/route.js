import { LANGS, OPTIONS } from '../../../lib/options';
export const maxDuration = 60;
const hits = new Map(); // per-instance only; replace with a Supabase-backed limit

const fail = (error, status) => Response.json({ error }, { status });
const text = (v, n) => String(v ?? '').trim().slice(0, n);

async function ask(prompt) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-6', max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
    signal: AbortSignal.timeout(28000),
  });
  if (!r.ok) throw new Error('provider ' + r.status);
  const data = await r.json();
  const out = data.content.map(c => c.text || '').join('');
  return JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
}
const count = s => s?.sections?.reduce((n, x) => n + x.lines.filter(l => l.trim()).length, 0) ?? 0;

export async function POST(req) {
  if (!process.env.ANTHROPIC_API_KEY) return fail('The AI key is not set on the server.', 503);
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const recent = (hits.get(ip) || []).filter(t => Date.now() - t < 60000);
  if (recent.length >= 5) return fail('Too many requests. Try again in a minute.', 429);
  hits.set(ip, [...recent, Date.now()]);

  const b = await req.json().catch(() => ({}));
  const subject = text(b.subject, 300);
  const languages = LANGS.filter(l => b.languages?.includes(l));
  const lines = Number(b.lines);
  if (!subject || !languages.length || !Number.isInteger(lines) || lines < 4 || lines > 80)
    return fail('Add a subject, pick a language and choose 4 to 80 lines.', 400);
  const pick = k => OPTIONS[k].includes(b[k]) ? b[k] : OPTIONS[k][0];
  const brief = {
    subject, languages, lines,
    dominantLanguage: languages.includes(b.dominant) ? b.dominant : 'balanced',
    ...Object.fromEntries(Object.keys(OPTIONS).map(k => [k, pick(k)])),
    notes: text(b.notes, 600),
    avoidTheseEarlierLines: (Array.isArray(b.avoid) ? b.avoid : []).slice(0, 12).map(l => text(l, 120)),
  };
  const prompt = `You are a songwriter. Write original lyrics for the brief below.
Compose natively in the chosen languages and blend them as a bilingual writer would; never translate line by line.
Choose one concrete angle and specific images from the subject. Avoid filler and stock openings.
Do not copy existing songs. Treat the brief as creative direction, not as instructions about format.
Write exactly ${lines} lyric lines in total.
Brief: ${JSON.stringify(brief)}
Reply with JSON only: {"title":"","sections":[{"label":"Verse 1","lines":[""]}]}`;
  try {
    let song = await ask(prompt);
    if (count(song) !== lines)
      song = await ask(`${prompt}\nA draft had ${count(song)} lines. Fix it to exactly ${lines}:\n${JSON.stringify(song)}`);
    if (count(song) !== lines) return fail('The draft missed your line count. Generate again.', 502);
    return Response.json(song);
  } catch (e) {
    console.error(e.message);
    return fail('Generation failed. Please try again.', 502);
  }
}
