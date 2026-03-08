const CACHE_NAME = 'apnidukaan-cache-v4';
const assetsToCache = [
  './shubham.html',
  './phone.png',
  './laptop.png',
  './tablet.png'
];

// --- INSTALL EVENT ---
// Caches essential assets for offline access
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('SW: Caching local assets');
      return cache.addAll(assetsToCache);
    }).then(() => self.skipWaiting()) // Forces activation
  );
});

// --- ACTIVATE EVENT ---
// Deletes old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('SW: Clearing old cache');
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim()) // Takes control of open pages
  );
});

// --- FETCH EVENT (LO1/LO5: Offline functionality) ---
// Serves cached content when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Return cached file if found, otherwise fetch from network
      return cachedResponse || fetch(event.request);
    })
  );
});

// --- SYNC EVENT (LO1/LO5: Background Sync) ---
// Fires when connectivity is restored
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-order') {
    console.log('SYNC OUTPUT: Offline order processed successfully in background!');
    
    // Show a notification after successful sync
    self.registration.showNotification('Order Status', {
      body: 'Your offline order has been processed and is being prepared!',
      icon: './phone.png' // Use phone image as notification icon
    });
  }
});

// --- PUSH EVENT (LO1/LO5: Push Notifications) ---
// Handles incoming push messages
self.addEventListener('push', (event) => {
  console.log('SW: Push Received');
  const options = {
    body: 'Exclusive deal just for you! Check it out.',
    icon: './laptop.png', // Use laptop image as notification icon
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    }
  };
  event.waitUntil(
    self.registration.showNotification('Apni Dukaan Flash Sale!', options)
  );
});