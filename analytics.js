/*
 * Minimal self-hosted analytics tracker.
 * Sends one "pageview" per page and updates time-on-page when the tab is hidden/closed.
 * No cookies: anonymous ids live in localStorage.
 *
 * Opt out in your own browser: open any page with ?notrack=1 (undo with ?notrack=0).
 */
(function () {
  var script = document.currentScript;
  var endpoint = script && script.getAttribute('data-endpoint');
  if (!endpoint) return;
  if (location.hostname !== 'oleksii-yukhymets.github.io') return; // skip local preview

  var store;
  try { store = window.localStorage; store.getItem('x'); } catch (e) { return; }

  var q = location.search;
  if (/[?&]notrack=1/.test(q)) store.setItem('a_ignore', '1');
  if (/[?&]notrack=0/.test(q)) store.removeItem('a_ignore');
  if (store.getItem('a_ignore')) return;

  function rid() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  var visitor = store.getItem('a_vid');
  if (!visitor) { visitor = rid(); store.setItem('a_vid', visitor); }

  // Session: new one after 30 minutes without activity.
  var now = Date.now();
  var session = store.getItem('a_sid');
  var last = +store.getItem('a_last') || 0;
  if (!session || now - last > 30 * 60 * 1000) { session = rid(); store.setItem('a_sid', session); }
  store.setItem('a_last', String(now));

  var pv = rid();

  function send(data) {
    var body = JSON.stringify(data);
    if (navigator.sendBeacon && navigator.sendBeacon(endpoint, body)) return;
    try { fetch(endpoint, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }); } catch (e) {}
  }

  send({
    t: 'pageview',
    pv: pv,
    v: visitor,
    s: session,
    p: location.pathname,
    ti: document.title,
    r: document.referrer && document.referrer.indexOf(location.origin) !== 0 ? document.referrer : '',
    sw: screen.width + 'x' + screen.height,
    l: navigator.language || ''
  });

  // Visible time on page + "online now" pings every 30 s while the tab is visible.
  var visibleMs = 0;
  var since = document.visibilityState === 'visible' ? Date.now() : 0;

  function elapsed() { return visibleMs + (since ? Date.now() - since : 0); }

  function flush() {
    if (since) { visibleMs += Date.now() - since; since = 0; }
    store.setItem('a_last', String(Date.now()));
    send({ t: 'leave', pv: pv, d: visibleMs });
  }

  function ping() {
    if (!since) return;
    store.setItem('a_last', String(Date.now()));
    send({ t: 'ping', pv: pv, d: elapsed() });
  }

  setInterval(ping, 30000);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
    else { since = Date.now(); ping(); }
  });
  window.addEventListener('pagehide', function () { if (since) flush(); });
})();
