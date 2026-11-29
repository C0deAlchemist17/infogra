// Minimal service worker — enables PWA installability.
// Network-first passthrough: no caching, so content is always fresh.
self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
  // Network passthrough — no caching, content is always fresh.
  // respondWith() is required for Chrome's PWA installability check.
  if (event.request.method === 'GET') {
    event.respondWith(fetch(event.request))
  }
})
