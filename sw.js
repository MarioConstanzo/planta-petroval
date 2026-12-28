const CACHE_NAME = 'petroval-planta-v39'; // <--- Incrementar para forzar actualización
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

// ===== AVISOS: llega un aviso cuando se actualizan los datos =====
const API_URL = 'https://script.google.com/macros/s/AKfycbxGtaDp3qulvPaxYoBgKBmE6XoGZkoAiy_Y2Ve3WkNZybhPrv4q33KA1FYhvZnLpNw/exec'; // la misma de index.html

// Devuelve los avisos por mostrar. El tag separa los avisos de datos de los demás, para que no se pisen
async function avisosPorMostrar() {
  try {
    const res = await fetch(API_URL + '?accion=ultimoAviso', { signal: AbortSignal.timeout(5000) });
    const json = await res.json();
    if (json.avisos && json.avisos.length) return json.avisos;
    if (json.texto) return [{ tag: 'datos', texto: json.texto }];
  } catch (e) {
    console.warn('Aviso sin detalle', e);
  }
  return [{ tag: 'datos', texto: 'Hay datos nuevos en la app.' }];
}

self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    for (const { tag, texto } of await avisosPorMostrar()) {
      const visibles = await self.registration.getNotifications({ tag });
      await self.registration.showNotification('Petroval Planta', {
        body: texto,
        icon: './icon-192.png',
        tag,
        renotify: !visibles.some((n) => n.body === texto) // si ya está a la vista, no vuelve a sonar
      });
    }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
      if (!ventanas.length) return self.clients.openWindow('./index.html');
      ventanas[0].postMessage('sincronizar');
      return ventanas[0].focus();
    })
  );
});
