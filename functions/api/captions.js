// Captions for "Fix it with AI" on videos (Pro): writes down what is said in one piece of a video's sound, up to 30 seconds.
// POST { key, audio (base64 WAV, 16 kHz mono) } → { words: [{ w, s, e }] }, in seconds from the start of the piece. Nothing is saved here except how many pieces a key used today.
// Errors: the same as fix.js.
import { checkLicense } from './license.js';
import { allowed, headers } from './shot.js';
import { aiError, counter } from './fix.js';

const MODEL = '@cf/openai/whisper-large-v3-turbo'; // about 47 of the 10,000 free neurons a day for each minute
const PER_DAY = 40; // pieces for one license key, about 20 minutes of sound

export const request = audio => ({ audio, task: 'transcribe', vad_filter: true });
export function wordsOf(out) {
  const list = [], num = v => Math.round(Math.max(0, +v || 0) * 100) / 100, text = v => String(v ?? '').replace(/[\p{Extended_Pictographic}\p{Cc}\u200d\ufe0f]/gu, '');
  for (const g of Array.isArray(out?.segments) ? out.segments : []) {
    if (g.no_speech_prob > 0.6) continue; // likely music or noise, where the model makes words up
    if (Array.isArray(g.words) && g.words.length) for (const w of g.words) list.push({ w: text(w.word).slice(0, 40), s: num(w.start), e: num(w.end) });
    else if (g.text) { const t = text(g.text).trim().split(/\s+/), d = (g.end - g.start) / t.length; t.forEach((w, i) => list.push({ w: ' ' + w, s: num(g.start + d * i), e: num(g.start + d * (i + 1)) })); }
  }
  return list.filter(w => w.w.trim()).slice(0, 400);
}

export const onRequestOptions = ({ request: r }) => new Response(null, { status: 204, headers: headers(r.headers.get('Origin') || '') });

export async function onRequestPost({ request: r, env }) {
  const origin = r.headers.get('Origin') || '', send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: headers(origin) });
  if (!allowed(origin)) return send({ error: 'unavailable' }, 403);
  if (+r.headers.get('Content-Length') > 1.5e6) return send({ error: 'bad' }, 413);
  let b = null; try { b = await r.json(); } catch (e) { /* not JSON */ }
  // "UklGR" is how a WAV file starts in base64
  if (typeof b?.audio !== 'string' || b.audio.length > 1.4e6 || !b.audio.startsWith('UklGR')) return send({ error: 'bad' }, 400);
  if (!env.AI) return send({ error: 'unavailable' }, 503);
  const key = String(b.key || '').trim(), lic = await checkLicense(key);
  if (lic.error) return send({ error: 'unavailable' }, 502);
  if (!lic.ok) return send({ error: 'license', reason: lic.reason }, 403);
  const used = await counter(key, 'captions'); if (used.n >= PER_DAY) return send({ error: 'mine' }, 429);
  let out;
  try { out = await env.AI.run(MODEL, request(b.audio)); }
  catch (e) { const [error, status] = aiError(e); return send({ error }, status); }
  await used.add();
  return send({ words: wordsOf(out) });
}
