/* 메리츠 이미지 보관함 서비스 워커
   껍데기만 미리 캐시하고, 이미지·데이터는 네트워크를 먼저 보다가 실패할 때 캐시를 씁니다.
   Supabase(공유 업로드 서버) 요청은 절대 가로채거나 캐시하지 않고 그대로 네트워크로 보냅니다.
   이미지가 늘어나면 CACHE 버전만 올려 주세요. */
const CACHE = "meritz-box-v18";
const SHELL = [
  "./",
  "./index.html",
  "./style.css?v=20261201t",
  "./app.js?v=20261201t",
  "./manifest.json?v=20261201t",
  "./data/items.json",
  "./icons/icon-192.png",
  "./icons/apple-touch-icon.png"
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
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  // 사이트 밖(Supabase storage·REST 등) 요청은 서비스워커가 손대지 않는다.
  if (url.origin !== location.origin) return;
  if (/\/rest\/v1\/|\/storage\/v1\//.test(url.pathname)) return;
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
