// Takes the counts that proof.js (the script on someone's website) sends. Only daily totals are kept: no addresses, pages or people.
// POST { id, what: "visit" } → { goal }    what the script should watch for. Empty when this website isn't counted
// POST { id, what: "goal" }  → { goal }    only looks it up, for a page that isn't a new visit
// POST { id, what: "win" }   → {}
import { underLimit } from './limit.js';
import { dayOf } from './proof.js';

const PER_NETWORK = 40;   // visits, and successes, from one network in a day
const PER_SITE = 2000;    // visits a day for one website
const EVERYONE = 10000;   // visits a day for all of them: the free database takes 100,000 small changes a day
const ID = /^[a-z0-9]{12}$/;

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin', 'Access-Control-Allow-Origin': origin || '*' } });
  const db = env.PROOF; if (!db) return reply({}, 503);
  if (+request.headers.get('Content-Length') > 300) return reply({}, 413);
  let q; try { q = JSON.parse(await request.text()); } catch (e) { return reply({}, 400); }
  if (!q || !ID.test(q.id) || !['visit', 'goal', 'win'].includes(q.what)) return reply({}, 400);
  let host = ''; try { host = new URL(origin).hostname.replace(/^www\./, ''); } catch (e) { /* no website */ }
  try {
    const p = await db.prepare('SELECT host, goal, seen FROM proofs WHERE id = ?').bind(q.id).first();
    if (!p || p.host !== host) return reply({}, 404); // a copy of the code on another website counts nothing
    const goal = JSON.parse(p.goal), day = dayOf();
    if (q.what === 'goal') return reply({ goal });
    const d = await db.prepare('SELECT visits, full FROM days WHERE proof = ? AND day = ?').bind(q.id, day).first();
    if (d && d.full) return reply({ goal });
    if (q.what === 'visit') {
      const all = d && d.visits >= PER_SITE ? Infinity : (await db.prepare('SELECT COALESCE(SUM(visits), 0) AS n FROM days WHERE day = ?').bind(day).first()).n;
      if (all >= EVERYONE) { // a day that is only partly counted would make the comparison wrong
        await db.prepare('INSERT INTO days (proof, day, full) VALUES (?, ?, 1) ON CONFLICT (proof, day) DO UPDATE SET full = 1').bind(q.id, day).run();
        return reply({ goal });
      }
    }
    if (!await underLimit(db, request, q.what[0] + q.id, PER_NETWORK)) return reply({ goal });
    const col = q.what === 'visit' ? 'visits' : 'wins';
    await db.prepare(`INSERT INTO days (proof, day, ${col}) VALUES (?, ?, 1) ON CONFLICT (proof, day) DO UPDATE SET ${col} = ${col} + 1`).bind(q.id, day).run();
    if (p.seen !== day) await db.prepare('UPDATE proofs SET seen = ? WHERE id = ?').bind(day, q.id).run();
    return reply({ goal });
  } catch (e) { console.error('count', e.message); return reply({}, 502); }
}
