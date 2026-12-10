// Neptune Equestrian \u2014 Service Worker
// Put this in the SAME folder as index.html (works at a domain root or in a GitHub Pages sub-folder)
// Responsibilities: (1) receive push events and show a system notification
//                    (2) focus/open the site when the user taps the notification
//
// NOTE: All Chinese text below is written as JS unicode escape sequences
// (\uXXXX) on purpose. That keeps this FILE's raw bytes pure ASCII, so it
// displays correctly even if the server's Content-Type header is missing
// "charset=utf-8" (Cloudflare was serving this as plain "text/javascript").
// The browser's JS engine still decodes \uXXXX into real Chinese characters
// at runtime, so the notification text the user sees is unaffected.

// Resolve every URL against this worker's own folder, so the site works both at a domain root (Cloudflare)
// and inside a sub-folder (GitHub Pages: https://user.github.io/repo/). A bare '/' means "the site's home page".
const SITE = self.registration.scope;
const siteUrl = (u) => (!u || u === '/') ? SITE : new URL(String(u).replace(/^\//, ''), SITE).href;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Push message received: show a system notification
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: '\u5c3c\u666e\u9813\u99ac\u8853', body: event.data ? event.data.text() : '' }; }

  const title = data.title || '\u5c3c\u666e\u9813\u99ac\u8853';
  const options = {
    body: data.body || '',
    icon: siteUrl('pwa_icons/icon-192.png'),
    badge: siteUrl('pwa_icons/icon-192.png'),
    data: { url: siteUrl(data.url) },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Notification tapped: focus the site if it's already open, otherwise open a new window
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || SITE;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(SITE) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
