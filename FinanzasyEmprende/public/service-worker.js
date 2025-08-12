const CACHE_NAME = 'finanzas-dinamico-v1';

// Instalar: guardar mínimo el index
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(['/']);
    })
  );
});

// Activar: limpiar versiones antiguas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Interceptar peticiones: cache-first dinámico
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cacheRes => {
      return (
        cacheRes ||
        fetch(event.request).then(fetchRes => {
          // Guardar en caché si es respuesta válida
          if (fetchRes && fetchRes.status === 200 && fetchRes.type === 'basic') {
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, fetchRes.clone());
            });
          }
          return fetchRes;
        }).catch(() => {
          // Si quieres, aquí podrías devolver un fallback offline
        })
      );
    })
  );
});
