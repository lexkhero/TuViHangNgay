// Mở app ngay từ bản đã lưu (nhanh, chạy được khi mất mạng). Tên cache theo phiên bản trong version.js:
// có bản mới thì tải trọn bộ file mới vào cache riêng, app hiện thông báo "Tải lại", không trộn file cũ với file mới.
importScripts('version.js');
const CACHE = 'tuvi-' + self.APP_VERSION;
const SHELL = ['./', 'index.html', 'vong.html', 'styles.css', 'fx/fx.css', 'fx/fx.js', 'version.js', 'app.js', 'lich-core.js', 'laso.js', 'manifest.json', 'icons/v3-192.png', 'icons/v3-512.png', 'icons/v3-apple-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tuvi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
