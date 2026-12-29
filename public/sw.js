// Only here so the demo can be installed. It keeps no pages, because old copies would show old data.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith('washeros')).map((name) => caches.delete(name)))).then(() => self.clients.claim())));
self.addEventListener('fetch', () => {});
