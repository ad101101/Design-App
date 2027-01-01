// Simple totals of where people stop in Glance. POST { "what": one of the words below } → nothing back.
// Only the day, the word and a number are kept: nothing about the person, their page or their device.
import { underLimit } from './limit.js';

const WORDS = ['open', 'example', 'picture', 'check', 'failed', 'result', 'improved', 'pro', 'buy', 'helped', 'nothelped'];
const PER_DAY = 100; // for one network, so nobody can make the totals meaningless

export async function onRequestPost({ request, env }) {
  const done = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('Origin') !== 'https://glance-design.pages.dev') return done(403);
  let what; try { what = (await request.json()).what; } catch (e) { return done(400); }
  if (!WORDS.includes(what)) return done(400);
  try {
    if (env.TESTS && await underLimit(env.TESTS, request, 'c', PER_DAY))
      await env.TESTS.prepare('INSERT INTO counts VALUES (?, ?, 1) ON CONFLICT (day, what) DO UPDATE SET n = n + 1').bind(new Date().toISOString().slice(0, 10), what).run();
  } catch (e) { console.error('steps', e.message); } // a missed count never gets in anyone's way
  return done(204);
}
