const CACHE_NAME = 'petroval-planta-v5'; // <--- Incrementado a v4 para forzar actualización
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo-petroval.jpg',
  './icon-192.png',
  './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('script.google.com')) {
    return; // La conexión de datos la maneja directamente index.html
  }
  e.respondWith(
    caches.match(e.request).then((response) => response || fetch(e.request))
  );
});
