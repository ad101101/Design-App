// Checks a Glance Pro license key with Gumroad.
// POST { "key": "..." } → { ok: true } or { ok: false, reason: "invalid" | "refunded" }.
// A 502 means Gumroad couldn't be reached, so the key is neither good nor bad.
const PRODUCT_ID = 'EMWobF8SueHrCSGUnYU0eQ==';
const HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  // lets a downloaded copy of index.html activate Pro too
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

// { ok: true }, { ok: false, reason } or { error }. Also used by fix.js.
export async function checkLicense(key) {
  if (!/^[a-z0-9-]{16,64}$/i.test(key)) return { ok: false, reason: 'invalid' };
  let res, data;
  try {
    res = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      body: new URLSearchParams({ product_id: PRODUCT_ID, license_key: key, increment_uses_count: 'false' }),
    });
    data = await res.json();
  } catch (e) { return { error: 'unreachable' }; }
  if (res.status === 404) return { ok: false, reason: 'invalid' };
  if (!res.ok || !data.success || !data.purchase) return { error: 'unreachable' };
  const p = data.purchase;
  return p.refunded || p.chargebacked ? { ok: false, reason: 'refunded' } : { ok: true };
}

export const onRequestOptions = () => new Response(null, { status: 204, headers: HEADERS });

export async function onRequestPost({ request }) {
  let key = '';
  try { key = String((await request.json()).key || '').trim(); } catch (e) { /* not JSON: treated as an invalid key */ }
  const r = await checkLicense(key);
  return r.error ? reply(r, 502) : reply(r);
}
