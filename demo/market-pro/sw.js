/* market pro: works on weak connections, and tells the customer about their own order */
const V = 'mp-v2', API = 'https://market-pro-demo-api.nafetha-web.workers.dev';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('mp-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.pathname.endsWith('.apk') || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) && !(u.origin === API && u.pathname.startsWith('/img/')))) return;
  const put = (res) => { if (res && res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)) } return res };
  const still = u.pathname.includes('/img/') || u.hostname.includes('gstatic');
  e.respondWith(still ? caches.match(r).then((m) => m || fetch(r).then(put)) : fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true })));
});
const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let n = {}; try { const s = await self.registration.pushManager.getSubscription(); n = await (await fetch(API + '/notice?sub=' + await hex(s.endpoint), { cache: 'no-store' })).json() } catch (x) {}
  return self.registration.showNotification(n.title || 'خيرات ماركت', { body: n.body || 'في جديد على طلبك', icon: '../khayrat/img/icon-192.png', badge: '../khayrat/img/icon-192.png', tag: 'mp-order', renotify: true, vibrate: [120, 60, 120], data: { url: n.url || './' } });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); const u = new URL(e.notification.data.url, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { const c = cs.find((x) => x.url.split('#')[0] === u.split('#')[0]); return c ? c.navigate(u).then((w) => (w || c).focus()) : self.clients.openWindow(u) })) });
