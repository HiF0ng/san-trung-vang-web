const VERSION = 'san-trung-vang-v9';
const ASSETS = ['./','index.html','style.css','app.js','game.swf','scenery.swf',
  'scenery/menu.svg','scenery/intro.svg','scenery/intermission.svg','scenery/store.svg','scenery/field.svg','manifest.webmanifest',
  'icon.svg','icon-192.png','icon-512.png','native.html','native.css','native.js','iphone.webmanifest','vendor/package/ruffle.js',
  'vendor/package/ruffle_web_bg.QDRSAAAZ.wasm','vendor/package/ruffle_web-wasm_mvp_bg.UMWKJ7EM.wasm'];
const allowed = new Set(ASSETS.map((path) => new URL(path, self.registration.scope).href));
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('san-trung-vang-') && key !== VERSION) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !allowed.has(event.request.url)) return;
  event.respondWith(caches.open(VERSION).then(async (cache) => (await cache.match(event.request)) || fetch(event.request)));
});
