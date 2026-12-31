// "Test with real people": keeps a picture of a design's first screen for 30 days, and where people tapped on it.
// POST { do, ... } →
//   create  { pic (base64 JPEG), w, h, parts: [{ n, x, y, w, h }] in the order Glance expects them to be noticed } → { id, key }
//   open    { id }              → { pic, w, h }          for the person taking the test
//   answer  { id, x, y }        → { guess }              x and y are null when nothing stood out
//   results { id, key, pic? }   → { w, h, parts, taps, ends, pic? }
//   delete  { id, key }         → { ok: true }
// Errors: { error: "bad" | "gone" | "limit" | "full" | "closed" | "unavailable" }. The key is only kept scrambled, so only its owner can read answers.
import { allowed, headers } from './shot.js';

const DAY = 864e5, KEEP = 30 * DAY;
const MAX_PIC = 480000, MAX_ALL = 380e6; // characters in one picture, and in all of them: the free database holds 500 MB
const MAX_ANSWERS = 500, NEW_A_DAY = 10, ANSWERS_A_DAY = 60; // the last two are per network
const ID = /^[a-z0-9]{12}$/, KEY = /^[a-z0-9]{24}$/;

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const code = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => (b % 32).toString(32)).join('');
const part01 = n => typeof n === 'number' && n >= 0 && n <= 1;

function goodParts(list) {
  if (!Array.isArray(list) || !list.length || list.length > 12) return null;
  const out = [];
  for (const p of list) {
    if (!p || typeof p.n !== 'string' || ![p.x, p.y, p.w, p.h].every(part01)) return null;
    out.push({ n: p.n.slice(0, 40), x: p.x, y: p.y, w: p.w, h: p.h });
  }
  return out;
}

// true while this network is under its limit for today
async function underLimit(db, request, kind, max) {
  const day = new Date().toISOString().slice(0, 10);
  await db.prepare('INSERT OR IGNORE INTO salts VALUES (?, ?)').bind(day, code(24)).run();
  const { salt } = await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first();
  const who = kind + (await hash(salt + (request.headers.get('CF-Connecting-IP') || ''))).slice(0, 24);
  const { n } = await db.prepare('INSERT INTO uses VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET n = n + 1 RETURNING n').bind(day, who).first();
  return n <= max;
}

// old tests and yesterday's counts go away whenever someone uses a test
const tidy = db => {
  const old = Date.now() - KEEP, day = new Date().toISOString().slice(0, 10), which = '(SELECT id FROM tests WHERE at < ?)';
  return db.batch([
    db.prepare(`DELETE FROM answers WHERE test IN ${which}`).bind(old),
    db.prepare(`DELETE FROM pics WHERE id IN ${which}`).bind(old),
    db.prepare('DELETE FROM tests WHERE at < ?').bind(old),
    db.prepare('DELETE FROM salts WHERE day < ?').bind(day),
    db.prepare('DELETE FROM uses WHERE day < ?').bind(day),
  ]);
};

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: headers(request.headers.get('Origin') || '') });

export async function onRequestPost({ request, env, waitUntil }) {
  const origin = request.headers.get('Origin') || '';
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: headers(origin) });
  const fail = (error, status) => reply({ error }, status);
  if (!allowed(origin)) return fail('unavailable', 403);
  const db = env.TESTS; if (!db) return fail('unavailable', 503);
  if (+request.headers.get('Content-Length') > MAX_PIC + 8000) return fail('bad', 413);
  let q; try { q = await request.json(); } catch (e) { return fail('bad', 400); }
  if (!q || typeof q !== 'object') return fail('bad', 400);
  try {
    if (q.do === 'create') {
      const parts = goodParts(q.parts), size = n => Number.isInteger(n) && n >= 40 && n <= 2000;
      if (!parts || !size(q.w) || !size(q.h) || typeof q.pic !== 'string' || q.pic.length > MAX_PIC || !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(q.pic)) return fail('bad', 400); // "/9j/" is how every JPEG starts
      await tidy(db);
      if (!await underLimit(db, request, 'n', NEW_A_DAY)) return fail('limit', 429);
      const { all } = await db.prepare('SELECT COALESCE(SUM(bytes), 0) AS "all" FROM tests').first();
      if (all + q.pic.length > MAX_ALL) return fail('full', 503);
      const id = code(12), key = code(24);
      await db.batch([
        db.prepare('INSERT INTO tests VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, await hash(key), Date.now(), q.w, q.h, JSON.stringify(parts), q.pic.length),
        db.prepare('INSERT INTO pics VALUES (?, ?)').bind(id, q.pic),
      ]);
      return reply({ id, key });
    }

    if (!ID.test(q.id)) return fail('gone', 404);
    const t = await db.prepare('SELECT * FROM tests WHERE id = ? AND at > ?').bind(q.id, Date.now() - KEEP).first();
    if (!t) { waitUntil(tidy(db)); return fail('gone', 404); }
    const picture = async () => (await db.prepare('SELECT pic FROM pics WHERE id = ?').bind(t.id).first()).pic;

    if (q.do === 'open') { waitUntil(tidy(db)); return reply({ w: t.w, h: t.h, pic: await picture() }); }

    if (q.do === 'answer') {
      const none = q.x === null && q.y === null;
      if (!none && !(part01(q.x) && part01(q.y))) return fail('bad', 400);
      if (!await underLimit(db, request, 'a', ANSWERS_A_DAY)) return fail('limit', 429);
      const r = await db.prepare('INSERT INTO answers SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM answers WHERE test = ?) < ?').bind(t.id, q.x, q.y, t.id, MAX_ANSWERS).run();
      return r.meta.changes ? reply({ guess: JSON.parse(t.parts)[0] }) : fail('closed', 409);
    }

    // the rest is only for the person who made the test
    if (!KEY.test(q.key) || await hash(q.key) !== t.key_hash) return fail('gone', 404);
    if (q.do === 'results') {
      const { results } = await db.prepare('SELECT x, y FROM answers WHERE test = ?').bind(t.id).all();
      return reply({ w: t.w, h: t.h, parts: JSON.parse(t.parts), taps: results.map(a => (a.x === null ? null : [a.x, a.y])), ends: t.at + KEEP, ...(q.pic && { pic: await picture() }) });
    }
    if (q.do === 'delete') {
      await db.batch(['answers WHERE test', 'pics WHERE id', 'tests WHERE id'].map(w => db.prepare(`DELETE FROM ${w} = ?`).bind(t.id)));
      return reply({ ok: true });
    }
    return fail('bad', 400);
  } catch (e) { console.error('test', q.do, e.message); return fail('unavailable', 502); }
}
