// מחשבון FDP — service worker
// מטמון מלא: האפליקציה עובדת offline לחלוטין אחרי טעינה ראשונה אחת.

// חשוב: שם המטמון חייב להיות זהה ל-CACHE_NAME שב-index.html,
// אחרת חיווי המוכנות ל-offline יציג "שומר קבצים…" לנצח.
const CACHE = 'fdp-v1.04';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-180.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// אסטרטגיה כפולה:
//
// דף ה-HTML — network-first. כשיש רשת מקבלים תמיד את הגרסה העדכנית, וכשאין
// נופלים למטמון. בלי זה, עדכון גרסה לא היה מגיע למכשיר עד סגירה ופתיחה כפולה.
//
// שאר הקבצים (אייקונים, manifest) — cache-first, כי הם לא משתנים ומהירות עדיפה.
//
// בשני המקרים האפליקציה עובדת offline במלואה.

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const isDocument =
    e.request.mode === 'navigate' ||
    e.request.destination === 'document';

  if (isDocument) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }))
  );
});
