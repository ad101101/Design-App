// Opens a public web page in Cloudflare's hosted browser and returns a picture of it.
// POST { "url": "https://...", "phone": true for the phone version } → Cloudflare's snapshot JSON: { result: { screenshot (base64 JPEG) }, meta: { status, title, finalUrl } }.
// Errors: { error: "address" | "unreachable" | "busy" | "mine" | "limit" | "unavailable" }. Nothing is saved here except how many checks a network made today.
import { underLimit } from './limit.js';

const PER_DAY = 20; // for one network. The free plan gives about 100 checks a day to everyone together
const SITE = /^https:\/\/([a-z0-9-]+\.)?glance-design\.pages\.dev$/;
const PHONE = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Mobile Safari/537.36';
// cookie pop-ups cover the page, so the common ones are hidden
const POPUPS = '#onetrust-consent-sdk,#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,#usercentrics-root,#usercentrics-cmp-ui,#didomi-host,#truste-consent-track,.truste_overlay,.truste_box_overlay,.qc-cmp2-container,#cookie-law-info-bar,.cky-consent-container,.cky-overlay,#iubenda-cs-banner,.osano-cm-window,#cmplz-cookiebanner-container,.cc-window.cc-banner,#shopify-pc__banner,#hs-eu-cookie-confirmation,#termly-code-snippet-support,.shopify-pc__banner__dialog,.shopify-pc__banner__wrapper{display:none!important}html{scroll-behavior:auto!important}';
// Scrolls down the first three screens so pictures there load, and goes back up. Then it hides other cookie pop-ups, and
// unpins headers and floating parts, because a full-page picture can draw those halfway down the page.
const WAKE = `(async () => {
  for (let y = 0; y <= 2400; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 120)); }
  scrollTo({ top: 0, behavior: 'instant' });
  for (let k = 0; k < 2; k++) {
    await new Promise(r => setTimeout(r, 500));
    for (const e of document.querySelectorAll('body *')) {
      const set = (a, b) => e.style.setProperty(a, b, 'important'), sh = e.shadowRoot;
      if (sh && /cookie/i.test(sh.textContent) && [...sh.querySelectorAll('*')].some(x => getComputedStyle(x).position === 'fixed')) { set('display', 'none'); continue; }
      const p = getComputedStyle(e).position; if (p !== 'fixed' && p !== 'sticky') continue;
      const t = e.innerText || '', r = e.getBoundingClientRect();
      if (p === 'fixed' && t.length < 1500 && /cookie|consent/i.test(t) && e.querySelector('button, a, input')) set('display', 'none');
      else if (p === 'fixed' && r.width >= innerWidth * 0.95 && r.height >= innerHeight * 0.95 && /^rgba\\(.*, 0?\\.\\d+\\)$/.test(getComputedStyle(e).backgroundColor)) set('display', 'none'); // a pop-up that darkens the whole page
      else if (p === 'fixed' && (r.left >= innerWidth - 2 || r.right <= 2 || r.top >= innerHeight - 2 || r.bottom <= 2)) set('display', 'none'); // a closed drawer waiting off screen
      else if (p === 'sticky') { set('position', 'relative'); set('top', 'auto'); set('bottom', 'auto'); }
      else set('position', 'absolute');
    }
    for (const e of [document.documentElement, document.body]) if (getComputedStyle(e).overflowY === 'hidden') { e.style.setProperty('overflow-y', 'visible', 'important'); e.style.setProperty('height', 'auto', 'important'); } // pop-ups lock scrolling
  }
})()`;

// a downloaded copy of index.html sends the origin "null"
export const allowed = o => o === 'null' || SITE.test(o);
export const headers = origin => ({
  'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin',
  ...(allowed(origin) && { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }),
});

// only public websites on the usual ports: no IP addresses, local names or sign-in details
export function publicUrl(text) {
  let u; try { u = new URL(text); } catch (e) { return null; }
  const h = u.hostname.replace(/\.$/, '');
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port || u.href.length > 2000) return null;
  if (!/^([a-z0-9_-]+\.)+[a-z][a-z0-9-]+$/.test(h) || /\.(local|localhost|internal|lan|home|corp|test|invalid|onion|arpa)$/.test(h)) return null;
  u.hash = ''; return u.href;
}

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: headers(request.headers.get('Origin') || '') });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  const fail = (error, status, extra) => new Response(JSON.stringify({ error, ...extra }), { status, headers: headers(origin) });
  if (!allowed(origin)) return fail('unavailable', 403);
  let url = null, phone = false;
  try { const q = await request.json(); phone = q.phone === true; url = publicUrl(String(q.url || '').trim()); } catch (e) { /* not JSON: treated as a bad address */ }
  if (!url) return fail('address', 400);
  if (!env.BROWSER) return fail('unavailable', 503);
  try { if (env.TESTS && !await underLimit(env.TESTS, request, 's', PER_DAY)) return fail('mine', 429); }
  catch (e) { console.error('limit', e.message); } // no count is better than no check
  let res;
  try {
    res = await env.BROWSER.quickAction('snapshot', {
      url,
      formats: ['screenshot', 'links'], // it wants at least two, and links are the smallest
      viewport: phone ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1280, height: 800 },
      ...(phone && { userAgent: PHONE }), // some websites send phones a different page
      screenshotOptions: { type: 'jpeg', quality: 92, fullPage: true },
      gotoOptions: { waitUntil: 'load', timeout: 15000 },
      bestAttempt: true, // a slow page still gives a picture
      addScriptTag: [{ content: WAKE }],
      waitForTimeout: 2000,
      actionTimeout: 20000,
      addStyleTag: [{ content: POPUPS }],
    });
  } catch (e) { console.error('snapshot failed', e.message); return fail('unavailable', 502); }
  // passed straight through: reading a big picture here would go over the free CPU limit
  if (res.ok) return new Response(res.body, { headers: headers(origin) });
  const why = await res.text(); console.error('snapshot', res.status, why.slice(0, 300));
  if (res.status === 429) return /time limit/i.test(why) ? fail('limit', 429) : fail('busy', 429, { wait: Math.min(30, +res.headers.get('Retry-After') || 10) });
  return res.status === 422 ? fail('unreachable', 422) : fail('unavailable', 502);
}
