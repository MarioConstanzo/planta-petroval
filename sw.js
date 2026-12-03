const CACHE_NAME = 'petroval-planta-v3'; // <--- Cambiado de v2 a v3
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo-petroval.jpg',
  './icon-192.png',  // <--- Agregado
  './icon-512.png',  // <--- Agregado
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
