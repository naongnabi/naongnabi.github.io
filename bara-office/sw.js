/* 바라 비서실 서비스 워커 — 홈 화면 앱처럼 열리도록 껍데기만 가볍게 캐시.
   데이터(dashboard.json)는 항상 네트워크를 먼저 보고 실패할 때만 캐시를 씁니다. */
const CACHE = "bara-office-v10";
const SHELL = [
  "./",
  "./index.html",
  "./style.css?v=20261223b",
  "./app.js?v=20261223b",
  "./manifest.json?v=20261223b",
  "./icons/icon-192.png?v=20261223b",
  "./assets/office-hero-720.webp?v=20261223b"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
