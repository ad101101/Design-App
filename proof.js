// Glance "Prove it": counts visits and successes on this website, so its owner can see if a fix worked.
// It sets no cookies, saves nothing about visitors and sends no page addresses, names or typed text. https://glance-design.pages.dev/privacy
(() => {
  const me = document.currentScript; if (!me || window.glanceProof) return; window.glanceProof = true;
  const id = me.dataset.id, api = new URL('/api/count', me.src).href, SKIP = 'glance:skip-me';
  // the owner opens their website once with ?glance-skip at the end, and this browser isn't counted any more
  try {
    if (new URLSearchParams(location.search).has('glance-skip')) { localStorage.setItem(SKIP, '1'); alert('Glance won\u2019t count your visits in this browser.'); }
    if (localStorage.getItem(SKIP)) return;
  } catch (e) { /* storage off */ }
  if (navigator.webdriver) return; // robots
  const send = what => fetch(api, { method: 'POST', body: JSON.stringify({ id, what }), keepalive: true, credentials: 'omit' }).then(r => r.json()).catch(() => ({}));
  const tidy = t => (t || '').trim().replace(/\s+/g, ' ').toLowerCase(), plain = p => { try { p = decodeURI(p); } catch (e) { /* odd address */ } return p.replace(/\/+$/, '').toLowerCase() || '/'; };
  // a new visit is someone who arrives from somewhere else, not the next page on the same website or a reload
  const nav = performance.getEntriesByType('navigation')[0], fresh = !nav || nav.type === 'navigate';
  let from = ''; try { from = new URL(document.referrer).hostname; } catch (e) { /* typed in, or hidden */ }
  let won = false, goal = null; const early = [];
  const win = () => { if (!won) { won = true; send('win'); } }; // once per page
  function check(e) {
    if (!goal) { early.push(e); return; } // tapped before Glance answered
    if (e.type === 'submit') { if (goal.kind === 'form') win(); return; }
    const a = e.target; if (!a) return;
    if (goal.kind === 'contact' && /^(tel|sms|mailto):|^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(a.href || '')) win();
    if (goal.kind === 'click') { const t = tidy(a.innerText || a.value || a.getAttribute('aria-label')); if (goal.words.some(w => t.includes(tidy(w)))) win(); }
  }
  addEventListener('click', e => { const t = e.target.closest?.('a, button, input[type=submit], input[type=button], [role=button]'); if (t) check({ type: 'click', target: t }); }, true);
  addEventListener('submit', () => check({ type: 'submit' }), true);
  async function start() {
    ({ goal = null } = await send(fresh && from.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '') ? 'visit' : 'goal')); if (!goal) return;
    early.splice(0).forEach(check);
    if (goal.kind !== 'page') return;
    let last = ''; const look = () => { const now = plain(location.pathname); if (now !== last) { if (now === plain(goal.path) && (last || fresh)) { won = false; win(); } last = now; } };
    look(); setInterval(look, 1000); // some websites change pages without loading a new one
  }
  // pages opened in the background count when someone looks at them
  if (document.visibilityState === 'visible') start();
  else document.addEventListener('visibilitychange', function seen() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', seen); start(); } });
})();
