// Counts how often one network used something today, so one person can't use up what everyone shares. Used by shot.js and test.js.
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const hash = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
export const code = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => (b % 32).toString(32)).join('');

// true while this network is under its limit for today
export async function underLimit(db, request, kind, max) {
  const day = new Date().toISOString().slice(0, 10);
  await db.prepare('INSERT OR IGNORE INTO salts VALUES (?, ?)').bind(day, code(24)).run();
  const { salt } = await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first();
  const who = kind + (await hash(salt + (request.headers.get('CF-Connecting-IP') || ''))).slice(0, 24);
  // yesterday's counts, and the word that scrambled them, go away
  await db.batch([db.prepare('DELETE FROM salts WHERE day < ?').bind(day), db.prepare('DELETE FROM uses WHERE day < ?').bind(day)]);
  const { n } = await db.prepare('INSERT INTO uses VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET n = n + 1 RETURNING n').bind(day, who).first();
  return n <= max;
}

