// Counts clicks on the Facebook and WhatsApp buttons. The buttons are normal links, so they open even if counting fails.
// Each click waits in this phone's storage until the server confirms it; the server ignores repeats of the same id.
(() => {
  const API = window.CLICK_API || 'https://minjarul.dpdns.org/clicks';
  const SITE = document.currentScript.dataset.site, QUEUE = 'clicks_waiting', VISITOR = 'visitor_id_v3';
  const memory = {};
  const read = k => { try { return localStorage.getItem(k); } catch { return memory[k] || null; } };
  const write = (k, v) => { memory[k] = v; try { localStorage.setItem(k, v); } catch {} };
  const newId = () => Date.now().toString(36) + '-' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36)).join('');
  const waiting = () => { try { return JSON.parse(read(QUEUE)) || []; } catch { return []; } };
  const visitor = read(VISITOR) || newId();
  write(VISITOR, visitor);

  const show = c => document.querySelectorAll('[data-count]').forEach(e => { e.textContent = c[e.dataset.count] ?? 0; });
  const status = t => { const e = document.getElementById('trackStatus'); if (e) e.textContent = t; };

  async function send(event) {
    const { at, ...rest } = event;
    try {
      // text/plain avoids a second "may I?" request, which can be lost when the page closes
      const r = await fetch(API + '/hit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...rest, age: Math.max(0, (Date.now() - at) / 1000) }) });
      if (r.ok || r.status === 400) write(QUEUE, JSON.stringify(waiting().filter(e => e.id !== event.id)));
      if (r.ok) { show(await r.json()); status('Live'); }
    } catch {}
  }
  function record(kind, platform) {
    const q = new URLSearchParams(location.search);
    let from = q.get('link') || q.get('src') || '';
    if (!from && document.referrer) { try { from = new URL(document.referrer).hostname; } catch {} }
    const event = { id: newId(), at: Date.now(), kind, platform, visitor, site: SITE, source: from };
    write(QUEUE, JSON.stringify([...waiting(), event].slice(-50)));
    send(event);
  }
  const resend = () => waiting().filter(e => Date.now() - e.at > 4000).forEach(send);
  async function refresh() {
    if (document.hidden) return;
    try { const r = await fetch(API + '/counts'); if (!r.ok) throw 0; show(await r.json()); status('Live'); resend(); }
    catch { status('Reconnecting'); }
  }
  document.querySelectorAll('[data-platform]').forEach(a => {
    a.addEventListener('click', () => record('click', a.dataset.platform));
    a.addEventListener('auxclick', e => { if (e.button === 1) record('click', a.dataset.platform); });
  });
  document.addEventListener('visibilitychange', refresh);
  addEventListener('online', refresh);
  record('view', '');
  refresh();
  setInterval(refresh, 5000);
})();
