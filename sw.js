const CACHE_NAME = "coachchat-portal-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/style.css",
  "./assets/transitions.js",
  "./assets/ai-grader.js",
  "./assets/art/arena_bg.webp",
  "./assets/art/kirchhoff.webp",
  "./assets/art/architect_5g.webp",
  "./assets/art/philosophy_boss.webp",
  "./assets/data.js",
  "./assets/lessons.js",
  "./assets/quizzes.js",
  "./assets/sims.js",
  "./assets/circuits-data.js",
  "./assets/circuits-lessons.js",
  "./assets/circuits-sims.js",
  "./assets/circuits-app.js",
  "./assets/app.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
