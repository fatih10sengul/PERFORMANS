// Basit önbellek: uygulama dosyaları önce ağdan alınır, ağ yoksa önbellekten açılır.
// Supabase istekleri (başka alan adı) ve kullanıcı verisi hiçbir zaman önbelleğe alınmaz.
const C = 'pp-v248';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/v/') > -1) return; // videolar doğrudan tarayıcıya gitsin (Range istekleri bozulmasın)
  e.respondWith(
    fetch(e.request, {cache:'no-store'}).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request))
  );
});

// Bildirimler: antrenör mesaj attığında telefona bildirim düşer.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'FETHİYESPOR U19', {
    body: d.body || 'Yeni mesaj',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'pp-msg',
    renotify: true,
    data: { url: './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) {
      if ('focus' in c) { c.postMessage({ type: 'open-msg' }); return c.focus(); }
    }
    return self.clients.openWindow('./?m=1');
  }));
});
