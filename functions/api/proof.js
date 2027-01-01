// "Prove it": counts visits and successes on someone's website before and after they fix it. This part is for the owner, count.js takes the counts.
// POST { do, ... } →
//   create  { host, goal }          → { id, key }
//   results { id, key }             → { host, goal, changes, days: [[day, visits, wins, full]], at, today }
//   goal    { id, key, goal }       → same as results
//   fixed   { id, key }             → same, after marking today as the day the page was fixed
//   unfix   { id, key }             → same, after taking the last mark away
//   delete  { id, key }             → { ok: true }
// goal: { kind: "click", words: [..] } | { kind: "page", path } | { kind: "form" } | { kind: "contact" }
// Errors: { error: "bad" | "gone" | "limit" | "full" | "unavailable" }. The key is only kept scrambled.
import { allowed, headers, publicUrl } from './shot.js';
import { code, hash, underLimit } from './limit.js';

const NEW_A_DAY = 5, MOST = 3000, DAY = 864e5; // new ones per network, and all of them together
const KEEP_IDLE = 90, KEEP_DAYS = 365; // days without a visit before one is deleted, and how far back counts go
const ID = /^[a-z0-9]{12}$/, KEY = /^[a-z0-9]{24}$/;
export const dayOf = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

function goodGoal(g) {
  if (!g || typeof g !== 'object') return null;
  if (g.kind === 'form' || g.kind === 'contact') return { kind: g.kind };
  if (g.kind === 'page') {
    if (typeof g.path !== 'string' || !/^\/[^\s?#]{1,200}$/.test(g.path)) return null;
    return { kind: 'page', path: g.path };
  }
  if (g.kind === 'click') {
    if (!Array.isArray(g.words)) return null;
    const words = g.words.filter(w => typeof w === 'string').map(w => w.trim().replace(/\s+/g, ' ').slice(0, 60)).filter(Boolean).slice(0, 8);
    return words.length ? { kind: 'click', words } : null;
  }
  return null;
}

const tidy = db => {
  const old = dayOf(Date.now() - KEEP_IDLE * DAY);
  return db.batch([
    db.prepare('DELETE FROM days WHERE proof IN (SELECT id FROM proofs WHERE seen < ?)').bind(old),
    db.prepare('DELETE FROM proofs WHERE seen < ?').bind(old),
    db.prepare('DELETE FROM days WHERE day < ?').bind(dayOf(Date.now() - KEEP_DAYS * DAY)),
  ]);
};

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: headers(request.headers.get('Origin') || '') });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: headers(origin) });
  const fail = (error, status) => reply({ error }, status);
  if (!allowed(origin)) return fail('unavailable', 403);
  const db = env.PROOF; if (!db) return fail('unavailable', 503);
  if (+request.headers.get('Content-Length') > 4000) return fail('bad', 413);
  let q; try { q = await request.json(); } catch (e) { return fail('bad', 400); }
  if (!q || typeof q !== 'object') return fail('bad', 400);
  try {
    if (q.do === 'create') {
      const url = typeof q.host === 'string' && q.host.length < 300 ? publicUrl(q.host) : null, goal = goodGoal(q.goal);
      if (!url || !goal) return fail('bad', 400);
      await tidy(db);
      if (!await underLimit(db, request, 'p', NEW_A_DAY)) return fail('limit', 429);
      if ((await db.prepare('SELECT COUNT(*) AS n FROM proofs').first()).n >= MOST) return fail('full', 503);
      const id = code(12), key = code(24);
      await db.prepare('INSERT INTO proofs VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, await hash(key), new URL(url).hostname.replace(/^www\./, ''), JSON.stringify(goal), '[]', Date.now(), dayOf()).run();
      return reply({ id, key });
    }

    if (!ID.test(q.id) || !KEY.test(q.key)) return fail('gone', 404);
    const p = await db.prepare('SELECT * FROM proofs WHERE id = ?').bind(q.id).first();
    if (!p || await hash(q.key) !== p.key_hash) return fail('gone', 404);

    if (q.do === 'delete') {
      await db.batch([db.prepare('DELETE FROM days WHERE proof = ?').bind(p.id), db.prepare('DELETE FROM proofs WHERE id = ?').bind(p.id)]);
      return reply({ ok: true });
    }
    let changes = JSON.parse(p.changes);
    if (q.do === 'goal') {
      const goal = goodGoal(q.goal); if (!goal || goal.kind !== JSON.parse(p.goal).kind) return fail('bad', 400); // another kind can't be compared with the old counts
      p.goal = JSON.stringify(goal); await db.prepare('UPDATE proofs SET goal = ? WHERE id = ?').bind(p.goal, p.id).run();
    } else if (q.do === 'fixed' || q.do === 'unfix') {
      changes = q.do === 'unfix' ? changes.slice(0, -1) : [...changes.filter(d => d !== dayOf()), dayOf()].slice(-20);
      await db.prepare('UPDATE proofs SET changes = ? WHERE id = ?').bind(JSON.stringify(changes), p.id).run();
    } else if (q.do !== 'results') return fail('bad', 400);
    const { results } = await db.prepare('SELECT day, visits, wins, full FROM days WHERE proof = ? ORDER BY day').bind(p.id).all();
    return reply({ host: p.host, goal: JSON.parse(p.goal), changes, days: results.map(d => [d.day, d.visits, d.wins, d.full]), at: p.at, today: dayOf() });
  } catch (e) { console.error('proof', q.do, e.message); return fail('unavailable', 502); }
}
