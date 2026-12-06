/*
 * Find Me's service worker, for one thing only: showing the daily reminder.
 *
 * Registered only on a phone whose player has turned reminders on, and it has no fetch
 * handler, so it never stands between the page and the network -- every load is exactly
 * what it was without it. The server sends a push only on a day the player has not
 * finished, so every push here is shown: iPhone takes push away from a site that receives
 * one and shows nothing.
 */

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Find Me', {
      body: 'Today’s painting is still hiding something.',
      icon: '/icon-192.png',
      badge: '/badge-96.png',
      // One reminder on screen at a time, however many arrive.
      tag: 'find-me-daily',
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const here = open.find((c) => new URL(c.url).origin === self.location.origin);
      // An open page is brought forward as it is: it may be mid-hunt, and it rolls over to
      // the new day on its own at midnight.
      if (here) return here.focus();
      return self.clients.openWindow('/');
    })(),
  );
});
